// 用实际回调时刻及回调内耗时区分帧率和页面主线程占用。
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
const results = []
try {
  for (const [file, spot, ms] of [
    ['index', 8, 3600],
    ['index', 3, 3600],
    ['index', 16, 3000],
    ['lantern', 0, 4200],
    ['lantern', 4, 3800],
  ]) {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      offline: true,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) errors.push(m.text())
    })
    p.on('request', (r) => {
      if (!r.url().startsWith('file:')) errors.push(r.url())
    })
    await p.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      window.timings = []
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          const start = performance.now()
          fn(t)
          if (fn.name !== '' || window.timings.length < 2)
            window.timings.push([start, performance.now() - start])
        })
    })
    await p.goto(
      pathToFileURL(resolve(process.env.MARKET_ROOT || '.', file + '.html'))
        .href,
    )
    await p.click('#guide')
    await p.click('[data-spot="' + spot + '"]')
    await p.waitForTimeout(710)
    await p.keyboard.down('w')
    await p.evaluate(() => {
      window.timings = []
    })
    await p.waitForTimeout(ms)
    await p.keyboard.up('w')
    const data = await p.evaluate(() => window.timings)
    const round = (n) => Math.round(n * 100) / 100
    const gaps = data.slice(1).map(([a], i) => a - data[i][0])
    const statistic = (a) => {
      a.sort((x, y) => x - y)
      return [0.5, 0.95, 0.99, 1].map((x) =>
        round(a[Math.ceil(x * a.length) - 1]),
      )
    }
    const result = {
      file,
      spot,
      count: gaps.length,
      fps: round((1000 * gaps.length) / gaps.reduce((p, q) => p + q, 0)),
      gaps: statistic(gaps),
      callback: statistic(data.map(([t, v]) => v)),
      over50: gaps.filter((t) => t > 50).length,
      errors,
    }
    results.push(result)
    console.log(result)
    await p.close()
  }
  if (process.env.OUTPUT)
    await writeFile(
      process.env.OUTPUT,
      JSON.stringify({ chrome: browser.version(), results }, null, 2) + '\n',
    )
} finally {
  await browser.close()
}

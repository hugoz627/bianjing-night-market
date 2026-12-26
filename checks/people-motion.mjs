// 只操作正式页面。文件名记录从该段开始起算的毫秒数，另存每次发出截图指令的实测时刻。
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const folder = 'docs/people/live',
  clock = {},
  errors = []
await mkdir(folder, { recursive: true })
try {
  for (const [name, entry, view, walk, ms] of [
    ['street', 'index', 3, true, [0, 640, 1280, 1920, 2560, 3200, 3840, 4480]],
    [
      'ladle',
      'index',
      16,
      false,
      [0, 420, 830, 1220, 1700, 2110, 2620, 3190, 3750, 4420, 4990],
    ],
    [
      'trade',
      'index',
      20,
      false,
      [
        0, 800, 1520, 2230, 3030, 3540, 3970, 4320, 4690, 5050, 5510, 6120,
        6940, 7560,
      ],
    ],
    [
      'lamp',
      'lantern',
      0,
      true,
      [0, 360, 710, 1060, 1430, 1810, 2190, 2570, 3040],
    ],
    [
      'act',
      'lantern',
      5,
      false,
      [
        0, 620, 1080, 1620, 2100, 2520, 3020, 3450, 3910, 4540, 5400, 6480,
        7480, 8930, 10210, 11320, 12750, 13350, 14200, 15100, 15800, 16800,
        17750,
      ],
    ],
  ]) {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1440, height: 900 },
    })
    p.on('request', (r) => {
      if (!r.url().startsWith('file:')) errors.push(r.url())
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) errors.push(m.text())
    })
    await p.goto(
      pathToFileURL(resolve(process.env.MARKET_ROOT || '.', entry + '.html'))
        .href,
    )
    if (view) {
      await p.click('#guide')
      await p.click('[data-spot="' + view + '"]')
    }
    if (name === 'act') await p.keyboard.press('e')
    if (walk) await p.keyboard.down('w')
    const start = performance.now()
    clock[name] = []
    for (const t of ms) {
      await p.waitForTimeout(Math.max(0, start + t - performance.now()))
      clock[name].push(Math.round(performance.now() - start))
      await p.screenshot({
        path: folder + '/' + name + '-' + t + '.jpg',
        quality: 89,
      })
    }
    if (walk) await p.keyboard.up('w')
    console.log('Captured', name, clock[name])
    await p.close()
  }
  assert.deepEqual(errors, [])
  await writeFile(
    folder + '/elapsed.json',
    JSON.stringify(clock, null, 2) + '\n',
  )
} finally {
  await browser.close()
}

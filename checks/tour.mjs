// 不注入世界状态。生产文件、原生输入、实测帧间隔及截图分开取样。
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const capture = process.argv.includes('--capture')
const dir = process.env.MARKET_ROOT || process.cwd()
const errors = [],
  network = [],
  metrics = []
const href = (name) => pathToFileURL(resolve(dir, name + '.html')).href
async function open(name, phone = false) {
  const page = await browser.newPage({
    offline: true,
    viewport: phone
      ? { width: 393, height: 852 }
      : { width: 1440, height: 900 },
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: phone ? 2 : 1,
  })
  page.setDefaultTimeout(12000)
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('requestfailed', (r) => errors.push(r.failure().errorText))
  page.on('request', (r) => {
    if (!r.url().startsWith('file:')) network.push(r.url())
  })
  await page.goto(href(name))
  await page.waitForSelector('#guide')
  await page.waitForTimeout(410)
  return page
}
async function visit(p, i) {
  await p.click('#guide')
  await p.click('[data-spot="' + i + '"]')
  await p.waitForTimeout(145)
}
async function position(p) {
  await p.click('#guide')
  const [x, z, d, h] = (await p.locator('article p').first().textContent())
    .match(/-?[\d.]+/g)
    .map(Number)
  await p.click('#close')
  return { x, z, d, h }
}
async function sample(p, name, key, ms) {
  await p.keyboard.down(key)
  const summary = await p.evaluate(async (limit) => {
    const tick = () => new Promise(requestAnimationFrame)
    let start = await tick(),
      last = start,
      gaps = []
    do {
      const t = await tick()
      gaps.push(t - last)
      last = t
    } while (last - start < limit)
    gaps.sort((a, b) => a - b)
    const round = (x) => Math.round(x * 10) / 10
    return {
      seconds: round((last - start) / 1000),
      frames: gaps.length,
      fps: round((1000 * gaps.length) / (last - start)),
      p95: round(gaps[Math.floor(gaps.length * 0.95)]),
      max: round(gaps.at(-1)),
      over50: gaps.filter((x) => x > 50).length,
    }
  }, ms)
  await p.keyboard.up(key)
  const end = await position(p)
  const entry = { name, key, ...summary, ...end }
  console.log('Walk', entry)
  metrics.push(entry)
  assert.ok(end.d > 1.1)
  return end
}
async function action(p, i, text) {
  await visit(p, i)
  await p.keyboard.press('e')
  await p.waitForSelector('#feedback')
  assert.match(await p.innerText('#feedback'), text)
}
async function mobile(name) {
  const p = await open(name, true)
  if (capture) {
    await shot(p, name === 'index' ? 'portrait' : 'lantern-mobile')
    if (name === 'index') {
      await visit(p, 4)
      await shot(p, 'portrait-stall')
    }
  } else {
    const fair = name === 'lantern'
    const session = await p.context().newCDPSession(p)
    const move = (type, ...touchPoints) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints })
    const left = { id: 0, x: 82, y: 718 },
      right = { id: 1, x: 323, y: 371 }
    await move('touchStart', left)
    await p.waitForTimeout(341)
    await move('touchStart', left, right)
    await move('touchMove', left, { ...right, x: 138 })
    await p.waitForTimeout(279)
    await move('touchCancel')
    const before = await position(p)
    await p.waitForTimeout(309)
    assert.deepEqual(await position(p), before)
    assert.ok(before.d > 0.41 && before.d < 1.43)
    await visit(p, fair ? 6 : 4)
    await p.tap('#inspect')
    if (fair) assert.match(await p.innerText('#feedback'), /月華/)
    else {
      assert.match(await p.innerText('article'), /水飯/)
      await p.tap('#close')
    }
    await p.tap('#reset')
    assert.equal((await position(p)).d, 0)
    await visit(p, fair ? 0 : 8)
    await sample(p, name + '-phone', 'w', 3260)
  }
  await p.close()
}
async function regression() {
  let p = await open('index')
  await p.click('#guide')
  await p.check('#sound')
  await p.waitForSelector('#sound:enabled:checked')
  await p.click('#close')
  await visit(p, 8)
  await sample(p, 'bridge', 'w', 8440)
  await visit(p, 3)
  await sample(p, 'street', 'w', 6340)
  await p.click('#guide')
  assert.ok(await p.isChecked('#sound'))
  await p.uncheck('#sound')
  await p.click('#close')
  await visit(p, 12)
  await p.keyboard.press('e')
  assert.match(await p.innerText('article'), /水飯/)
  await p.keyboard.press('Escape')
  await p.click('#switch')
  await p.waitForURL(href('lantern'))
  await p.click('#switch')
  await p.waitForURL(href('index'))
  await p.waitForSelector('#guide')
  await p.close()
  p = await open('lantern')
  const gate = await sample(p, 'gate', 'w', 15300)
  assert.ok(gate.z < 60)
  await visit(p, 4)
  const stage = await sample(p, 'crowd', 'w', 5110)
  assert.ok(stage.z > 43.3 && stage.z < 43.49)
  await visit(p, 8)
  const up = await sample(p, 'steps', 'w', 3760)
  assert.equal(up.h, 1.6)
  const down = await sample(p, 'descent', 's', 3960)
  assert.equal(down.h, 0)
  await visit(p, 12)
  await p.keyboard.down('w')
  await p.waitForTimeout(1400)
  await p.keyboard.up('w')
  const pool = await position(p)
  assert.ok(pool.z >= 4.54 && pool.z < 4.62)
  await action(p, 12, /第 1 盏/)
  await action(p, 6, /月華/)
  await action(p, 7, /星橋/)
  await action(p, 1, /梅灯/)
  await action(p, 5, /开场/)
  await p.waitForTimeout(18550)
  await p.keyboard.press('r')
  assert.deepEqual(await position(p), { x: 0, z: 81, d: 0, h: 0 })
  await p.click('#research')
  assert.equal(await p.locator('article a').count(), 2)
  await p.click('#close')
  await p.keyboard.down('w')
  await p.waitForTimeout(300)
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await p.waitForTimeout(654)
  await p.keyboard.up('w')
  assert.ok((await position(p)).d < 0.71)
  await p.keyboard.press('h')
  assert.ok(await p.isHidden('#ui'))
  await p.click('#restore')
  await p.setViewportSize({ width: 768, height: 636 })
  assert.equal(await p.locator('#world').evaluate((c) => c.clientWidth), 768)
  await p.close()
  for (const name of ['index', 'lantern']) await mobile(name)
}
async function shot(p, name) {
  await p.screenshot({ path: 'docs/people/tour/images/' + name + '.jpg', quality: 92 })
  console.log('Captured', name)
}
async function sequence(p, name, ms) {
  const base = performance.now()
  for (const t of ms) {
    await p.waitForTimeout(Math.max(0, t + base - performance.now()))
    console.log('Frame', name, t, Math.round(performance.now() - base))
    await p.screenshot({
      path: 'docs/people/tour/motion/' + name + '-' + t + '.jpg',
      quality: 85,
    })
  }
}
async function gallery() {
  await mkdir('docs/people/tour/images', { recursive: true })
  await mkdir('docs/people/tour/motion', { recursive: true })
  const p = await open('index')
  await shot(p, 'bridge')
  await sequence(p, 'bridge', [0, 1300, 2600, 3900, 5200])
  await visit(p, 3)
  await shot(p, 'street')
  await visit(p, 4)
  await shot(p, 'rice')
  for (const [i, name] of [
    [12, 'exchange'],
    [13, 'fire'],
    [14, 'steamer'],
    [18, 'cake'],
    [19, 'host'],
    [15, 'doors'],
    [1, 'relief'],
    [2, 'quay'],
    [5, 'tavern'],
    [6, 'buns'],
    [9, 'alley'],
  ]) {
    await visit(p, i)
    await shot(p, name)
  }
  await p.close()
  const q = await open('index')
  await visit(q, 16)
  await sequence(
    q,
    'rice',
    [0, 920, 1530, 2500, 4100, 4860, 6070, 8310, 10900, 13000],
  )
  await visit(q, 20)
  await sequence(
    q,
    'customer',
    [0, 1800, 3400, 4500, 5600, 6800, 7900, 9450, 11300, 12800],
  )
  await q.close()
  const a = await open('lantern')
  await shot(a, 'gate')
  await visit(a, 5)
  await a.keyboard.press('e')
  await visit(a, 4)
  await sequence(
    a,
    'show',
    [
      0, 800, 1900, 3100, 4880, 6430, 8200, 9900, 11430, 12700, 13890, 15060,
      16290, 17900,
    ],
  )
  for (const [i, name] of [
    [4, 'stage'],
    [5, 'juggler'],
    [16, 'stage-side'],
    [9, 'terrace'],
    [10, 'pagoda'],
    [2, 'eaves'],
    [14, 'silk'],
    [15, 'gallery'],
    [1, 'spinner'],
    [17, 'pond-wide'],
  ]) {
    await visit(a, i)
    if (i === 1) await a.waitForTimeout(1127)
    await shot(a, name)
  }
  await visit(a, 6)
  await shot(a, 'dark')
  await a.click('#inspect')
  await shot(a, 'poem')
  await visit(a, 12)
  await a.click('#inspect')
  await a.waitForTimeout(1521)
  await shot(a, 'lotus')
  await a.close()
  for (const name of ['index', 'lantern']) await mobile(name)
}
try {
  console.log('Offline Chrome', browser.version(), dir)
  if (capture) await gallery()
  else await regression()
  assert.deepEqual(errors, [])
  assert.deepEqual(network, [])
  console.log({ errors, network })
  if (!capture && (!process.env.MARKET_ROOT || process.env.TOUR_OUTPUT))
    await writeFile(
      process.env.TOUR_OUTPUT || 'docs/people/tour.json',
      JSON.stringify(
        { chrome: browser.version(), metrics, errors, network },
        null,
        2,
      ) + '\n',
    )
} finally {
  if (errors.length) console.error(errors.slice(0, 4))
  await browser.close()
}

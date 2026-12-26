// 用本机 Chrome 直接打开交付单页，不启本地服务器，也不注入场景状态。
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const errors = [],
  requests = []
async function open(mobile = false) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 393, height: 852 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
    offline: true,
  })
  page.on('request', (req) => {
    if (!req.url().startsWith('file:')) requests.push(req.url())
  })
  page.on('requestfailed', (req) => errors.push(req.failure()?.errorText))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(new URL('../index.html', import.meta.url).href)
  await page.waitForSelector('#guide', { timeout: 10000 })
  return page
}
async function position(page) {
  await page.click('#guide')
  const [x, z, d] = (await page.locator('article p').first().textContent())
    .match(/-?[\d.]+/g)
    .map(Number)
  await page.click('#close')
  return { x, z, d }
}
async function visit(page, n) {
  await page.click('#guide')
  await page.click('[data-spot="' + n + '"]')
}
async function step(page, key, ms) {
  await page.keyboard.down(key)
  await page.waitForTimeout(ms)
  await page.keyboard.up(key)
  return position(page)
}
async function fps(page) {
  return page.evaluate(async () => {
    let n = 0
    const start = performance.now()
    while (performance.now() - start < 2800) {
      await new Promise(requestAnimationFrame)
      n++
    }
    return Math.round((10000 * n) / (performance.now() - start)) / 10
  })
}
async function input(page) {
  await visit(page, 8)
  const forward = await step(page, 'w', 1000)
  assert.ok(Math.abs(forward.z - 1.45) < 0.18)
  await page.mouse.move(900, 400)
  await page.mouse.down()
  await page.mouse.move(330, 400, { steps: 8 })
  await page.mouse.up()
  assert.match(await page.locator('#location').textContent(), /朝东/)
  const rail = await step(page, 'w', 6700)
  console.log('Rail stop', rail)
  assert.ok(rail.x > 8.2 && rail.x < 8.43)
  await page.keyboard.press('r')
  assert.deepEqual(await position(page), { x: 8.17, z: 2.13, d: 0 })
  await visit(page, 4)
  await page.keyboard.press('e')
  assert.match(await page.locator('article h2').textContent(), /水飯/)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('dialog').isVisible(), false)
  const stall = await step(page, 'w', 1850)
  console.log('Stall stop', stall)
  assert.ok(stall.x > 2.8 && stall.x < 3.02)
  await page.click('#inspect')
  await page.click('#close')
  await visit(page, 10)
  await page.click('#inspect')
  assert.match(await page.locator('article h2').textContent(), /冰雪冷元子/)
  await page.click('#close')
  await visit(page, 9)
  assert.ok((await step(page, 'w', 4300)).x > 17)
  await visit(page, 5)
  await page.mouse.move(800, 410)
  await page.mouse.down()
  await page.mouse.move(575, 422, { steps: 4 })
  await page.mouse.up()
  // 从酒店视点横向走向欢门木柱。
  const wall = await step(page, 'w', 6500)
  console.log('Shop approach', wall)
  assert.ok(wall.x > 6.35 && wall.x < 6.55)
  await visit(page, 11)
  const indoor = await step(page, 'w', 6300)
  console.log('Inside shop', indoor)
  assert.ok(indoor.x > 10.5 && indoor.x < 11.1)
  await visit(page, 2)
  const bank = await step(page, 'w', 1000)
  assert.ok(bank.z > 12.46 && bank.z < 12.55)
  await visit(page, 3)
  await page.keyboard.down('w')
  await page.waitForTimeout(300)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.waitForTimeout(600)
  await page.keyboard.up('w')
  assert.ok((await position(page)).d < 0.7)
  await page.keyboard.press('h')
  assert.equal(await page.locator('#ui').isVisible(), false)
  await page.keyboard.press('h')
  await page.click('#research')
  assert.equal(await page.locator('article a').count(), 6)
  await page.click('#close')
  await page.click('#guide')
  await page.selectOption('#quality', { index: 0 })
  const low = await page.locator('canvas').evaluate((c) => c.width)
  await page.selectOption('#quality', { index: 2 })
  const high = await page.locator('canvas').evaluate((c) => c.width)
  assert.ok(low < high)
  await page.click('#close')
  await page.setViewportSize({ width: 810, height: 600 })
  assert.ok(
    await page
      .locator('canvas')
      .evaluate((c) => c.clientWidth === 810 && c.clientHeight === 600),
  )
}
async function touch() {
  const page = await open(true)
  await visit(page, 8)
  const session = await page.context().newCDPSession(page)
  const move = (type, ...touchPoints) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const left = { id: 1, x: 82, y: 718 },
    right = { id: 2, x: 320, y: 400 }
  await move('touchStart', left)
  await page.waitForTimeout(350)
  await move('touchStart', left, right)
  await move('touchMove', left, { ...right, x: 132 })
  await page.waitForTimeout(300)
  await move('touchCancel')
  assert.match(await page.locator('#location').innerText(), /朝东/)
  await page.waitForTimeout(600)
  const p = await position(page)
  console.log('Touch movement', p)
  assert.ok(p.d > 0.64 && p.d < 1.5)
  assert.ok(p.x > 0.1 && p.z > 0.1)
  await visit(page, 4)
  await page.tap('#inspect')
  assert.match(await page.locator('article h2').textContent(), /水飯/)
  await page.tap('#close')
  await page.tap('#reset')
  assert.equal((await position(page)).d, 0)
  console.log('Portrait simulation FPS', await fps(page))
  await page.close()
}
async function trip(page) {
  await visit(page, 8)
  const start = await position(page)
  console.log('Departure', start)
  assert.equal(start.z, 0)
  const checkpoints = []
  for (const duration of [9400, 6100, 35000, 49000]) {
    const p = await step(page, 'w', duration)
    console.log('Outbound', p)
    checkpoints.push(p)
  }
  assert.ok(checkpoints[0].z > 12 && checkpoints[0].z < 15)
  assert.ok(checkpoints[1].z > 20)
  assert.ok(checkpoints[3].z > 131.8)
  const end = await step(page, 's', 92500)
  console.log('Return', end)
  assert.ok(end.z < 5 && end.d > 259)
}
try {
  const page = await open()
  console.log('Chrome', browser.version())
  if (process.argv.includes('--trip')) await trip(page)
  else {
    console.log('Bridge FPS', await fps(page))
    await visit(page, 3)
    console.log('Street FPS', await fps(page))
    await input(page)
    await touch()
  }
  await page.close()
  console.log({ errors, requests })
  assert.deepEqual(errors, [])
  assert.deepEqual(requests, [])
} finally {
  await browser.close()
}

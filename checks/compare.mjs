// 直接通过文件协议验证每组同镜图和连续取样，兼查图集触控尺寸下的布局。
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const errors = []
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    offline: true,
  })
  p.on('request', (r) => {
    if (!r.url().startsWith('file:')) errors.push(r.url())
  })
  p.on('requestfailed', (r) => errors.push(r.url()))
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text())
  })
  await p.goto(
    pathToFileURL(resolve(process.env.MARKET_ROOT || '.', 'compare.html')).href,
  )
  await p
    .locator('#pair img')
    .first()
    .evaluate((el) => el.decode())
  if (process.env.PREVIEW) await p.screenshot({ path: process.env.PREVIEW })
  const result = await p.evaluate(async () => {
    let pairs = 0,
      frames = 0
    const check = async (el) => {
      await el.decode()
      if (el.naturalWidth !== 1440 || el.naturalHeight !== 900)
        throw Error('Invalid dimensions: ' + el.src)
    }
    for (const b of document.querySelectorAll('#catalog button')) {
      b.click()
      for (const image of document.querySelectorAll('#pair img'))
        await check(image)
      pairs++
    }
    for (const b of document.querySelectorAll('#scenes button')) {
      b.click()
      const seek = document.getElementById('seek')
      for (let i = 0; i <= Number(seek.max); i++) {
        await check(document.getElementById('live'))
        document.getElementById('next').click()
        frames++
      }
    }
    return { pairs, frames }
  })
  assert.deepEqual(result, { pairs: 22, frames: 65 })
  await p.click('#wipe')
  await p.locator('#slide').fill('32')
  assert.equal(
    await p
      .locator('#pair')
      .evaluate((el) => el.style.getPropertyValue('--at')),
    '32%',
  )
  await p.click('#both')
  await p.click('[data-key="trade"]')
  await p.click('#play')
  await p.waitForFunction(() => document.getElementById('seek').value === '1')
  await p.click('#play')
  await p.click('#prev')
  assert.equal(await p.locator('#seek').inputValue(), '0')
  await p.setViewportSize({ width: 393, height: 852 })
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  )
  assert.deepEqual(errors, [])
  console.log('Offline comparison', result, { errors })
} finally {
  await browser.close()
}

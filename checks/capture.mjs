// 从离线交付页经导览切换，不修改视点、灯光或画质。
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 393, height: 852 }
        : { width: 1440, height: 900 },
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
      offline: true,
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('request', (r) => {
      if (!r.url().startsWith('file:')) errors.push(r.url())
    })
    await page.goto(new URL('../index.html', import.meta.url).href)
    const views = mobile
      ? [
          [0, 'portrait'],
          [4, 'portrait-stall'],
        ]
      : [
          [0, 'bridge'],
          [1, 'relief'],
          [2, 'quay'],
          [3, 'street'],
          [4, 'rice'],
          [5, 'tavern'],
          [6, 'buns'],
          [9, 'alley'],
        ]
    for (const [index, file] of views) {
      if (index) {
        await page.click('#guide')
        await page.click('[data-spot="' + index + '"]')
      }
      await page.waitForTimeout(570)
      const path = fileURLToPath(
        new URL('../docs/images/' + file + '.jpg', import.meta.url),
      )
      await page.screenshot({ path, quality: 94 })
      console.log('Captured', file)
    }
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}

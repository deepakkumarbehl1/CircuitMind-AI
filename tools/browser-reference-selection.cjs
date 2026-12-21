const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function main() {
  const reservation = require('node:net').createServer()
  await new Promise((resolve, reject) => reservation.once('error', reject).listen(0, '127.0.0.1', resolve))
  const port = reservation.address().port
  await new Promise(resolve => reservation.close(resolve))
  process.env.CIRCUITMIND_HOST = '127.0.0.1:' + port
  const server = require('../server')('')
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  let browser
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('http://127.0.0.1:' + port)
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    await page.locator('#nav [data-go="Architect"]').click()
    if (!(await page.locator('#filter').isVisible())) await page.locator('#studioAdd').click()
    for (const query of ['ESP32-S3', 'HC-SR04']) {
      await page.locator('#filter').fill(query)
      await page.waitForFunction(q => document.getElementById('universalSelection')?.textContent.includes(q), query)
      assert.equal(await page.locator('#placeUniversal').isDisabled(), true)
    }
    await page.locator('#filter').fill('no-such-component-123')
    await page.waitForFunction(() => document.getElementById('universalSelection')?.textContent.includes('No matching'))
    assert.equal(await page.locator('#placeUniversal').isDisabled(), true)
    await page.locator('#filter').fill('DS3231')
    await page.waitForFunction(() => document.getElementById('universalSelection')?.textContent.includes('DS3231'))
    assert.equal(await page.locator('#placeUniversal').isEnabled(), true)
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ selectionRefresh: true, unverifiedPlacementBlocked: true, linkedVariantAvailable: true, errors }))
  } finally {
    await browser?.close()
    await new Promise(resolve => server.close(resolve))
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })

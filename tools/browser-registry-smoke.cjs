// Bounded local acceptance harness. It starts an isolated server on port 0;
// cm.test is intercepted only because some sandboxes deny loopback navigation.
const assert = require('node:assert/strict')
const http = require('node:http')
const { chromium } = require('playwright')
const createServer = require('../server')
const { records } = require('./registry-audit.cjs')

function pickRecords(limit=8) {
  const buckets = new Map()
  for (const entry of records) {
    const row = entry.row, count = Array.isArray(row[9]) ? row[9].length : 0
    if (!count) continue
    const density = count >= 16 ? 'dense' : count >= 9 ? 'medium' : count >= 3 ? 'small' : 'minimal'
    const bucket = entry.label+'|'+density
    if (!buckets.has(bucket)) buckets.set(bucket, { name: String(row[1] || row[5] || row[0]), pads: count, source:entry.label })
  }
  return [...buckets.values()].slice(0,limit)
}

async function main() {
  const app = createServer('')
  await new Promise((resolve, reject) => { app.once('error', reject); app.listen(0, '127.0.0.1', resolve) })
  const port = app.address().port
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox'] })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', async route => {
    try {
      const target = new URL(route.request().url())
      const result = await new Promise((resolve, reject) => {
        const request = http.request({ hostname: '127.0.0.1', port, path: target.pathname, method: 'GET', timeout: 4000, headers: { host: process.env.CIRCUITMIND_HOST || '127.0.0.1:4178' } }, response => {
          const chunks = []; response.on('data', chunk => chunks.push(chunk)); response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }))
        })
        request.on('timeout', () => request.destroy(new Error('isolated server request timeout')))
        request.on('error', reject); request.end()
      })
      await route.fulfill(result)
    } catch { await route.abort('connectionfailed').catch(() => {}) }
  })
  const selected = pickRecords()
  const diagnostics = { port, selected, startup: null, placed: 0, wired: false, persisted: false, errors }
  try {
    await page.goto('http://cm.test/', { waitUntil: 'domcontentloaded', timeout: 10000 })
    await new Promise(resolve => setTimeout(resolve, 1000))
    diagnostics.startup = await page.evaluate(() => ({ state: document.documentElement.dataset.startup, splashHidden: document.getElementById('splash')?.hidden, physicalCount: window.CircuitMindPhysicalLibrary?.stats?.searchIndexedDefinitions || 0 }))
    assert.equal(diagnostics.startup.state, 'ready')
    assert.ok(diagnostics.startup.physicalCount >= 2000)
    await page.locator('#library').evaluate(el => { el.open = true })
    const filter = page.locator('#filter')
    for (const sample of selected.slice(0,3)) {
      await page.locator('#library').evaluate(el => { el.open = true })
      await filter.fill(sample.name)
      const card = page.locator('#parts .hardwareCard').filter({ hasText: sample.name }).first(); assert.equal(await card.count(), 1); await card.click({ force: true })
      await new Promise(resolve => setTimeout(resolve, 200))
      diagnostics.placed = await page.evaluate(() => document.querySelectorAll('#map [data-part]').length-1)
      assert.ok(diagnostics.placed >= 1)
    }
    const boardContacts = page.locator('#map [data-node="-1"]')
    const loadContacts = page.locator('#map [data-node="0"]')
    if (await boardContacts.count() && await loadContacts.count()) { await boardContacts.first().click({force:true}); await loadContacts.first().click({force:true}) }
    diagnostics.wired = await page.evaluate(() => document.querySelectorAll('#map [data-wire]').length >= 1)
    await page.locator('#pick').selectOption({ index: 1 }); await page.locator('#rotatePart').click()
    diagnostics.persisted = await page.evaluate(() => JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0].loads.length >= 1)
    assert.equal(diagnostics.persisted, true)
    assert.deepEqual(errors, [])
    console.log(JSON.stringify(diagnostics, null, 2))
  } finally {
    await browser.close()
    await new Promise(resolve => app.close(resolve))
  }
}
main().catch(error => { console.error(JSON.stringify({ error: error.message }, null, 2)); process.exitCode = 1 })

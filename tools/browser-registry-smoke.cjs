// Bounded registry-wide browser acceptance through the real server handler.
// The handler route keeps this audit reproducible when the environment denies
// Chromium or Node permission to open a loopback socket.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const createServer = require('../server')
const { records } = require('./registry-audit.cjs')

function pickRecords(limit = 8) {
  const buckets = new Map()
  for (const entry of records) {
    const row = entry.row, count = Array.isArray(row[9]) ? row[9].length : 0
    if (!count) continue
    const density = count >= 16 ? 'dense' : count >= 9 ? 'medium' : count >= 3 ? 'small' : 'minimal'
    const bucket = entry.label + '|' + density
    if (!buckets.has(bucket)) buckets.set(bucket, { name: String(row[1] || row[5] || row[0]), pads: count, source: entry.label })
  }
  return [...buckets.values()].slice(0, limit)
}

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  page.setDefaultTimeout(30000)
  const errors = [], failed = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => failed.push(request.url()))
  const handler = createServer('').listeners('request')[0]
  await page.route('http://127.0.0.1:4178/**', async route => {
    const target = new URL(route.request().url()), response = { headers: {} }
    const result = await new Promise(resolve => {
      response.setHeader = (key, value) => { response.headers[key] = value }
      response.writeHead = (status, headers) => { response.status = status; Object.assign(response.headers, headers) }
      response.end = body => resolve({ status: response.status, headers: response.headers, body })
      handler({ url: target.pathname + target.search, method: 'GET', headers: { host: target.host } }, response)
    })
    await route.fulfill(result)
  })
  const samples = pickRecords()
  const diagnostics = { transport: 'server-handler', selected: [], startup: null, registryIntegrity: null, placed: 0, visible: 0, terminals: 0, wired: false, rotation: null, undoRedo: false, reloaded: false, persisted: false, failedRequests: 0, errors }
  try {
    await page.goto('http://127.0.0.1:4178/', { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    // The production Studio lazy-loads catalog.js when the physical library is opened.
    await page.locator('#nav button[data-go="Architect"]').click()
    await page.waitForFunction(() => window.CircuitMindPhysicalLibrary?.stats?.searchIndexedDefinitions > 0)
    diagnostics.startup = await page.evaluate(() => ({ state: document.documentElement.dataset.startup, splashHidden: document.getElementById('splash')?.hidden, physicalCount: window.CircuitMindPhysicalLibrary?.stats?.searchIndexedDefinitions || 0 }))
    assert.equal(diagnostics.startup.state, 'ready')
    assert.ok(diagnostics.startup.physicalCount >= 2000)
    diagnostics.registryIntegrity = await page.evaluate(() => {
      const all = []
      for (let offset = 0; ; offset += 500) {
        const batch = window.CircuitMindPhysicalLibrary.search('', { offset, limit: 500 })
        all.push(...batch)
        if (batch.length < 500) break
      }
      const rendered = all.filter(profile => typeof HardwareArt?.art === 'function' && String(HardwareArt.art(profile) || '').length > 0)
      const terminals = all.filter(profile => window.CircuitMindPhysicalLibrary.validate.terminals(profile))
      const eligible = all.filter(profile => window.CircuitMindPhysicalLibrary.validate.terminals(profile) && window.CircuitMindPhysicalLibrary.validate.graphics(profile))
      return { total: all.length, rendered: rendered.length, validTerminals: terminals.length, placementEligible: eligible.length }
    })
    assert.equal(diagnostics.registryIntegrity.total, diagnostics.startup.physicalCount)
    assert.equal(diagnostics.registryIntegrity.rendered, diagnostics.registryIntegrity.total)
    assert.equal(diagnostics.registryIntegrity.validTerminals, diagnostics.registryIntegrity.total)
    assert.ok(diagnostics.registryIntegrity.placementEligible <= diagnostics.registryIntegrity.total)
    await page.locator('#nav button[data-go="Architect"]').click()
    await page.waitForFunction(() => document.getElementById('library')?.open && document.getElementById('filter')?.getClientRects().length > 0)
    const filter = page.locator('#filter')
    for (const sample of samples) {
      const profile = await page.evaluate(name => window.CircuitMindPhysicalLibrary.search(name, { limit: 1 })[0] || null, sample.name)
      assert.ok(profile, `registry sample did not resolve in browser: ${sample.name}`)
      const density = sample.pads >= 16 ? 'dense' : sample.pads >= 9 ? 'medium' : sample.pads >= 3 ? 'small' : 'minimal'
      diagnostics.selected.push({ bucket: sample.source + ' · ' + density, name: profile.name, id: profile.id, source: profile.sourceName, terminals: profile.pads.length })
      await page.locator('#library').evaluate(el => { el.open = true; el.dispatchEvent(new Event('toggle')) })
      await filter.fill(profile.name)
      await page.waitForFunction(name => [...document.querySelectorAll('#parts .physical-card')].some(card => card.getClientRects().length && card.querySelector('b')?.textContent === name), profile.name)
      const card = page.locator('#parts .physical-card:visible').filter({ hasText: profile.name }).first()
      assert.equal(await card.count(), 1, `exact variant card missing: ${profile.name}`)
      await card.click()
      await page.waitForTimeout(30)
    }
    diagnostics.placed = await page.locator('#map [data-part]').count() - 1
    assert.ok(diagnostics.placed >= samples.length - 1, `expected at least ${samples.length - 1} placed samples, got ${diagnostics.placed}`)
    const bounds = await page.evaluate(() => [...document.querySelectorAll('#map [data-part]')].map(part => { const box = part.getBBox(); return { part: part.dataset.part, width: box.width, height: box.height } }))
    diagnostics.visible = bounds.filter(box => box.width > 0 && box.height > 0).length
    assert.equal(diagnostics.visible, bounds.length)
    const contacts = page.locator('#map [data-node]')
    assert.ok(await contacts.count() >= 2, 'at least two physical terminals must be rendered')
    await contacts.nth(0).click(); await contacts.nth(1).click()
    diagnostics.wired = await page.evaluate(() => document.querySelectorAll('#map [data-wire]').length >= 1)
    assert.equal(diagnostics.wired, true)
    await page.evaluate(() => { location.hash = '#Studio' })
    await page.waitForFunction(() => !document.getElementById('Studio')?.hidden && document.querySelectorAll('#map [data-part]').length >= 2)
    await page.locator('#map [data-part]').nth(1).click({ force: true })
    await page.locator('#toggleInspector').click({ force: true })
    await page.waitForFunction(() => !document.getElementById('pick')?.hidden && document.getElementById('pick')?.options.length > 1)
    await page.locator('#pick').selectOption('1'); await page.locator('#rotatePart').click()
    const rotated = await page.evaluate(() => JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
    diagnostics.rotation = rotated.loads[1]?.angle
    assert.equal(diagnostics.rotation, 90)
    const beforeRemove = await page.locator('#map [data-part]').count()
    await page.locator('#map [data-part]').nth(samples.length - 1).click({ force: true })
    await page.waitForFunction(() => !document.getElementById('pick')?.hidden)
    await page.locator('#pick').selectOption(String(samples.length - 1)); await page.locator('#remove').click()
    const afterRemove = await page.locator('#map [data-part]').count()
    await page.locator('#undo').click(); const afterUndo = await page.locator('#map [data-part]').count()
    await page.locator('#redo').click(); const afterRedo = await page.locator('#map [data-part]').count()
    assert.equal(afterRemove, beforeRemove - 1); assert.equal(afterUndo, beforeRemove); assert.equal(afterRedo, beforeRemove - 1)
    diagnostics.undoRedo = true
    const persisted = await page.evaluate(() => JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
    diagnostics.persisted = persisted.loads.length === samples.length - 1 && persisted.wires.length >= 1
    assert.equal(diagnostics.persisted, true)
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    await page.locator('#nav button[data-go="Architect"]').click()
    await page.waitForFunction(() => document.getElementById('library')?.open && document.getElementById('filter')?.getClientRects().length > 0)
    const reopened = await page.evaluate(() => JSON.parse(localStorage.cmWorkspace).projects[0].circuits[0])
    assert.equal(reopened.loads.length, persisted.loads.length); assert.equal(reopened.wires.length, persisted.wires.length); assert.equal(reopened.loads[1]?.angle, 90)
    diagnostics.reloaded = true
    diagnostics.terminals = await page.locator('#map [data-node]').count()
    diagnostics.failedRequests = failed.filter(url => !url.includes('favicon')).length
    assert.equal(diagnostics.failedRequests, 0, failed.filter(url => !url.includes('favicon')).join('\n'))
    assert.deepEqual(errors, [])
    const visualDir = path.join(process.cwd(), '.review', 'visual')
    fs.mkdirSync(visualDir, { recursive: true })
    await page.screenshot({ path: path.join(visualDir, 'registry-1366.png'), fullPage: false })
    fs.writeFileSync(path.join(process.cwd(), 'browser-registry-acceptance.json'), JSON.stringify(diagnostics, null, 2) + '\n')
    console.log(JSON.stringify(diagnostics, null, 2))
  } finally {
    await browser.close()
  }
}

main().catch(error => { console.error(JSON.stringify({ error: error.message }, null, 2)); process.exitCode = 1 })

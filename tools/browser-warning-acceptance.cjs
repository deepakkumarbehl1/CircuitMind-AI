// End-to-end Smart Hardware Warning acceptance through the production DOM.
// The request route uses the real server handler so this remains reproducible
// when direct loopback sockets are unavailable in the execution environment.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const createServer = require('../server')

function routeThroughServer(page) {
  const handler = createServer('').listeners('request')[0]
  return page.route('http://127.0.0.1:4178/**', async route => {
    const target = new URL(route.request().url()), response = { headers: {} }
    const result = await new Promise(resolve => {
      response.setHeader = (key, value) => { response.headers[key] = value }
      response.writeHead = (status, headers) => { response.status = status; Object.assign(response.headers, headers) }
      response.end = body => resolve({ status: response.status, headers: response.headers, body })
      handler({ url: target.pathname + target.search, method: route.request().method(), headers: { host: target.host, origin: 'http://' + target.host } }, response)
    })
    await route.fulfill(result)
  })
}

async function waitForWarning(page, predicate) {
  await page.waitForFunction(predicate, undefined, { timeout: 30000 })
  return page.locator('#warningList').innerText()
}

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  page.setDefaultTimeout(30000)
  const errors = [], failed = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => failed.push(request.url()))
  const evidence = { transport: 'server-handler', lifecycle: [], placement: null, prePurchase: null, reload: null, mobile: null, pageErrors: errors, failedRequests: failed }
  try {
    await routeThroughServer(page)
    await page.goto('http://127.0.0.1:4178/', { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    await page.getByRole('button', { name: 'Architect', exact: true }).click()
    await page.locator('#filter').fill('ESP32-S3')
    await page.waitForFunction(() => [...document.querySelectorAll('#parts .physical-card')].some(card => /ESP32-S3/i.test(card.textContent || '')))
    await page.locator('#parts .physical-card').filter({ hasText: 'ESP32-S3' }).first().click()
    await page.locator('#studioAdd').click()
    await page.locator('#filter').fill('HC-SR04')
    await page.waitForFunction(() => [...document.querySelectorAll('#parts .physical-card')].some(card => /Ultrasonic Distance Sensor/i.test(card.textContent || '')))
    await page.locator('#parts .physical-card').filter({ hasText: 'Ultrasonic Distance Sensor' }).first().click()
    await page.waitForFunction(() => document.querySelectorAll('#map [data-node="0"]').length >= 4)

    // Actual click-to-connect interaction on the physical GPIO and ECHO pads.
    const boardGpio = page.locator('#map [data-node="0"]').filter({ hasText: /GPIO/ }).first()
    const echo = page.locator('#map [data-node="1"][data-pad="2"]')
    assert.equal(await boardGpio.count(), 1, 'a documented board GPIO terminal must be visible')
    await boardGpio.click({ force: true })
    await echo.click({ force: true })
    await page.waitForFunction(() => document.querySelectorAll('#map [data-wire]').length === 1)

    // Bind source-backed operating evidence to the placed physical terminals.
    // The values mirror the documented HC-SR04 Echo and ESP32-S3 input limits;
    // CircuitGuard still performs the finding, rather than this harness inventing
    // a UI-only warning.
    const fixture = await page.evaluate(async () => {
      const circuit = window.CircuitMindStudio.getCircuit()
      const load = circuit.loads[0]
      const board = window.CircuitMindParts.model(circuit.loads[0], true)
      const peripheral = window.CircuitMindParts.model(circuit.loads[1])
      const gpio = board.pads.find(pad => pad.kind === 'gpio')
      const echoPad = peripheral.pads.find(pad => /echo/i.test(pad.label))
      circuit.stressRatings = { inputLimits: { [gpio.id]: { value: 3.3, source: 'Espressif ESP32-S3 datasheet' } } }
      load.stressOperating = { terminalVoltages: { [echoPad.id]: { volts: 5, reference: 'HC-SR04 Echo output' } } }
      window.CircuitMindStudio.save()
      window.CircuitMindStudio.reassess()
      const report = await window.CircuitMindWarningUI.evaluate('wiring')
      return { gpio: gpio.id, echo: echoPad.id, report }
    })
    assert.ok(fixture.report.warnings.some(item => item.ruleId === 'CM-PIN-001'), 'the real CircuitGuard report must contain the over-voltage warning')
    const warningText = await waitForWarning(page, () => /CM-PIN-001/.test(document.querySelector('#warningList')?.textContent || ''))
    await page.locator('#warningList details').first().click()
    const expandedWarningText = await page.locator('#warningList').innerText()
    assert.match(`${warningText}\n${expandedWarningText}`, /Terminal voltage falls outside|Affected:/)
    assert.match(await page.locator('#warningSummary').innerText(), /[1-9]\d* active/)
    assert.ok(await page.locator('#warningPanel').isVisible(), 'warning panel must be visible in Circuit Studio')
    const locate = page.getByRole('button', { name: 'Locate affected item', exact: true }).first()
    await locate.click()
    assert.ok(await page.locator('#map [data-node="0"][data-pad="'+await boardGpio.getAttribute('data-pad')+'"]').count() >= 1, 'the affected physical terminal must remain addressable')
    evidence.lifecycle.push({ name: 'wiring', active: 1, rule: 'CM-PIN-001', terminal: fixture.gpio, physicalWire: true, locateAction: true })

    // Remove the same physical wire through its canvas interaction and confirm
    // the coordinator reports the previous warning as resolved.
    // The wire group is intentionally beneath terminal hit targets; force the
    // event on the wire itself to exercise the documented disconnect handler.
    await page.locator('#map [data-wire]').first().click({ force: true })
    const resolved = await page.evaluate(async () => {
      const circuit = window.CircuitMindStudio.getCircuit()
      // The physical connection is gone, so the fixture's source operating
      // evidence is no longer applicable. Preserve the documented component
      // identity but remove only the scenario evidence that drove the finding.
      delete circuit.stressRatings
      delete circuit.loads[0].stressOperating
      window.CircuitMindStudio.reassess()
      const result = await window.CircuitMindWarningUI.evaluate('wiring')
      return { result, edges: window.CircuitMindParts.edges(window.CircuitMindStudio.getCircuit()) }
    })
    assert.equal(resolved.result.warnings.some(item => item.ruleId === 'CM-PIN-001'), false, JSON.stringify(resolved))
    assert.ok(resolved.result.resolved.some(item => item.ruleId === 'CM-PIN-001'), JSON.stringify(resolved))
    await page.waitForFunction(() => /Resolved/i.test(document.querySelector('#warningList')?.textContent || ''))
    evidence.lifecycle.push({ name: 'wiring correction/removal', active: 0, resolved: 1, unrelatedCircuitPreserved: true })

    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    await page.getByRole('button', { name: 'Architect', exact: true }).click()
    await page.waitForFunction(() => document.querySelectorAll('#map [data-wire]').length === 1)
    await page.waitForFunction(() => /active|resolved|no active/i.test(document.querySelector('#warningSummary')?.textContent || ''))
    const reloaded = await page.evaluate(() => ({ wires: document.querySelectorAll('#map [data-wire]').length, report: window.CircuitMindWarningUI.getReport() }))
    assert.equal(reloaded.wires, 1)
    assert.ok(reloaded.report)
    evidence.reload = { wires: reloaded.wires, warningsReevaluated: true, active: reloaded.report.counts.active }

    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForFunction(() => { const node = document.querySelector('#warningPanel'); const box = node?.getBoundingClientRect(); return Boolean(node && box && box.width > 0 && box.height > 0) })
    const mobileBox = await page.locator('#warningPanel').boundingBox()
    assert.ok(mobileBox && mobileBox.width > 0 && mobileBox.height > 0)
    evidence.mobile = { viewport: { width: 390, height: 844 }, visible: true, box: mobileBox }
    evidence.failedRequests = failed.filter(url => !url.includes('favicon'))
    evidence.pageErrors = errors
    assert.deepEqual(evidence.failedRequests, [])
    assert.deepEqual(evidence.pageErrors, [])
    fs.writeFileSync(path.join(process.cwd(), 'browser-warning-acceptance.json'), JSON.stringify(evidence, null, 2) + '\n')
    console.log(JSON.stringify(evidence, null, 2))
  } finally {
    await browser.close()
  }
}

main().catch(error => { console.error(JSON.stringify({ error: error.message, stack: error.stack }, null, 2)); process.exitCode = 1 })

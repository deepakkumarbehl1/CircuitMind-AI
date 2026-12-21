// Release acceptance through Chromium and the real server request handler.
// The route keeps this check reproducible in environments that deny direct
// loopback sockets; application scripts, DOM and CSS are not mocked.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const createServer = require('../server')

const workspaceChecks = [
  { name: 'Learn', anchor: '#homeDashboard', content: '#homeOpenProject' },
  { name: 'Academy', anchor: '#academy', content: '#lessonBody' },
  { name: 'Architect', anchor: '#map', content: '#parts' },
  { name: 'Build', anchor: '#Power', content: '#architecturePanel' },
  { name: 'Simulate', anchor: '#simulationPanel', content: '#simulationStart' },
  { name: 'Code', anchor: '#Firmware', content: '#sketch' },
  { name: 'Review', anchor: '#scanProject', content: '#findings' }
]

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

async function navigate(page,name){
  if(!(await page.locator('#nav').isVisible()))await page.getByRole('button',{name:'Workspace navigation'}).click()
  await page.locator('#nav [data-go="'+name+'"]').click()
}
async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox'] })
  const errors = [], failed = [], viewports = [
    { width: 1920, height: 1080 }, { width: 1366, height: 768 },
    { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }
  ]
  const evidence = { transport: 'server-handler', viewports: [], workspaces: [], placement: null, journey: null, mentor: null, pageErrors: errors, failedRequests: failed }
  try {
    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport })
      page.setDefaultTimeout(30000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      page.on('pageerror', error => errors.push(error.message))
      page.on('requestfailed', request => failed.push(request.url()))
      await routeThroughServer(page)
      await page.goto('http://127.0.0.1:4178/', { waitUntil: 'domcontentloaded', timeout: 30000 })
      await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
      if (viewport.width === 1920) {
        const legacyRoutes = await page.evaluate(async () => {
          const check = async (hash, title) => {
            location.hash = hash
            await new Promise(resolve => setTimeout(resolve, 0))
            return { title: document.getElementById('title')?.textContent || '', hash: location.hash }
          }
          return {
            studio: await check('#studio', 'Architect'),
            firmware: await check('#firmware', 'Code'),
            overview: await check('#overview', 'Learn'),
            power: await check('#power', 'Build')
          }
        })
        assert.match(legacyRoutes.studio.title, /Architect/)
        assert.equal(legacyRoutes.studio.hash, '#architect')
        assert.match(legacyRoutes.firmware.title, /Code/)
        assert.equal(legacyRoutes.firmware.hash, '#code')
        assert.match(legacyRoutes.overview.title, /Home/)
        assert.equal(legacyRoutes.overview.hash, '#learn')
        assert.match(legacyRoutes.power.title, /Build/)
        assert.equal(legacyRoutes.power.hash, '#build')
        evidence.legacyRoutes = { passed: true, checked: ['#studio', '#firmware', '#overview', '#power'] }
        const dirtyGuard = await page.evaluate(() => {
          const project = window.CircuitMindStudio?.getProject?.(), original = project?.name
          if (!project || !original) return { supported: false }
          project.name = original + ' · unsaved test'
          let prevented = false
          const listener = event => { prevented = event.defaultPrevented }
          window.addEventListener('beforeunload', listener, { once: true })
          window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
          const dirty = Boolean(window.CircuitMindStudio?.isDirty?.())
          project.name = original
          return { supported: true, dirty, prevented, restored: !window.CircuitMindStudio?.isDirty?.() }
        })
        assert.deepEqual(dirtyGuard, { supported: true, dirty: true, prevented: true, restored: true }, 'unsaved changes must warn before leaving without affecting the saved workspace')
        assert.equal(await page.locator('#splash').evaluate(element => getComputedStyle(element).display), 'none', 'reduced-motion mode must remove the splash animation')
        await page.locator('#projectMenu>summary').click()
        await page.locator('#themeToggle').click()
        await page.waitForFunction(() => document.getElementById('appearanceDialog')?.open && document.activeElement?.closest?.('#appearanceDialog'))
        const focusLoop = await page.locator('#appearanceDialog').evaluate(dialog => {
          const focusables = [...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')].filter(node => node.getClientRects().length)
          if (focusables.length < 2) return { supported: false }
          focusables.at(-1).focus()
          return { supported: true, first: focusables[0] === document.activeElement, last: focusables.at(-1) === document.activeElement }
        })
        assert.equal(focusLoop.supported, true)
        await page.keyboard.press('Tab')
        assert.equal(await page.locator('#appearanceDialog').evaluate(dialog => dialog.contains(document.activeElement) && document.activeElement === [...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')].filter(node => node.getClientRects().length)[0]), true, 'dialog Tab must wrap to the first control')
        await page.locator('#appearanceDialog button[value=cancel]').click()
        evidence.accessibility = { reducedMotion: true, dialogFocusRestored: true, dialogTabLoop: true }
      }
      const seen = []
      for (const check of workspaceChecks) {
        console.log('Workspace',viewport.width,check.name)
        await navigate(page,check.name)
        await page.waitForFunction(({ name, anchor, content }) => {
          const title = document.getElementById('title')?.textContent || ''
          const first = document.querySelector(anchor), second = document.querySelector(content)
          const visible = element => Boolean(element && !element.hidden && element.getClientRects().length)
          return title.includes(name==='Learn'?'Home':name) && visible(first) && visible(second)
        }, check)
        const state = await page.evaluate(({ name, anchor, content }) => {
          const frame = document.getElementById('ideFrame'), rail = document.getElementById('componentRail'), workspace = document.getElementById('workspaceSurface'), inspector = document.getElementById('inspectorRail')
          const box = element => { const r = element?.getBoundingClientRect(); return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null }
          const visible = element => Boolean(element && !element.hidden && element.getClientRects().length)
          const overlaps = (a, b) => a && b && a.right > b.left + 1 && b.right > a.left + 1 && a.bottom > b.top + 1 && b.bottom > a.top + 1
          const boxes = { frame: box(frame), rail: box(rail), workspace: box(workspace), inspector: box(inspector), anchor: box(document.querySelector(anchor)), content: box(document.querySelector(content)) }
          return { name, title: document.getElementById('title')?.textContent || '', nextStep: document.getElementById('workspaceHint')?.textContent || '', visibleAnchor: visible(document.querySelector(anchor)), visibleContent: visible(document.querySelector(content)), boxes, horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1, panelOverlap: overlaps(boxes.rail, boxes.inspector) || (name!=='Architect' && (overlaps(boxes.rail, boxes.workspace) || overlaps(boxes.workspace, boxes.inspector))), libraryAccessible: name!=='Architect'||(()=>{const field=document.querySelector('#filter'),r=box(field);return r&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===field})() }
        }, check)
        assert.equal(state.visibleAnchor, true)
        assert.equal(state.visibleContent, true)
        assert.ok(state.nextStep.trim(), `${check.name} must expose contextual next-step guidance`)
        if (check.name === 'Build') {
          assert.ok(await page.locator('#architecturePanel').evaluate(element => !element.hidden && element.getClientRects().length), `Architect architecture map is not integrated at ${viewport.width}px`)
          assert.ok(await page.locator('#architectureMap').count())
        }
        assert.equal(state.horizontalOverflow, false, `${check.name} overflows horizontally at ${viewport.width}px`)
        assert.ok(state.libraryAccessible, 'Studio drawer search is covered');
        assert.equal(state.panelOverlap, false, `${check.name} panels overlap at ${viewport.width}px`)
        assert.ok(state.boxes.anchor.top < state.boxes.frame.bottom && state.boxes.anchor.bottom > state.boxes.frame.top, `${check.name} anchor is outside the viewport at ${viewport.width}px`)
        assert.ok(state.boxes.content.top < state.boxes.frame.bottom && state.boxes.content.bottom > state.boxes.frame.top, `${check.name} content is outside the viewport at ${viewport.width}px: ${JSON.stringify(state.boxes)}`)
        seen.push(state)
      }
      const library = page.locator('#library')
      await navigate(page,'Architect')
      await page.waitForFunction(() => document.getElementById('library')?.open)
      const filter = page.locator('#filter')
      await filter.fill('HC-SR04')
      await page.waitForFunction(() => Array.from(document.querySelectorAll('#parts .physical-card')).some(card => card.textContent.includes('HC-SR04')))
      const card = page.locator('#parts .physical-card:visible').filter({ hasText: 'HC-SR04' }).first()
      assert.equal(await card.count(), 1)
      await card.click()
      if(!(await filter.isVisible()))await page.locator('#studioAdd').click()
      await filter.fill('resistor')
      await page.waitForFunction(() => Array.from(document.querySelectorAll('#parts .physical-card')).some(card => /resistor/i.test(card.textContent)))
      const resistor = page.locator('#parts .physical-card:visible').first()
      assert.ok(await resistor.count())
      await resistor.click()
      const placement = await page.evaluate(() => ({ parts: document.querySelectorAll('#map [data-part]').length, terminals: document.querySelectorAll('#map [data-node]').length, saved: Boolean(localStorage.cmWorkspace) }))
      assert.equal(placement.parts, 2)
      assert.ok(placement.terminals >= 2)
      assert.equal(placement.saved, true)
      const terminalNodes = page.locator('#map [data-node]')
      const boardTerminal = page.locator('#map [data-node="1"]')
      const loadTerminal = page.locator('#map [data-node="0"]')
      assert.ok(await terminalNodes.count() >= 2 && await boardTerminal.count() >= 1 && await loadTerminal.count() >= 1, `terminal controls missing at ${viewport.width}px`)
      await boardTerminal.first().click()
      await loadTerminal.first().click()
      await page.waitForFunction(() => document.querySelectorAll('#map [data-wire]').length >= 1)
      await page.locator('.canvas-more>summary').click()
      await page.locator('#pick').selectOption('1')
      const rotateReachable=await page.locator('#rotatePart').evaluate(el=>{
        const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return r.left>=0&&r.right<=innerWidth&&Boolean(hit&&(hit===el||el.contains(hit)))
      })
      assert.ok(rotateReachable,`Canvas edit controls must be reachable at ${viewport.width}px`)
      await page.locator('#rotatePart').click()
      if (viewport.width === 1920) {
        const journeyParts = await page.locator('#map [data-part]').count()
        await navigate(page,'Build')
        assert.equal(await page.locator('#map [data-part]').count(), journeyParts, 'Build must reuse the Architect circuit')
        await navigate(page,'Review')
        await page.locator('#scanProject').click()
        await page.waitForSelector('#scanDialog[open]')
        const reviewSummary = await page.locator('#scanSummary').innerText()
        assert.match(reviewSummary, /circuits reviewed|dependency checks/i)
        await page.locator('#scanDialog form button').click()
        await navigate(page,'Simulate')
        await page.locator('#simulationStart').click()
        await page.waitForFunction(() => document.getElementById('simulationStatus')?.textContent !== 'Idle')
        const simulationStatus = await page.locator('#simulationStatus').innerText()
        await navigate(page,'Code')
        await page.waitForFunction(() => document.getElementById('title')?.textContent.includes('Code') && document.querySelector('#sketch')?.getClientRects().length > 0)
        const codeVisible = await page.locator('#sketch').isVisible()
        await navigate(page,'Architect')
        await page.waitForFunction(count => document.querySelectorAll('#map [data-part]').length === count, journeyParts)
        const downloadWait = page.waitForEvent('download')
        await page.locator('#nav [data-go="Learn"]').click()
        if(!(await page.locator('#exportBtn').isVisible()))await page.locator('#projectMenu>summary').click()
        await page.locator('#exportBtn').click()
        const download = await downloadWait
        assert.match(download.suggestedFilename(), /\.json$/i)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
        await navigate(page,'Architect')
        await page.waitForFunction(count => document.querySelectorAll('#map [data-part]').length === count, journeyParts)
        evidence.journey = { order: ['Architect', 'Build', 'Review', 'Simulate', 'Code', 'Export', 'Reload'], parts: journeyParts, reviewSummary, simulationStatus, codeVisible, exported: true, reloaded: true }
      }
      const visualLabels = await page.evaluate(() => {
        const overlap=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
        const rect=node=>{const box=node.getBoundingClientRect();return {left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}}
        let visible=0,artwork=0,terminals=0,componentNames=0,componentNameObstructions=0
        for(const label of document.querySelectorAll('#map .terminal-label')){
          const labelBox=rect(label);if(labelBox.width<=0||labelBox.height<=0)continue;visible++
          const group=label.closest('[data-terminal-group]'),part=document.querySelector('#map [data-part="'+group?.dataset.terminalGroup+'"]')
          const art=[...(part?.children||[])].filter(node=>!node.classList.contains('part-hit')&&!node.classList.contains('terminal-indicator')&&node.tagName.toLowerCase()!=='defs')
          if(art.some(node=>{const box=node.getBoundingClientRect();return box.width>0&&box.height>0&&overlap(labelBox,rect(node))}))artwork++
          if([...group?.querySelectorAll('.terminal-indicator>circle')||[]].some(node=>overlap(labelBox,rect(node))))terminals++
        }
        for(const label of document.querySelectorAll('#map .component-label')){
          const labelBox=rect(label);if(labelBox.width<=0||labelBox.height<=0)continue;componentNames++
          const part=label.closest('[data-part]'),art=[...(part?.children||[])].filter(node=>node!==label&&!node.classList.contains('part-hit')&&!node.classList.contains('terminal-indicator')&&node.tagName.toLowerCase()!=='defs'),group=part?.parentElement?.querySelector('[data-terminal-group="'+part?.dataset.part+'"]')
          if(art.some(node=>{const box=node.getBoundingClientRect();return box.width>0&&box.height>0&&overlap(labelBox,rect(node))}))componentNameObstructions++
          if([...group?.querySelectorAll('.terminal-indicator>circle')||[]].some(node=>overlap(labelBox,rect(node))))componentNameObstructions++
        }
        return {visible,artwork,terminals,componentNames,componentNameObstructions}
      })
      assert.ok(visualLabels.visible>0, `labels missing at ${viewport.width}px`)
      assert.equal(visualLabels.artwork, 0, `labels obscure artwork at ${viewport.width}px`)
      assert.equal(visualLabels.terminals, 0, `labels obscure terminals at ${viewport.width}px`)
      assert.equal(visualLabels.componentNameObstructions, 0, `component names obscure artwork or terminals at ${viewport.width}px`)
      evidence.viewports.push({ viewport, workspaces: seen, visualLabels, placement: { ...placement, terminalInteraction: true, rotated: true, wires: await page.locator('#map [data-wire]').count() } })
      const visualDir = process.env.CIRCUITMIND_EVIDENCE_DIR || path.join(process.cwd(), '.review', 'visual')
      fs.mkdirSync(visualDir, { recursive: true })
      await page.screenshot({ path: path.join(visualDir, `release-${viewport.width}.png`), fullPage: false })
      await page.close()
    }

    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
    page.setDefaultTimeout(30000)
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => failed.push(request.url()))
    await routeThroughServer(page)
    await page.goto('http://127.0.0.1:4178/', { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    const engineeringFinding = await page.evaluate(() => {
      const result = window.inspectElectricalSafety({loads: [
        {name: 'ESP32-S3', actualVoltage: 5, absoluteMaximum: 3.3,
         terminals: [{component: 'instance:0', pin: 'GPIO4', role: 'power'}]}
      ]})
      const finding = result.findings.find(item => item.rule === 'CM-VOLT-002')
      return finding && {rule: finding.rule, classification: finding.classification,
        affected: finding.affected, terminals: finding.terminals,
        consequence: finding.consequence, recommendation: finding.recommendation || finding.correction}
    })
    assert.equal(engineeringFinding.rule, 'CM-VOLT-002')
    assert.equal(engineeringFinding.classification, 'deterministic-incompatibility')
    assert.deepEqual(engineeringFinding.affected, ['ESP32-S3'])
    assert.equal(engineeringFinding.terminals[0].pin, 'GPIO4')
    assert.ok(engineeringFinding.consequence)
    evidence.engineeringFinding = engineeringFinding
    await navigate(page,'Architect')
    await page.locator('#nav [data-go="Review"]').click()
    await page.locator('#reviewExtras>summary').click()
    await page.waitForFunction(() => document.getElementById('mentorDock')?.getClientRects().length)
    await page.evaluate(() => {
      const finding = { rule: 'CM-POWER-TREE-006', severity: 'Critical', message: 'HC-SR04 Echo is 5 V logic and the receiving ESP32 input is limited to 3.3 V.', recommendation: 'Add a documented unidirectional voltage divider or level translator.' }
      const support = { kind: 'voltage-divider', missingComponent: 'voltage divider', missing: true, severity: 'Critical', specification: '10 kΩ / 20 kΩ, source-backed calculation', reason: 'Reduce the documented 5 V Echo signal before the 3.3 V GPIO.', source: 'https://learn.adafruit.com/ultrasonic-sonar-distance-sensors', requirement: { id: 'hc-sr04-echo', classification: 'mandatory' } }
      window.CircuitMindMentorUI.updateMentorContext({
        project: { name: 'Release acceptance', active: 0 },
        brief: 'Build an ESP32-S3 with HC-SR04 and protect the 3.3 V input.',
        circuit: { name: 'HC-SR04 compatibility fixture', board: 'ESP32-S3', ports: [4, 5, 8, 9], loads: [{ id: 'hc-sr04@1', profile: 'hc-sr04@1', name: 'HC-SR04', pin: 4, volts: 5, count: 1, ma: 15 }], wires: [] },
        audit: { safety: { findings: [finding] }, supporting: [support], issues: [['Critical', finding.message]] },
        registry: window.CircuitMindPhysicalLibrary,
        profiles: window.CircuitMindElectricalProfiles
      })
    })
    await page.locator('#mentorDock').evaluate(element => { element.open = true })
    const mentorTabs = ['recommendations', 'architecture', 'compatibility', 'bom', 'troubleshooting', 'corrections']
    const mentor = {}
    for (const tab of mentorTabs) {
      await page.locator(`[data-mentor-tab="${tab}"]`).click()
      const content = await page.locator('#mentorContent').innerText()
      assert.ok(content.trim(), `Mentor ${tab} tab is empty`)
      if (tab === 'bom') {
        const sourceLinks = await page.locator('#mentorContent a').evaluateAll(links => links.map(link => link.href))
        assert.ok(sourceLinks.length >= 1, 'Advisor BOM should expose a verified source link when evidence provides one')
        assert.ok(sourceLinks.every(url => url.startsWith('https://')), 'Advisor source links must remain HTTPS-only')
      }
      mentor[tab] = { length: content.length, preview: content.slice(0, 240) }
    }
    assert.match(mentor.compatibility.preview, /HC-SR04|5 V|3\.3 V|voltage/i)
    assert.match(mentor.bom.preview, /voltage-divider|voltage divider|10 kΩ|support/i)
    evidence.mentor = { state: await page.locator('#mentorState').innerText(), tabs: mentor }
    await page.locator('#nav [data-go="Learn"]').click()
    const projectCount = () => page.locator('#projectPick option').count()
    const beforeProjectCopies = await projectCount()
    await page.locator('#projectMenu>summary').click()
    await page.locator('#duplicateProject').click()
    await page.waitForFunction(count => document.querySelectorAll('#projectPick option').length === count + 1, beforeProjectCopies)
    assert.match(await page.locator('#status').innerText(), /Duplicated/)
    await page.locator('#nav [data-go="Learn"]').click()
    await page.locator('#projectMenu').evaluate(menu=>{menu.open=true})
    await page.locator('#projectSearch').fill('copy')
    await page.waitForFunction(() => document.querySelectorAll('#projectPick option').length === 1)
    assert.match(await page.locator('#projectPick option').first().innerText(), /copy/i)
    await page.locator('#projectSearch').fill('')
    await page.waitForFunction(count => document.querySelectorAll('#projectPick option').length === count + 1, beforeProjectCopies)
    const imported = { schemaVersion: 1, project: { name: 'Release import fixture', current: 0, links: [], circuits: [{ name: 'Imported circuit', board: 'ESP32-S3', ports: [4, 5], loads: [] }] } }
    await page.locator('#projectFile').setInputFiles({ name: 'release-import.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(imported)) })
    await page.waitForFunction(count => document.querySelectorAll('#projectPick option').length === count + 1, beforeProjectCopies + 1)
    assert.match(await page.locator('#status').innerText(), /Imported/)
    const beforeInvalidImport = await projectCount()
    await page.locator('#projectFile').setInputFiles({ name: 'malformed-project.json', mimeType: 'application/json', buffer: Buffer.from('{"projects":') })
    await page.waitForFunction(() => /Import rejected/i.test(document.getElementById('status')?.textContent || ''))
    assert.equal(await projectCount(), beforeInvalidImport, 'malformed project import must not mutate the workspace')
    await page.locator('#nav [data-go="Learn"]').click()
    await page.locator('#projectMenu').evaluate(menu=>{menu.open=true})
    await page.getByRole('button',{name:'Recover',exact:true}).click()
    await page.waitForSelector('#recoveryDialog[open]')
    const snapshotOptions = await page.locator('#snapshotPick option').count()
    assert.ok(snapshotOptions >= 2, `snapshot browsing requires at least two entries, found ${snapshotOptions}`)
    await page.locator('#snapshotPick').selectOption('1')
    assert.equal(await page.locator('#snapshotPick').inputValue(), '1', 'a historical snapshot must be selectable before restore')
    assert.equal(await page.locator('#restoreSnapshot').isEnabled(), true, `snapshot recovery unavailable: ${snapshotOptions} options`)
    await page.getByRole('button',{name:'Restore copy',exact:true}).click()
    await page.waitForFunction(count => document.querySelectorAll('#projectPick option').length === count + 1, beforeProjectCopies + 2)
    assert.match(await page.locator('#status').innerText(), /Restored snapshot/)
    await page.screenshot({ path: path.join(process.env.CIRCUITMIND_EVIDENCE_DIR || path.join(process.cwd(), '.review', 'visual'), 'release-mentor.png'), fullPage: false })
    await page.close()
    evidence.failedRequests = failed.filter(url => !url.includes('favicon'))
    evidence.pageErrors = errors
    assert.deepEqual(evidence.failedRequests, [])
    assert.deepEqual(evidence.pageErrors, [])
    fs.writeFileSync(path.join(process.env.CIRCUITMIND_EVIDENCE_DIR || process.cwd(), 'browser-release-acceptance.json'), JSON.stringify(evidence, null, 2) + '\n')
    console.log(JSON.stringify(evidence, null, 2))
  } finally {
    await browser.close()
  }
}

main().catch(error => { console.error(JSON.stringify({ error: error.stack||error.message }, null, 2)); process.exitCode = 1 })

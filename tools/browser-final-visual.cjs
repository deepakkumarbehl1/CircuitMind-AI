// Captures production UI over a real, isolated loopback HTTP server.
const net = require('node:net')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
async function main() {
  const reservation = net.createServer()
  await new Promise((resolve, reject) => reservation.once('error', reject).listen(0, '127.0.0.1', resolve))
  const port = reservation.address().port
  await new Promise(resolve => reservation.close(resolve))
  process.env.CIRCUITMIND_HOST = '127.0.0.1:' + port
  const createServer = require('../server')
  const server = createServer('')
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  let browser
  const out = process.env.CIRCUITMIND_EVIDENCE_DIR || path.join(process.cwd(), '.review', 'final-visual')
  fs.mkdirSync(out, { recursive: true })
  const errors = [], evidence = { transport: 'real loopback HTTP', screenshots: [], placements: [], checks: {}, errors }
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(30000)
    page.on('pageerror', error => errors.push(error.message))
    const capture = async name => {
      await page.screenshot({ path: path.join(out, name + '.png') })
      evidence.screenshots.push(name + '.png')
    }
    const studio = async () => page.locator('#nav [data-go="Architect"]').click()
    const openLibrary = async () => {
      if (!(await page.locator('#filter').isVisible())) await page.locator('#studioAdd').click()
      await page.locator('#filter').waitFor({ state: 'visible' })
    }
    const place = async query => {
      await openLibrary()
      await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
      const profile=await page.evaluate(q=>{
        const matches=window.CircuitMindPhysicalLibrary.search(q,{limit:20})
        const p=matches.find(p=>p.profileKind==='complete-module'&&p.assetStatus==='source-backed-physical-artwork')||matches[0]
        return p?{id:p.id,name:p.name,artwork:p.assetStatus,terminals:p.pads.length}:null
      },query)
      assert.ok(profile,'No matching component for '+query)
      await page.locator('#filter').fill(profile.name)
      const card=page.locator('[data-profile-id="'+profile.id+'"]:visible').first()
      await card.waitFor()
      await card.click()
      evidence.placements.push({query,...profile})
    }
    await page.goto('http://' + process.env.CIRCUITMIND_HOST + '/', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
    await studio()
    if (await page.locator('#filter').isVisible()) await page.locator('.component-drawer-heading button').click()
    assert.equal(await page.locator('#map [data-part]').count(), 0)
    await capture('01-empty-studio')
    await openLibrary()
    await page.locator('#filter').fill('XL6009')
    await page.locator('#parts .physical-card:visible').filter({ hasText: 'XL6009' }).first().waitFor()
    // Capture the production thumbnails after decoding, not the transient
    // empty image boxes shown while lazy loading is pending.
    const searchThumbnails=await page.locator('#parts .physical-card:visible img').evaluateAll(async images=>{
      await Promise.all(images.map(image=>image.decode()))
      return images.map(image=>({alt:image.alt,width:image.naturalWidth,height:image.naturalHeight}))
    })
    assert.ok(searchThumbnails.length>0&&searchThumbnails.every(image=>image.width>0&&image.height>0))
    evidence.checks={...evidence.checks,searchThumbnailsDecoded:true}
    evidence.searchThumbnails=searchThumbnails
    await capture('02-xl6009-search')
    await page.locator('#parts .physical-card:visible').filter({ hasText: 'XL6009' }).first().click()
    await capture('03-xl6009-placed')
    for (const query of ['Resistor', 'Electrolytic Capacitor', 'HC-SR04', 'Battery', 'Adafruit DRV8833', 'ESP32-S3']) await place(query)
    assert.equal(await page.locator('#map [data-part]').count(), 7)
    await page.locator('#fit').click()
    const clippedLabels=await page.evaluate(()=>{
      const box=document.getElementById('map').getBoundingClientRect()
      return [...document.querySelectorAll('#map .terminal-label')].filter(el=>{
        const r=el.getBoundingClientRect()
        return r.left<box.left-2||r.right>box.right+2||r.top<box.top-2||r.bottom>box.bottom+2
      }).map(el=>el.textContent)
    })
    assert.deepEqual(clippedLabels,[],'Fit All must keep terminal labels within the canvas')
    const coveredLabels=await page.evaluate(()=>{
      const bar=document.getElementById('tools').getBoundingClientRect()
      return [...document.querySelectorAll('#map .terminal-label')].filter(el=>{
        const r=el.getBoundingClientRect()
        return r.left<bar.right&&r.right>bar.left&&r.top<bar.bottom&&r.bottom>bar.top
      }).map(el=>el.textContent)
    })
    assert.deepEqual(coveredLabels,[],'Pin names must remain clear of floating controls')
    const crossingCallouts=await page.evaluate(()=>{
      const parts=[...document.querySelectorAll('#map [data-part] .part-hit')].map(el=>({
        owner:el.closest('[data-part]').dataset.part,rect:el.getBoundingClientRect()
      }))
      return [...document.querySelectorAll('#map .terminal-leader')].flatMap(el=>{
        const owner=el.closest('[data-terminal-group]')?.dataset.terminalGroup
        const length=el.getTotalLength(),matrix=el.getScreenCTM()
        if(!matrix||owner===undefined)return ['Missing leader owner']
        for(let n=0;n<=40;n++){
          const p=el.getPointAtLength(length*n/40).matrixTransform(matrix)
          if(parts.some(({owner:other,rect:r})=>other!==owner&&p.x>r.left+1&&p.x<r.right-1&&p.y>r.top+1&&p.y<r.bottom-1))
            return ['Leader from component '+owner+' crosses another component']
        }
        return []
      })
    })
    assert.deepEqual(crossingCallouts,[],'Pin callouts must not cross other components')
    evidence.checks={...evidence.checks,calloutsAvoidOtherComponents:true}
    const artworkFrame=await page.evaluate(()=>{
      const canvas=document.getElementById('map').getBoundingClientRect()
      const parts=[...document.querySelectorAll('#map [data-part] .part-hit')].map(el=>el.getBoundingClientRect())
      return {width:(Math.max(...parts.map(r=>r.right))-Math.min(...parts.map(r=>r.left)))/canvas.width,
        height:(Math.max(...parts.map(r=>r.bottom))-Math.min(...parts.map(r=>r.top)))/canvas.height}
    })
    assert.ok(Math.max(artworkFrame.width,artworkFrame.height)>.55,'Fit All must show readable artwork, not a tiny cluster')
    evidence.artworkFrame=artworkFrame
    await capture('04-seven-components')
    const menu = page.locator('.canvas-more')
    if (!(await menu.evaluate(el => el.open))) await menu.locator('summary').click()
    await page.locator('#pick').selectOption('6')
    if (await menu.evaluate(el => el.open)) await menu.locator('summary').click()
    await capture('05-selected-controller')
    await page.getByText('Pin names and mapping',{exact:true}).click()
    await page.locator('#studioFullPinMap').click()
    const pinMap=page.locator('dialog.physical-pin-map')
    await pinMap.waitFor()
    const pinCoverage=await page.evaluate(()=>{
      const load=window.CircuitMindStudio.getCircuit().loads[6],p=window.CircuitMindParts.model(load)
      const entries=[...document.querySelectorAll('.pin-map-entry')]
      return {expected:p.pads.length,displayed:entries.length,correct:entries.every(e=>{
        const pin=p.pads.find(p=>p.id===e.dataset.pinId)
        return pin&&e.querySelector('text').textContent===(pin.label||'Name unknown')
      })}
    })
    assert.equal(pinCoverage.displayed,pinCoverage.expected)
    assert.equal(pinCoverage.correct,true)
    evidence.pinMap=pinCoverage
    await capture('09-full-pin-map')
    const mappedPin=await pinMap.locator('[data-pin-id]').first().getAttribute('data-pin-id')
    await pinMap.locator('[data-pin-id]').first().locator('text').click()
    await pinMap.waitFor({state:'detached'})
    assert.equal(await page.locator('#map [data-pin-spotlight]').count(),1)
    evidence.pinMap.locatedPin=mappedPin
    await page.getByText('Pin names and mapping',{exact:true}).click()
    await page.getByText('Pin names and mapping',{exact:true}).click()
    const pinRow=page.locator('#studioPinList li').first()
    await pinRow.getByRole('button',{name:/^Locate /}).click()
    const spotlight=page.locator('#map [data-pin-spotlight]')
    await spotlight.waitFor()
    const located=await page.evaluate(()=>{
      const callout=document.querySelector('#map [data-pin-spotlight]'),circle=callout.querySelector('circle')
      const part=window.CircuitMindParts.model(window.CircuitMindStudio.getCircuit().loads[6])
      const pin=part.pads[0],o=document.querySelector('#map [data-terminal-group="6"] [data-pad="0"]')
      const screen=(el)=>new DOMPoint(Number(el.getAttribute('cx')),Number(el.getAttribute('cy'))).matrixTransform(el.getScreenCTM())
      const a=screen(circle),b=screen(o)
      return {text:callout.querySelector('text').textContent,expected:pin.label||'Name unknown',distance:Math.hypot(a.x-b.x,a.y-b.y)}
    })
    assert.equal(located.text,located.expected)
    assert.ok(located.distance<1,'Pin callout must point to the physical terminal')
    await capture('08-pin-locate')
    await page.getByText('Pin names and mapping',{exact:true}).click()
    await page.locator('#fit').click()
    const box = await page.locator('#map').boundingBox()
    const before = await page.locator('#map svg').getAttribute('viewBox')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.wheel(0, -180)
    assert.notEqual(await page.locator('#map svg').getAttribute('viewBox'), before)
    await page.locator('#fit').click()
    const nodes = page.locator('#map [data-node]')
    await page.getByText('Pin names and mapping', { exact: true }).click()
    await page.locator('#studioPinList').getByRole('button',{name:'Wire from pin'}).first().click()
    await nodes.first().click({ force: true })
    await page.locator('#map [data-wire]').first().waitFor()
    await page.getByText('Pin names and mapping', { exact: true }).click()
    const first = nodes.first(), second = page.locator('#map [data-node]:not([data-node="0"])').first()
    await first.click({ force: true })
    await second.click({ force: true })
    await page.locator('#map [data-wire]').first().waitFor()
    const tool = async id => {
      if (!(await menu.evaluate(el => el.open))) await menu.locator('summary').click()
      await page.locator('#' + id).click()
      if (await menu.evaluate(el => el.open)) await menu.locator('summary').click()
    }
    await tool('remove')
    assert.equal(await page.locator('#map [data-part]').count(), 6)
    await tool('undo')
    assert.equal(await page.locator('#map [data-part]').count(), 7)
    await tool('redo')
    assert.equal(await page.locator('#map [data-part]').count(), 6)
    await tool('undo')
    evidence.checks = { ...evidence.checks, fit: true, fitLabelsInView:true, pinLocate:true, zoom: true, wiring: true, deletion: true, undo: true, redo: true }
    await page.locator('#nav [data-go="Code"]').click()
    await page.locator('#sketch').waitFor()
    // The seven-part visual study includes a controller without a verified
    // firmware target. Capture a separate supported board through the UI.
    const firmwarePage=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
    try{
      await firmwarePage.goto('http://'+process.env.CIRCUITMIND_HOST+'/')
      await firmwarePage.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
      await firmwarePage.locator('#nav [data-go="Architect"]').click()
      if(!(await firmwarePage.locator('#filter').isVisible()))await firmwarePage.locator('#studioAdd').click()
      await firmwarePage.locator('#filter').fill('ESP32-S3-DevKitC-1-N8')
      await firmwarePage.locator('#parts .physical-card:visible').filter({hasText:'ESP32-S3-DevKitC-1-N8 v1.1'}).first().click()
      await firmwarePage.locator('#nav [data-go="Code"]').click()
      await firmwarePage.waitForFunction(()=>document.getElementById('sketch')?.value.includes('void setup'))
      await firmwarePage.screenshot({path:path.join(out,'06-firmware-studio.png')})
      evidence.screenshots.push('06-firmware-studio.png')
      evidence.firmware={supportedController:'ESP32-S3-DevKitC-1-N8 v1.1',generated:true}
    }finally{await firmwarePage.close()}
    await page.locator('#nav [data-go="Review"]').click()
    await page.locator('#scanProject').click()
    await page.getByRole('button', { name: 'Close', exact: true }).click()
    await page.locator('#workspaceSurface').evaluate(el=>el.scrollTop=0)
    assert.equal(await page.locator('#reviewCircuitGraphic .contact-hit,#reviewCircuitGraphic .wire-hit').count(),0,'Read-only preview must not show canvas hit targets')
    await capture('07-circuitguard-findings')
    const group = page.locator('#findings details').first()
    await group.waitFor()
    if (!(await group.evaluate(el => el.open))) await group.locator('summary').first().click()
    await group.scrollIntoViewIfNeeded()
    await capture('10-grouped-findings')
    await studio()
    await openLibrary()
    await page.locator('#filter').fill('SparkFun_CAN-Bus_Shield')
    await page.locator('#parts .physical-card:visible').first().waitFor()
    const conflict=page.locator('#parts .physical-card:visible').filter({hasText:'Conflicting source pin counts'}).first()
    await conflict.waitFor()
    await conflict.click()
    await page.getByText('Conflicting source pin counts — verify exact variant',{exact:false}).waitFor()
    evidence.checks.identityConflictWarning=true
    assert.deepEqual(errors, [])
  } finally {
    fs.writeFileSync(path.join(out, 'evidence.json'), JSON.stringify(evidence, null, 2))
    await browser?.close()
    await new Promise(resolve => server.close(resolve))
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })

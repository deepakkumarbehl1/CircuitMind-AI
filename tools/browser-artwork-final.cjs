// Inspect representative search results, thumbnails and placed physical terminals.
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
  const server = require('../server')('')
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  const out = process.env.CIRCUITMIND_EVIDENCE_DIR || path.join(process.cwd(), '.review', 'final-artwork')
  fs.mkdirSync(out, { recursive: true })
  const report = { transport: 'real loopback HTTP', results: [] }
  let browser
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
    for (const [i, query] of ['XL6009', 'SSD1306', 'OLED', 'LED matrix', 'MAX7219', 'ESP32-S3', 'ESP32-P4', 'ESP32-C3', 'HC-SR04', 'resistor'].entries()) {
      const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
      const errors = [], failed = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('response', response => { if (response.status() >= 400) failed.push(response.url()) })
      await page.goto('http://' + process.env.CIRCUITMIND_HOST + '/', { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready')
      await page.locator('#nav [data-go="Architect"]').click()
      if (!(await page.locator('#filter').isVisible())) await page.locator('#studioAdd').click()
      await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
      const matches = await page.evaluate(q => window.CircuitMindPhysicalLibrary.search(q, { limit: 20 }).map(p => ({
        id: p.id, name: p.name, variant: p.variant, kind: p.profileKind, artwork: p.assetStatus, terminals: p.pads.length
      })), query)
      const preferred = query==='resistor' ? matches.find(p=>p.kind==='discrete-component'&&/^resistor$/i.test(p.name)&&p.terminals===2) : matches.find(p => p.kind === 'complete-module' && p.artwork !== 'ambiguous-source-artwork') || matches[0]
      assert.ok(preferred, 'No matching component for '+query)
      await page.locator('#filter').fill(preferred.name)
      const card = page.locator('[data-profile-id="'+preferred.id+'"]:visible')
      await card.waitFor()
      await card.locator('img').evaluate(img=>img.decode())
      const thumbnail = await card.evaluate(el => {
        const img = el.querySelector('img')
        return { name: el.querySelector('b')?.textContent, src: img?.getAttribute('src')?.startsWith('data:') ? 'fallback' : img?.getAttribute('src'), loaded: !!img && img.complete && img.naturalWidth > 0 }
      })
      assert.equal(thumbnail.loaded,true)
      const stem = String(i + 1).padStart(2, '0') + '-' + query.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await page.screenshot({ path: path.join(out, stem + '-search.png') })
      await card.click()
      await page.locator('#fit').click()
      await page.waitForFunction(()=>{
        const images=[...document.querySelectorAll('#map [data-part] image[data-artwork-image]')]
        return images.every(image=>image.dataset.artworkLoaded!==undefined)
      })
      const placement = await page.evaluate(() => {
        const circuit = window.CircuitMindStudio.getCircuit(), load = circuit.loads.at(-1)
        const model = window.CircuitMindParts.model(load)
        const group = document.querySelector('#map [data-terminal-group]')
        const hits = [...(group?.querySelectorAll('[data-node]') || [])]
        return { id: model.id, name: model.name, kind: model.profileKind, asset: model.asset,
          expectedTerminals: model.pads.length, renderedTerminals: hits.length,
          coordinatesMatch: hits.every((hit, index) => Number(hit.getAttribute('cx')) === model.pads[index]?.x && Number(hit.getAttribute('cy')) === model.pads[index]?.y),
          imagePresent: !!document.querySelector('#map [data-part] image'), artworkLoaded: [...document.querySelectorAll('#map [data-part] image[data-artwork-image]')].every(image=>image.dataset.artworkLoaded==='true'), fallback: [...document.querySelectorAll('#map [data-part] .asset-fallback')].some(el=>getComputedStyle(el).display!=='none') }
      })
      await page.screenshot({ path: path.join(out, stem + '-placed.png') })
      if(query==='XL6009'){
        await page.getByText('Pin names and mapping',{exact:true}).click()
        const note=page.locator('#studioPinAgreement')
        await note.getByText('Pin labels and relative corners match the annotated image.',{exact:false}).waitFor()
        assert.match(await note.getByRole('link',{name:'Annotated source image'}).getAttribute('href'),/XL6009-Manual\.pdf#page=1$/)
        await page.screenshot({path:path.join(out,'01-xl6009-source-review.png')})
        await page.locator('#studioFullPinMap').click()
        const dialog=page.locator('dialog.physical-pin-map')
        await dialog.getByRole('link',{name:'Annotated source image'}).waitFor()
        await dialog.getByRole('button',{name:'Close'}).click()
        placement.annotatedImageReview=true
      }
      report.results.push({ query, matches, thumbnail, placement, errors, failed })
      assert.equal(placement.id,preferred.id,'placed variant must match the selected card')
      assert.equal(placement.renderedTerminals, placement.expectedTerminals)
      assert.equal(placement.coordinatesMatch, true)
      if(placement.imagePresent){assert.equal(placement.artworkLoaded,true);assert.equal(placement.fallback,false)}
      assert.deepEqual(errors, [])
      await page.close()
    }
    const fallbackPage=await browser.newPage()
    try {
      await fallbackPage.goto('http://'+process.env.CIRCUITMIND_HOST+'/',{waitUntil:'domcontentloaded'})
      await fallbackPage.waitForFunction(()=>typeof HardwareArt!=='undefined')
      await fallbackPage.evaluate(()=>{
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
        svg.id='fallback-acceptance'
        svg.innerHTML=HardwareArt.art({name:'Missing artwork fixture',art:'physical',asset:'/assets/components/missing-evidence.svg',w:100,h:60})
        document.body.append(svg)
        HardwareArt.bind(svg)
      })
      await fallbackPage.waitForFunction(()=>{
        const fallback=document.querySelector('#fallback-acceptance .asset-fallback')
        const image=document.querySelector('#fallback-acceptance image')
        return fallback&&image&&getComputedStyle(fallback).display!=='none'&&getComputedStyle(image).display==='none'
      })
      report.missingArtworkFallbackVerified=true
    } finally {await fallbackPage.close()}
  } finally {
    fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n')
    await browser?.close()
    await new Promise(resolve => server.close(resolve))
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })

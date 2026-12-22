#!/usr/bin/env node
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { chromium } = require('playwright')
const createServer = require('../server')
const root = path.resolve(__dirname, '..')
const checkpoint = '8bcdb497f0de3b24fdf9962213a87734a0ef5c49'
const out = path.resolve(process.argv[2] || path.join(root,'.review','production-contact-sheets'))
const dir = path.join(out,'Contact_Sheets_PNG')
const origin = 'http://127.0.0.1:4178'
const escape = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))

async function main() {
  // The reporting tool may change while the audited renderer and data must match.
  execFileSync('git',['diff','--exit-code',checkpoint,'--','*.js','*.html','*.css','assets'],{cwd:root,stdio:'ignore'})
  fs.mkdirSync(dir,{recursive:true})
  const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  try {
    const context = await browser.newContext({viewport:{width:1600,height:1000}})
    const handler = createServer('').listeners('request')[0]
    await context.route(origin+'/**',async route=>{
      const url = new URL(route.request().url())
      const response = {headers:{},setHeader(k,v){this.headers[k]=v},writeHead(status,h){this.status=status;Object.assign(this.headers,h)}}
      const result = await new Promise(resolve=>{
        response.end = body=>resolve({status:response.status,headers:response.headers,body})
        handler({url:url.pathname+url.search,method:'GET',headers:{host:url.host}},response)
      })
      await route.fulfill(result)
    })
    const app = await context.newPage(), sheet = await context.newPage()
    await app.goto(origin)
    await app.locator('#nav [data-go="Architect"]').click()
    await app.waitForFunction(()=>window.CircuitMindPhysicalLibrary?.stats.searchIndexedDefinitions>0)
    const totals = await app.evaluate(()=>{
      const lib=window.CircuitMindPhysicalLibrary
      return {sourceDefinitions:lib.rows.length,normalizedDefinitions:lib.stats.searchIndexedDefinitions,
        quarantinedSourceRecords:lib.profiles.filter(p=>p.assetStatus==='ambiguous-source-artwork').length,
        quarantinedSearchableDefinitions:lib.stats.ambiguousArtworkDefinitions}
    })
    const report={checkpoint,renderer:'catalog.js normalized profiles + HardwareArt.art',...totals,sheets:0,sheet97:[]}
    for(let offset=0;offset<totals.sourceDefinitions;offset+=40){
      const cards=await app.evaluate(offset=>window.CircuitMindPhysicalLibrary.profiles.slice(offset,offset+40).map(p=>({
        name:p.name,variant:p.variant,status:p.assetStatus,w:p.w,h:p.h,pads:p.pads.map(a=>({x:a.x,y:a.y})),
        svg:HardwareArt.art(p)
      })),offset)
      const body=cards.map(c=>{
        const dots=c.pads.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="'+Math.max(c.w,c.h)*.009+'" fill="#ffbc40" stroke="#25262b" stroke-width="'+Math.max(c.w,c.h)*.003+'"/>').join('')
        return '<article><svg viewBox="0 0 '+c.w+' '+c.h+'">'+c.svg+dots+'</svg><b>'+escape(c.name)+'</b><small>'+escape(c.variant)+'</small><span>'+(c.status==='ambiguous-source-artwork'?'ARTWORK UNAVAILABLE · quarantined':escape(c.status))+' · '+c.pads.length+' terminals</span></article>'
      }).join('')
      await sheet.setContent('<base href="'+origin+'/"><style>*{box-sizing:border-box}body{background:#152722;color:white;font:13px Arial;margin:18px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}article{background:#284038;padding:9px;border-radius:6px}svg{display:block;width:100%;height:132px;background:#f4f5f3}b,small,span{display:block;overflow-wrap:anywhere;margin-top:4px}span{color:#f4d78d}</style>'+body)
      const observed=await sheet.locator('article').evaluateAll(async nodes=>Promise.all(nodes.map(async n=>{
        const svg=n.querySelector('svg'), box=svg.getBBox(), v=svg.viewBox.baseVal
        const left=Math.min(0,box.x),top=Math.min(0,box.y)
        svg.setAttribute('viewBox',[left,top,Math.max(v.width,box.x+box.width)-left,Math.max(v.height,box.y+box.height)-top].join(' '))
        const img=n.querySelector('image'),href=img?.getAttribute('href')
        if(href){const probe=new Image();probe.src=href;await probe.decode()}
        return {labelled:n.querySelector('.asset-fallback')?.textContent.includes('ARTWORK UNAVAILABLE')||false,image:Boolean(href),terminals:n.querySelectorAll('svg>circle').length}
      })))
      for (const [i,c] of cards.entries()){
        const o=observed[i], quarantined=c.status==='ambiguous-source-artwork'
        assert.equal(o.terminals,c.pads.length)
        if(quarantined){assert.equal(o.labelled,true);assert.equal(o.image,false)}
        if(c.status==='source-backed-physical-artwork')assert.equal(o.image,true,c.variant)
        if(offset===3840)report.sheet97.push({name:c.name,variant:c.variant,status:c.status,...o})
      }
      report.sheets++
      await sheet.screenshot({path:path.join(dir,'contact-sheet-'+String(report.sheets).padStart(3,'0')+'.png'),fullPage:true})
    }
    report.fallbacksOnSheet97=report.sheet97.filter(c=>c.labelled&&!c.image).length
    assert.ok(report.fallbacksOnSheet97>0)
    fs.writeFileSync(path.join(out,'PRODUCTION_RENDERER_CONTACT_SHEETS.json'),JSON.stringify(report,null,2)+'\n')
    console.log(JSON.stringify({...report,sheet97:undefined}))
  } finally {await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})

const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const stems=['aht20','ds3231-qt','reverse-tft-feather','ina219','pcf8523']
const dir=path.resolve(__dirname,'../competition/verification/visual-usability/board-sources')
const maps=stems.map(stem=>({stem,...JSON.parse(fs.readFileSync(path.join(dir,stem+'-map.json'),'utf8'))}))
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port
 await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],results=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  for(const m of maps){
   const record=await page.evaluate(({name,variant})=>window.CircuitMindPhysicalLibrary.search(name)
    .find(p=>p.name===name&&p.variant===variant),m)
   assert.ok(record,m.stem+' exact variant missing')
   assert.equal(record.pads.length,m.mappings.length)
   for(const [boardPad,id,kind] of m.mappings){
    const pad=record.pads.find(p=>p.id===id)
    assert.ok(pad,m.stem+' '+id+' missing')
    assert.equal(pad.positionEvidence?.boardPad,boardPad)
    assert.equal(pad.positionEvidence?.status,kind==='header'?'board-position-matched':'port-net-matched-location-unverified')
   }
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(m.name)
   await page.locator('[data-profile-id="'+record.id+'"]:visible').first().click()
   const evidence=page.locator('#studioSelectedEvidence');await evidence.waitFor({state:'visible'})
   const load=await page.evaluate(id=>window.CircuitMindStudio.getCircuit().loads.find(l=>l.profile===id),record.id)
   assert.ok(load,m.stem+' not placed')
   assert.equal(load.definition.boardPinEvidence?.revision,record.boardPinEvidence?.revision)
   results.push({stem:m.stem,id:record.id,variant:m.variant,terminals:record.pads.length,
    matchedPositions:record.pads.filter(p=>p.positionEvidence?.status==='board-position-matched').length,
    netMatchedPositionUnknown:record.pads.filter(p=>p.positionEvidence?.status==='port-net-matched-location-unverified').length})
  }
  assert.ok(await page.evaluate(()=>window.CircuitMindStudio.save()))
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const saved=await page.evaluate(ids=>window.CircuitMindStudio.getCircuit().loads.filter(l=>ids.includes(l.definition?.id)).map(l=>l.definition.id),results.map(r=>r.id))
  assert.equal(saved.length,maps.length)
  assert.deepEqual(errors,[])
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/five-board-mapping'
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({results,persisted:true,errors},null,2)+'\n')
  console.log('Five exact PCB-backed boards placed and persisted; port positions remain explicitly unverified')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(error=>{console.error(error);process.exitCode=1})

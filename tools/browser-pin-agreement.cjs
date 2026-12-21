const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const {selection,coverage,records}=await page.evaluate(async()=>{
   const index=await window.CircuitMindPinAgreement.load(),lib=window.CircuitMindPhysicalLibrary
   const eligible=lib.profiles.filter(p=>window.CircuitMindPinAgreement.match(index,p))
   const coverage={total:0,matched:0,unmatched:0,byKind:{},byScope:{fritzing:0,'kicad-symbol-footprint':0},unmatchedByArtworkStatus:{}},records=[]
   for(let offset=0;;offset+=500){
    const page=lib.page('',{offset,limit:500})
    for(const p of page.items){
     const evidence=window.CircuitMindPinAgreement.match(index,p),matched=!!evidence,kind=coverage.byKind[p.profileKind]||{total:0,matched:0}
     const boardPositions=p.pads.filter(a=>a.positionEvidence?.status==='board-position-matched').length
     const unknownNames=p.pads.filter(pin=>!pin.label||/^(?:connector\d+|N\$\d+|unknown|unnamed|n\/a)$/i.test(String(pin.label).trim())).map(pin=>pin.id)
     records.push({id:p.id,variant:p.variant,name:p.name,kind:p.profileKind,terminals:p.pads.length,
      unknownNameIds:unknownNames,manufacturerPositionIds:p.pads.filter(a=>a.positionEvidence?.status==='board-position-matched').map(a=>a.id),
      netOnlyIds:p.pads.filter(a=>a.positionEvidence?.status==='net-matched').map(a=>a.id),
      ...(p.boardPinEvidence?{manufacturerBoardPositions:boardPositions,boardSource:p.boardPinEvidence.source}:{}),
      ...(evidence?{status:'source-agreement',scope:evidence.scope||'fritzing',source:evidence.source,sha256:evidence.sha256}:
       {status:'no-indexed-agreement',reason:window.CircuitMindPinAgreement.unmatchedReason(index,p)})})
     if(evidence)coverage.byScope[evidence.scope||'fritzing']++
     else coverage.unmatchedByArtworkStatus[p.assetStatus]=(coverage.unmatchedByArtworkStatus[p.assetStatus]||0)+1
     coverage.total++;coverage[matched?'matched':'unmatched']++;kind.total++;if(matched)kind.matched++
     coverage.byKind[p.profileKind]=kind
    }
    if(offset+500>=page.total)break
   }
   const selection=['resistor','capacitor','transistor','sensor','board'].map(category=>{
    const p=eligible.find(p=>(p.name+' '+p.category).toLowerCase().includes(category)&&lib.search(p.variant,{limit:500}).some(q=>q.id===p.id))
    return p?{id:p.id,variant:p.variant,name:p.name,scope:window.CircuitMindPinAgreement.match(index,p).scope||'fritzing'}:null
   })
   const ic=eligible.find(p=>p.assetStatus==='generated-package'&&p.profileKind==='bare-ic'&&p.pads.some(a=>a.label.includes('~{'))&&lib.search(p.variant,{limit:500}).some(q=>q.id===p.id))
   if(ic)selection.push({id:ic.id,variant:ic.variant,name:ic.name,scope:'kicad-symbol-footprint'})
   return {selection,coverage,records}
  })
  assert.ok(selection.length===6&&selection.every(Boolean),'Expected source-matched examples in each category')
  for(const part of selection){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(part.variant)
   await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
   const details=page.locator('#studioSelectedCard details').first()
   if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
   const expected=part.scope==='kicad-symbol-footprint'?'match the pinned KiCad':'match the pinned Fritzing'
   await page.waitForFunction(text=>document.getElementById('studioPinAgreement')?.textContent.includes(text),expected)
  }
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/production-followup'
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/source-pin-agreement.png'})
  await page.locator('#studioFullPinMap').click()
  const dialog=page.locator('dialog.physical-pin-map')
  await dialog.waitFor()
  assert.ok(await dialog.locator('text[text-decoration="overline"]').count()>0,'KiCad active-low labels must render as overbars')
  const rawTitles=await dialog.locator('g.pin-map-entry title').allTextContents()
  assert.ok(rawTitles.some(t=>t.includes('source label ~{')),'Raw KiCad notation remains available in details')
  await page.screenshot({path:out+'/active-low-pin-map.png'})
  await dialog.getByRole('button',{name:'Close'}).click()
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/source-pin-browser.json',JSON.stringify({transport:'real loopback HTTP and browser UI',scope:'Pinned Fritzing and KiCad symbol/footprint agreement for default searchable definitions. Hardware certification remains separate.',coverage,selection,errors},null,2)+'\n')
  fs.writeFileSync(out+'/source-pin-records.jsonl',records.map(r=>JSON.stringify(r)).join('\n')+'\n')
  console.log('Verified source agreement in inspector for',selection.length,'categories')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

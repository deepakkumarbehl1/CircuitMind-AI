// Real pointer acceptance for all named resistor, capacitor and transistor records.
// Selection uses the same category heuristics as summarize-registry-wiring.cjs.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results=[],errors=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const selection=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,all=[]
   for(let offset=0;;offset+=500){const p=lib.page('',{offset,limit:500});all.push(...p.items);if(offset+500>=p.total)break}
   const board=all.find(p=>p.profileKind==='controller'&&/ESP32-C6/i.test(p.name)&&p.pads.some(a=>a.kind==='ground'&&!a.locked))
   const cases=[]
   for(const p of all){
    if(p.profileKind==='controller'||p.profileKind==='footprint-template')continue
    const n=p.name+' '+(p.category||'')
    if(/matrix|display|oled|\blcd\b/i.test(n))continue
    const category=/transistor|mosfet|\b(?:npn|pnp)\b/i.test(n)?'Transistors':/capacitor|electrolytic|\bmlcc\b|^C_/i.test(n)?'Capacitors':/resistor|potentiometer|rheostat|^R_/i.test(n)?'Resistors':null
    if(category)cases.push({id:p.id,name:p.name,variant:p.variant,category,pads:p.pads.map(a=>({id:a.id,locked:!!a.locked}))})
   }
   return {board:{id:board.id,variant:board.variant},cases}
  })
  async function place(id,query){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query)
   const card=page.locator('[data-profile-id="'+id+'"]:visible').first()
   await card.waitFor();await card.click()
   await page.waitForFunction(id=>window.CircuitMindStudio.getCircuit().loads.some(l=>l.profile===id),id)
  }
  await place(selection.board.id,selection.board.variant)
  for(const item of selection.cases){
   let placed=false;const connected=[]
   try{
    await place(item.id,item.variant||item.name);placed=true
    await page.locator('#fit').click()
    for(const pad of item.pads.filter(a=>!a.locked)){
     const points=await page.evaluate(id=>{
      const c=window.CircuitMindStudio.getCircuit()
      const point=(i,pad)=>{
       const part=c.loads[i].definition,p=part.pads.find(a=>a.id===pad)
       const group=[...document.querySelectorAll('#map [data-terminal-group="'+i+'"]')].find(el=>el.getAttribute('data-terminal-ids')?.split(',').includes(pad))
       const idx=part.pads.findIndex(a=>a.id===pad)
       const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+idx+'"]')||group||document.querySelector('#map [data-terminal-group="'+i+'"]')
       if(!el||!p)return null
       const q=new DOMPoint(p.x,p.y).matrixTransform(el.getScreenCTM())
       return {x:q.x,y:q.y}
      }
      const anchor=c.loads[0].definition.pads.find(a=>a.kind==='ground'&&!a.locked)
      return {target:point(1,id),anchor:point(0,anchor.id),anchorId:anchor.id}
     },pad.id)
     assert.ok(points.target&&points.anchor,'Physical coordinates unavailable')
     await page.mouse.click(points.anchor.x,points.anchor.y)
     let picker=page.getByRole('dialog',{name:'Choose a physical terminal'})
     if(await picker.isVisible()){
      const b=picker.getByRole('button'),labels=await b.allTextContents()
      const ix=labels.findIndex(s=>s.endsWith(' · '+points.anchorId));assert.ok(ix>=0);await b.nth(ix).click()
     }
     await page.mouse.click(points.target.x,points.target.y)
     if(await picker.isVisible()){
      const b=picker.getByRole('button'),labels=await b.allTextContents()
      const ix=labels.findIndex(s=>s.endsWith(' · '+pad.id));assert.ok(ix>=0);await b.nth(ix).click()
     }
     const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires||[])
     assert.ok(wires.some(w=>w.some(n=>n.i===0&&n.pad===points.anchorId)&&w.some(n=>n.i===1&&n.pad===pad.id)),'Missing connection '+pad.id)
     connected.push(pad.id)
    }
    results.push({...item,placed,connected,status:connected.length?'passed':'unverified'})
   }catch(e){results.push({...item,placed,connected,status:'failed',reason:e.message.slice(0,350)});await page.keyboard.press('Escape')}
   finally{
    if(placed){
     await page.keyboard.press('Escape')
     if(!(await page.locator('#remove').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
     await page.locator('#remove').click()
     await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===1)
    }
   }
  }
  const groups={}
  for(const r of results){const g=groups[r.category]??={total:0,passed:0,failed:0,unverified:0,connected:0};g.total++;g[r.status]++;g.connected+=r.connected.length}
  const report={scope:'Default-search named passive/transistor records, heuristic categories. Actual mouse clicks for each unlocked terminal; physical mapping accuracy requires independent evidence.',groups,results,errors}
  const dir=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/production-followup'
  fs.writeFileSync(dir+'/passive-transistor-pointer.json',JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({groups,errors,failures:results.filter(r=>r.status==='failed').slice(0,5)}))
  assert.equal(results.filter(r=>r.status==='failed').length,0);assert.deepEqual(errors,[])
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

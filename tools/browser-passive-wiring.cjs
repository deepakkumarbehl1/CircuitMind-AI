// Real pointer wiring for every searchable resistor and capacitor terminal.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results=[],errors=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const selection=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,all=[]
   for(let offset=0;;offset+=500){const p=lib.page('',{offset,limit:500});all.push(...p.items);if(offset+500>=p.total)break}
   const board=all.find(p=>p.profileKind==='controller'&&p.pads.some(a=>a.kind==='ground'&&!a.locked)&&p.pads.some(a=>a.kind==='gpio'&&!a.locked))
   return {board:{id:board.id,variant:board.variant},parts:all.filter(p=>p.pads.length>=2&&/resistor|capacitor/i.test(p.name+' '+p.category)).map(p=>({id:p.id,name:p.name,variant:p.variant,terminals:p.pads.length,unavailable:p.pads.map((a,i)=>a.locked||p.pads.some((b,j)=>i!==j&&a.x===b.x&&a.y===b.y))}))}
  })
  async function place(p){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.variant)
   await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
  }
  await place(selection.board)
  for(const part of selection.parts){
   const eligible=part.unavailable.map((skip,i)=>skip?null:i).filter(i=>i!==null)
   if(!eligible.length){results.push({...part,status:'unverified',reason:'All physical terminals are locked or coincident'});continue}
   let placed=false
   try{
    await place(part);placed=true;await page.locator('#fit').click()
    const points=await page.evaluate(indices=>{
     const c=window.CircuitMindStudio.getCircuit(),board=c.loads[0].definition.pads,target=c.loads[1].definition.pads
     const point=(i,j,id)=>{const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)throw Error('Missing terminal');const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y,i,id}}
     const g=board.findIndex(a=>a.kind==='ground'&&!a.locked),s=board.findIndex(a=>a.kind==='gpio'&&!a.locked)
     return indices.map((j,k)=>[point(0,k%2?s:g,board[k%2?s:g].id),point(1,j,target[j].id)])
    },eligible)
    for(const pair of points)for(const p of pair)await page.mouse.click(p.x,p.y)
    const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires||[])
    const linked=(a,b)=>wires.some(pair=>pair.some(n=>n.i===a.i&&n.pad===a.id)&&pair.some(n=>n.i===b.i&&n.pad===b.id))
    assert.ok(points.every(([a,b])=>linked(a,b)),'Every eligible terminal must connect to the intended board pin')
    results.push({...part,status:eligible.length===part.terminals?'passed':'unverified',connected:eligible.length})
   }catch(e){results.push({...part,status:'failed',reason:e.message.slice(0,250)})}
   finally{if(placed){await page.keyboard.press('Escape');if(!(await page.locator('#remove').isVisible()))await page.getByText('Edit tools',{exact:true}).click();await page.locator('#remove').click();await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().loads.length===1)}}
  }
  assert.deepEqual(errors,[])
 }finally{
  const out=path.resolve(process.env.AUDIT_OUTPUT||'.review/passive-wiring');fs.mkdirSync(out,{recursive:true})
  const report={scope:'Real mouse clicks to every unlocked, noncoincident terminal of searchable resistor/capacitor records selected by name or category. Locked and coincident terminals need separate verification; not hardware certification.',results,errors}
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
  await browser?.close();await new Promise(ok=>server.close(ok))
 }
 const failed=results.filter(r=>r.status==='failed');console.log(JSON.stringify({total:results.length,passed:results.filter(r=>r.status==='passed').length,unverified:results.filter(r=>r.status==='unverified').length,failed:failed.length,errors}));assert.equal(failed.length,0)
}
main().catch(e=>{console.error(e);process.exitCode=1})

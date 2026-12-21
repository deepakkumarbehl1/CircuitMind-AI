// Exercise the production canvas picker using real mouse events. Fixtures are
// selected from the registry, and only setup bypasses the component drawer.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 let browser;const results=[],errors=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(3000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const closeLibrary=page.getByRole('button',{name:'Close component library'})
  if(await closeLibrary.isVisible())await closeLibrary.click()
  const cases=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,all=[]
   for(let offset=0;;offset+=500){const p=lib.page('',{offset,limit:500});all.push(...p.items);if(offset+500>=p.total)break}
   const anchor=all.find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked)&&p.pads[0].x!==p.pads[1].x)
   const cases=[]
   for(const p of all){
    const groups=new Map()
    for(const a of p.pads){if(a.locked)continue;const key=a.x+','+a.y;groups.set(key,[...(groups.get(key)||[]),a.id])}
    for(const group of groups.values())if(group.length>1)cases.push({id:p.id,name:p.name,group})
   }
   return {anchor:anchor.id,cases}
  })
  for(const item of cases.cases){
   try{
    const points=await page.evaluate(({anchor,item})=>{
     const lib=window.CircuitMindPhysicalLibrary,c=window.CircuitMindStudio.getCircuit()
     const target=Parts.peripheral(lib.get(item.id)),ref=Parts.peripheral(lib.get(anchor))
     target.x=64;target.y=64;ref.x=target.definition.w+320;ref.y=64
     c.loads.splice(0,c.loads.length,target,ref);c.wires=[];c.crossings=[];fit()
     const point=(i,id)=>{
      const part=c.loads[i].definition,p=part.pads.find(a=>a.id===id)
      const el=document.querySelector('#map [data-terminal-group="'+i+'"]')
      const q=new DOMPoint(p.x,p.y).matrixTransform(el.getScreenCTM())
      return {x:q.x,y:q.y}
     }
     return {target:point(0,item.group[0]),anchor:point(1,ref.definition.pads[0].id),anchorId:ref.definition.pads[0].id}
    },{anchor:cases.anchor,item})
    await page.mouse.click(points.anchor.x,points.anchor.y)
    await page.mouse.click(points.target.x,points.target.y)
    const picker=page.getByRole('dialog',{name:'Choose a physical terminal'})
    await picker.waitFor({state:'visible'})
    const choose=async id=>{
     const buttons=picker.getByRole('button'),labels=await buttons.allTextContents()
     const index=labels.findIndex(label=>label.endsWith(' · '+id))
     assert.ok(index>=0,'Missing picker choice '+id);await buttons.nth(index).click()
    }
    await choose(item.group[0])
    // Drag from the reference to the same shared position and choose another pin.
    for(const id of item.group.slice(1)){
    const refreshed=await page.evaluate(({target,anchor})=>{
     const c=window.CircuitMindStudio.getCircuit()
     const point=(i,id)=>{
      const p=c.loads[i].definition.pads.find(a=>a.id===id)
      const el=document.querySelector('#map [data-terminal-group="'+i+'"]')
      const q=new DOMPoint(p.x,p.y).matrixTransform(el.getScreenCTM());return {x:q.x,y:q.y}
     }
     return {target:point(0,target),anchor:point(1,anchor)}
    },{target:id,anchor:points.anchorId})
    await page.mouse.move(refreshed.anchor.x,refreshed.anchor.y);await page.mouse.down()
    await page.mouse.move(refreshed.target.x,refreshed.target.y,{steps:5});await page.mouse.up()
    await picker.waitFor({state:'visible'})
    await choose(id)
    }
    const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
    for(const id of item.group)assert.ok(wires.some(w=>w.some(n=>n.i===0&&n.pad===id)&&w.some(n=>n.i===1&&n.pad===points.anchorId)),'Missing chosen connection '+id)
    results.push({id:item.id,terminals:item.group,status:'passed'})
   }catch(e){results.push({id:item.id,terminals:item.group,status:'failed',reason:e.message.slice(0,300)});await page.keyboard.press('Escape')}
  }
  assert.deepEqual(errors,[])
  const failed=results.filter(r=>r.status==='failed')
  const report={scope:'All registry-selected coincident unlocked terminal groups; real click and drag selection through canvas picker. Every terminal in each group is wired.',definitions:new Set(cases.cases.map(c=>c.id)).size,total:cases.cases.length,passed:results.length-failed.length,failed:failed.length,results,errors}
  const dir='competition/verification/visual-usability/production-followup'
  fs.writeFileSync(dir+'/coincident-terminals.json',JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({total:report.total,passed:report.passed,failed:report.failed,examples:failed.slice(0,3)}))
  assert.equal(failed.length,0)
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

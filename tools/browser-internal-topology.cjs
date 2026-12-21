const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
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
  async function place(query,predicate){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
   const id=await page.evaluate(({query,predicate})=>{
    const items=window.CircuitMindPhysicalLibrary.search(query)
    return items.find(p=>predicate==='bus'?p.assetStatus==='source-shared-module-artwork'&&p.internal?.some(g=>g.length>=2):p.type==='resistor'||p.componentKind==='resistor'||/^resistor/i.test(p.name))?.id
   },{query,predicate})
   assert.ok(id,'Missing '+query)
   await page.locator('#filter').fill(query)
   await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
   await page.waitForFunction(id=>window.CircuitMindStudio.getCircuit().loads.some(l=>l.profile===id),id)
   return id
  }
  const board=await place('Arduino Nano Rev3','bus')
  const boardIndex=await page.evaluate(id=>window.CircuitMindStudio.getCircuit().loads.findIndex(l=>l.profile===id),board)
  await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#rotatePart').click()
  await page.waitForFunction(i=>window.CircuitMindStudio.getCircuit().loads[i].angle===90,boardIndex,{timeout:5000})
  const rotated=await page.evaluate(i=>{
   const labels=[...document.querySelectorAll('#map [data-terminal-group="'+i+'"] .terminal-label')]
   return {count:labels.length,upright:labels.every(el=>{const m=el.getScreenCTM();return m.a>0&&Math.abs(m.b)<.001})}
  },boardIndex)
  assert.ok(rotated.count>0);assert.equal(rotated.upright,true)
  const resistor=await place('Resistor','resistor')
  await page.locator('#fit').click()
  const info=await page.evaluate(({board,resistor})=>{
   const c=window.CircuitMindStudio.getCircuit(),bi=c.loads.findIndex(l=>l.profile===board),ri=c.loads.findIndex(l=>l.profile===resistor)
   const b=c.loads[bi].definition,r=c.loads[ri].definition,group=b.internal.find(g=>g.length>=2&&g.every(id=>b.pads.some(p=>p.id===id)))
   function point(i,id){
    const index=c.loads[i].definition.pads.findIndex(p=>p.id===id)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+index+'"]')
    if(!el)throw Error('Missing physical terminal '+id)
    const pt=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM())
    return {x:pt.x,y:pt.y}
   }
   return {bi,ri,group:group.slice(0,2),points:[point(bi,group[0]),point(ri,r.pads[0].id),point(bi,group[1]),point(ri,r.pads[1].id)],pins:r.pads.slice(0,2).map(p=>p.id)}
  },{board,resistor})
  for(const pt of info.points)await page.mouse.click(pt.x,pt.y)
  const result=await page.evaluate(({bi,ri,group,pins})=>{
   const c=window.CircuitMindStudio.getCircuit(),edges=window.CircuitMindParts.electricalEdges(c)
   const key=n=>n.i+':'+n.pad,roots=new Map()
   const root=k=>{while(roots.has(k)&&roots.get(k)!==k)k=roots.get(k);return k}
   for(const [a,b] of edges){const x=root(key(a)),y=root(key(b));if(x!==y)roots.set(x,y)}
   return {drawn:c.wires.length,joined:root(ri+':'+pins[0])===root(ri+':'+pins[1]),busJoined:root(bi+':'+group[0])===root(bi+':'+group[1])}
  },info)
  assert.equal(result.drawn,2);assert.equal(result.joined,true);assert.equal(result.busJoined,true);assert.deepEqual(errors,[])
  const out=path.resolve('.review/internal-topology-browser');fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,'canvas.png')})
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({board,resistor,group:info.group,...result,rotated,errors},null,2))
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

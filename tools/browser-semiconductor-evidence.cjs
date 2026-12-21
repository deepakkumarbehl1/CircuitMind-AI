const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok))
 const port=probe.address().port;await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.locator('#nav [data-go="Architect"]').click()
  for(const [query,id] of [['LM358P','physical:bd0aa1b8cce05bb495cc'],['NE555P','physical:27d764b6a757a2c36ca2'],['BSS138LT1G','physical:682b9066ec68d40682ee']]){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const positions=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.map(l=>({name:l.name,x:l.x,y:l.y,w:l.definition.w,h:l.definition.h})))
  assert.ok(positions.every((a,i)=>positions.every((b,j)=>i===j||a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y)),'Placed bodies must not overlap')
  const pin=async(i,id)=>{
   const p=await page.evaluate(({i,id})=>{
    const pads=window.CircuitMindStudio.getCircuit().loads[i].definition.pads,j=pads.findIndex(p=>p.id===id)
    const el=document.querySelector('#map [data-node="'+i+'"][data-pad="'+j+'"]');if(!el)return null
    const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}
   },{i,id});assert.ok(p);await page.mouse.click(p.x,p.y)
  }
  await pin(0,'8');await pin(1,'8');await pin(0,'4');await pin(1,'1')
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  const details=page.locator('#studioSelectedCard details').first();if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click()
  assert.match(await page.locator('#studioPinList [data-pin-id="4"]').innerText(),/V−[\s\S]*Negative supply/)
  const panel=page.locator('#studioSelectedEvidence');await panel.locator('summary').click()
  await panel.getByText(/Package pinout: 8 of 8/).waitFor()
  await page.getByText('Edit tools',{exact:true}).click();await page.locator('#fit').click()
  await page.locator('#map [data-generated-package-body]').nth(2).waitFor()
  assert.equal(await page.locator('#map [data-generated-package-body]').count(),3)
  const fit=await page.evaluate(()=>{const m=document.querySelector('#map'),r=m.getBoundingClientRect();return [...m.querySelectorAll('[data-part]')].map(p=>{const b=p.getBoundingClientRect();return {visible:b.width>0&&b.height>0&&b.left>=r.left-1&&b.top>=r.top-1&&b.right<=r.right+1&&b.bottom<=r.bottom+1}})})
  assert.equal(fit.length,3);assert.ok(fit.every(p=>p.visible),'Fit All must keep every package visible')
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/semiconductor-evidence';fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:out+'/inspector.png'});await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads[0].definition.pads.find(p=>p.id==='4').label),'V−')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2);assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({placed:3,generatedPackageBodies:3,physicalWires:2,documentedLabels:true,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

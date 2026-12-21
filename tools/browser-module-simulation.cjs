// Check actual library modules remain visible as unmodeled in a mixed simulation.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise((ok,fail)=>reservation.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],placed=[];page.on('pageerror',e=>errors.push(e.stack||e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  for(const query of ['XL6009','OLED','LED matrix','ESP32-S3','HC-SR04','Resistor']){
   const p=await page.evaluate(q=>{const list=window.CircuitMindPhysicalLibrary.search(q,{limit:50});const x=q==='Resistor'?list.find(p=>p.profileKind==='discrete-component'&&p.pads.length===2):list.find(p=>['complete-module','controller'].includes(p.profileKind)&&p.asset);return x&&{id:x.id,name:x.name,kind:x.profileKind}},query)
   assert.ok(p,query+' must have a physical definition')
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(p.name);await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click();placed.push(p)
  }
  // Only the resistor and supply have explicit numeric models. No behavior is
  // invented for the assembled modules, which remain in the actual project.
  await page.evaluate(()=>window.eval(`d.loads[5].simulation={model:'resistor',resistanceOhm:1000};d.loads.push({name:'Test supply',x:800,y:100,simulation:{model:'voltage-source',voltageV:5},definition:{...d.loads[5].definition,id:'test-supply',name:'Test supply',asset:null,art:'symbol',w:90,h:60,internal:[],pads:[{id:'p',label:'OUT',kind:'power',x:0,y:30},{id:'n',label:'GND',kind:'ground',x:90,y:30}]}});d.wires=[[[5,d.loads[5].definition.pads[0].id],[6,'p']].map(([i,pad])=>({i,pad})),[[5,d.loads[5].definition.pads[1].id],[6,'n']].map(([i,pad])=>({i,pad}))]`))
  await page.locator('#nav [data-go="Simulate"]').click();await page.locator('#simulationPanel').evaluate(el=>{el.open=true})
  await page.getByRole('button',{name:'Run simulation',exact:true}).click()
  await page.waitForFunction(()=>document.getElementById('simulationStatus').textContent.includes('Partial simulation'))
  const result=await page.evaluate(()=>window.CircuitMindVirtualLab.result())
  assert.equal(result.netlist.status,'partial');assert.equal(result.netlist.unsupportedLoads.length,5)
  assert.ok(Math.abs(Math.abs(result.branches.E0.currentA)-0.005)<1e-9);assert.deepEqual(errors,[])
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/registry-followup';fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(out+'/module-simulation.json',JSON.stringify({transport:'real loopback HTTP and browser UI',placed,coverage:result.netlist.status,unsupported:result.netlist.unsupportedLoads,modeledResistorCurrentA:result.branches.E0.currentA,limitations:'Only the explicitly configured resistor and test supply are simulated. The five module models are unavailable.'},null,2)+'\n')
  await page.screenshot({path:out+'/partial-simulation.png'});console.log('Module simulation coverage correctly reported as partial')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

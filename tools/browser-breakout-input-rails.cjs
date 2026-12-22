// Verify exact breakout input limits through production wiring and Review.
const net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reservation=net.createServer();await new Promise(ok=>reservation.listen(0,'127.0.0.1',ok))
 const port=reservation.address().port;await new Promise(ok=>reservation.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  async function place(query,documented){
   const p=await page.evaluate(({query,documented})=>window.CircuitMindPhysicalLibrary.search(query)
    .find(p=>documented?!!p.libraryElectricalEvidence:p.pads.length===2&&p.pads.every(a=>!a.locked)&&p.asset),{query,documented})
   assert.ok(p,query)
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(query);await page.locator('[data-profile-id="'+p.id+'"]:visible').first().click()
   return p
  }
  const adc=await place('ADS1115',true),res=await place('Resistor',false);await place('Resistor',false)
  await page.locator('#fit').click()
  async function clickPin(i,label){
   const point=await page.evaluate(({i,label})=>{
    const p=window.CircuitMindStudio.getCircuit().loads[i].definition.pads.find(p=>p.id===label||p.label===label)
    const group=document.querySelector('#map [data-terminal-group="'+i+'"]')
    const v=new DOMPoint(p.x,p.y).matrixTransform(group.getScreenCTM());return {x:v.x,y:v.y}
   },{i,label});await page.mouse.click(point.x,point.y)
  }
  await clickPin(0,'VDD');await clickPin(1,res.pads[0].id)
  await clickPin(0,'GND');await clickPin(2,res.pads[0].id)
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  if(!(await page.locator('#pick').isVisible()))await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#pick').selectOption('0')
  await page.locator('#nav [data-go="Review"]').click()
  const advanced=page.locator('#reviewAdvanced')
  if(!(await advanced.evaluate(el=>el.open)))await advanced.locator('summary').first().click()
  const editor=page.locator('#stressInspector details').first();await editor.locator('summary').first().click()
  await page.getByLabel('Common voltage reference identifier',{exact:true}).fill('bench')
  await page.getByLabel('VDD operating voltage (V)',{exact:true}).fill('5.1')
  await page.getByLabel('GND operating voltage (V)',{exact:true}).first().fill('0')
  await page.getByRole('button',{name:'Save electrical inputs'}).click()
  const warning=page.locator('details.warning-item').filter({hasText:'Supply is outside the documented operating range of 2–5 V.'}).first()
  await warning.waitFor({state:'attached'})
  const parents=await warning.evaluate(el=>{const out=[];for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')out.push({id:p.id,open:p.open});return out})
  for(const parent of parents.reverse())if(!parent.open&&parent.id)await page.locator('#'+parent.id+' > summary').click()
  await warning.locator('summary').click();await warning.getByText('Supply is outside the documented operating range of 2–5 V.',{exact:true}).waitFor()
  await page.getByLabel('VDD operating voltage (V)',{exact:true}).fill('3.3')
  await page.getByRole('button',{name:'Save electrical inputs'}).click()
  await page.locator('details.warning-item.resolved').filter({hasText:'Supply is outside the documented operating range of 2–5 V.'}).waitFor({state:'attached'})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.deepEqual(errors,[]);console.log('ADS1115 '+adc.variant+': physical wiring, overvoltage finding, correction and reload passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

// Verify that coincident physical pads can be explicitly selected in Studio.
const net=require('node:net'),assert=require('node:assert/strict')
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
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const choice=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary
   for(let offset=0;;offset+=500){
    const result=lib.page('',{offset,limit:500})
    for(const p of result.items){
     const a=p.pads.findIndex((x,i)=>!x.locked&&p.pads.some((y,j)=>j>i&&!y.locked&&x.x===y.x&&x.y===y.y))
     if(a<0)continue
     const x=p.pads[a],b=p.pads.findIndex((y,j)=>j>a&&!y.locked&&x.x===y.x&&x.y===y.y)
     return {id:p.id,variant:p.variant,a,b,first:x.id,last:p.pads[b].id}
    }
    if(offset+500>=result.total)return null
   }
  })
  assert.ok(choice,'No coincident source pads found')
  if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
  await page.locator('#filter').fill(choice.variant)
  await page.locator('[data-profile-id="'+choice.id+'"]:visible').first().click()
  await page.getByText('Pin names and mapping',{exact:true}).click()
  const rows=page.locator('#studioPinList li')
  await rows.nth(choice.a).getByRole('button',{name:'Wire from pin'}).click()
  await rows.nth(choice.b).getByRole('button',{name:'Wire from pin'}).click()
  const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
  assert.ok(wires.some(pair=>pair.some(n=>n.pad===choice.first)&&pair.some(n=>n.pad===choice.last)))
  console.log(JSON.stringify({passed:true,choice}))
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

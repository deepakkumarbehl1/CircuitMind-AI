// Verify the draw-along effect with real Studio pointer connections.
const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const part=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked)&&p.asset))
  for(let i=0;i<2;i++){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(part.variant)
   await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  const points=await page.evaluate(()=>{
   return window.CircuitMindStudio.getCircuit().loads.map((l,i)=>l.definition.pads.map(p=>{
    const g=document.querySelector('#map [data-terminal-group="'+i+'"]'),v=new DOMPoint(p.x,p.y).matrixTransform(g.getScreenCTM())
    return {x:v.x,y:v.y}
   }))
  })
  const click=async p=>page.mouse.click(p.x,p.y)
  await page.mouse.move(points[0][0].x,points[0][0].y)
  const hover=await page.locator('#map .contact-hit:hover').evaluate(el=>{
   const style=getComputedStyle(el)
   return {fill:style.fill,stroke:style.stroke}
  })
  assert.ok(['transparent','rgba(0, 0, 0, 0)'].includes(hover.fill),'The enlarged hit target must remain invisible on hover')
  assert.ok(['transparent','rgba(0, 0, 0, 0)'].includes(hover.stroke),'The enlarged hit target must not show a ring on hover')
  await click(points[0][0]);await click(points[1][0])
  const wire=page.locator('#map .wire-appearing').first()
  await wire.waitFor()
  const animation=await wire.evaluate(el=>{
   const a=el.getAnimations().find(a=>a.animationName==='wire-draw')
   if(!a)return null
   a.pause();a.currentTime=250
   return {name:a.animationName,duration:a.effect.getTiming().duration,length:parseFloat(getComputedStyle(el).getPropertyValue('--draw-length')),offset:getComputedStyle(el).strokeDashoffset}
  })
  assert.equal(animation?.name,'wire-draw');assert.equal(animation.duration,1500);assert.ok(animation.length>0);assert.ok(parseFloat(animation.offset)>0&&parseFloat(animation.offset)<animation.length)
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/wire-animation'
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/wire-drawing.png'})
  await wire.evaluate(el=>el.getAnimations().forEach(a=>a.play()))
  await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#wireMotion').uncheck()
  await click(points[0][1]);await click(points[1][1])
  const disabled=await page.locator('#map .wire-visible').last().evaluate(el=>({animation:getComputedStyle(el).animationName,dash:getComputedStyle(el).strokeDasharray}))
  assert.equal(disabled.animation,'none');assert.equal(disabled.dash,'none')
  assert.equal(await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires.length),2)
  assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/browser.json',JSON.stringify({animation,hover,disabled,mouseWires:2,errors},null,2)+'\n')
  console.log('Wire draw animation and disabled mode verified')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

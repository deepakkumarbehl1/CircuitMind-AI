// Exercise sequential route replay in the production Studio with real pointers.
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
   await page.locator('#filter').fill(part.variant);await page.locator('[data-profile-id="'+part.id+'"]:visible').first().click()
  }
  await page.locator('#fit').click()
  if(await page.locator('#filter').isVisible())await page.locator('.component-drawer-heading button').click()
  const points=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().loads.map((l,i)=>l.definition.pads.map(p=>{
   const g=document.querySelector('#map [data-terminal-group="'+i+'"]'),v=new DOMPoint(p.x,p.y).matrixTransform(g.getScreenCTM())
   return {x:v.x,y:v.y}
  })))
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/live-wire-preview'
  fs.mkdirSync(out,{recursive:true})
  await page.mouse.click(points[0][0].x,points[0][0].y)
  await page.mouse.move(points[1][0].x,points[1][0].y)
  const ghost=page.locator('#ghost.wire-preview-snapped')
  await ghost.waitFor()
  const previewPath=await ghost.getAttribute('d')
  const previewMotion=await ghost.evaluate(el=>getComputedStyle(el).animationName)
  assert.equal(previewMotion,'wire-preview-flow')
  await page.screenshot({path:out+'/live-preview.png'})
  await page.mouse.click(points[1][0].x,points[1][0].y)
  assert.equal(await page.locator('#map .wire-visible').first().getAttribute('d'),previewPath)
  await page.mouse.move(points[0][1].x,points[0][1].y);await page.mouse.down()
  await page.mouse.move(points[1][1].x,points[1][1].y,{steps:4})
  await ghost.waitFor();const dragPath=await ghost.getAttribute('d')
  await page.mouse.up()
  await page.waitForFunction(()=>window.CircuitMindStudio.getCircuit().wires.length===2)
  assert.equal(await page.locator('#map .wire-visible').last().getAttribute('d'),dragPath)
  const before=await page.evaluate(()=>JSON.stringify(window.CircuitMindStudio.getCircuit().wires))
  await page.getByText('Edit tools',{exact:true}).click();await page.locator('#replayWires').click()
  const states=await page.locator('#map .wire-replaying').evaluateAll(els=>{
   const animations=els.map(el=>el.getAnimations().find(a=>a.animationName==='wire-draw'))
   if(animations.some(a=>!a))return null
   animations.forEach(a=>{a.pause();a.currentTime=400})
   const read=()=>els.map(el=>({offset:parseFloat(getComputedStyle(el).strokeDashoffset),length:parseFloat(getComputedStyle(el).getPropertyValue('--draw-length'))}))
   const first=read();animations.forEach(a=>a.currentTime=1200);return {first,second:read()}
  })
  assert.ok(states);assert.equal(states.first.length,2)
  assert.ok(states.first[0].offset>0&&states.first[0].offset<states.first[0].length)
  assert.ok(Math.abs(states.first[1].offset-states.first[1].length)<.1,'second route waits')
  assert.ok(states.second[0].offset<.1&&states.second[1].offset>0&&states.second[1].offset<states.second[1].length)
  await page.getByText('Edit tools',{exact:true}).click()
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:out+'/sequential.png'})
  await page.getByText('Edit tools',{exact:true}).click()
  await page.locator('#replayWires').click()
  assert.equal(await page.locator('#map .wire-replaying').count(),0)
  assert.equal(await page.evaluate(()=>JSON.stringify(window.CircuitMindStudio.getCircuit().wires)),before)
  await page.locator('#replayWires').click()
  await page.waitForFunction(()=>!document.querySelector('#map .wire-replaying'),null,{timeout:5000})
  await page.locator('#wireMotion').uncheck();await page.locator('#replayWires').click()
  assert.equal(await page.locator('#map .wire-replaying').count(),0);assert.deepEqual(errors,[])
  fs.writeFileSync(out+'/report.json',JSON.stringify({states,previewPath,dragPath,previewMotion,previewMatchesCommitted:true,mouseWires:2,unchanged:true,automaticFinish:true,motionOffRespected:true,errors},null,2)+'\n')
  console.log('Sequential wire replay, stop, finish and motion settings passed')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

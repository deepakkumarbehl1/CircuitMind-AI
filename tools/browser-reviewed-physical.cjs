// Real pointer acceptance for every reviewed physical addition.
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const manifest=require('../competition/verification/visual-usability/adafruit-recovery/manifest.json')
 const reserve=net.createServer();await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results=[],screenshots={}
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  for(const entry of manifest.selected){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   try{
    await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
    await page.locator('#nav [data-go="Architect"]').click();await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
    const info=await page.evaluate(e=>{
     const lib=window.CircuitMindPhysicalLibrary,p=lib.profiles.find(p=>p.variant===e.identity),a=lib.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(x=>!x.locked))
     return p&&a?{id:p.id,name:p.name,pins:p.pads,anchor:{id:a.id,name:a.name,pin:a.pads[0].id}}:null
    },entry)
    assert.ok(info,'Reviewed component not searchable: '+entry.identity)
    const group=info.pins.length===2?'two-terminal':'multi-terminal'
    async function place(id,name,captureSearch=false){
     if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
     await page.locator('#filter').fill(name)
     const card=page.locator('[data-profile-id="'+id+'"]:visible').first();await card.waitFor();await card.locator('img').evaluate(img=>img.decode())
     if(captureSearch)await page.screenshot({path:'competition/verification/visual-usability/adafruit-recovery/'+group+'-search.png'})
     await card.click()
     await page.waitForFunction(id=>window.CircuitMindStudio.getCircuit().loads.some(l=>l.profile===id),id)
    }
    await place(info.anchor.id,info.anchor.name);await place(info.id,info.name,!screenshots[group]);await page.locator('#fit').click()
    if(!screenshots[group]){
     await page.waitForFunction(()=>[...document.querySelectorAll('#map image[data-artwork-image]')].every(el=>el.dataset.artworkLoaded==='true'))
     const file=group+'.png';await page.screenshot({path:'competition/verification/visual-usability/adafruit-recovery/'+file});screenshots[group]=file
    }
    const click=async(i,j)=>{
     const point=await page.locator('#map [data-node="'+i+'"][data-pad="'+j+'"]').evaluate(el=>{const p=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y}})
     await page.mouse.click(point.x,point.y)
    }
    const connected=[]
    for(let j=0;j<info.pins.length;j++){
     await click(1,j);await click(0,0)
     const wires=await page.evaluate(()=>window.CircuitMindStudio.getCircuit().wires)
     assert.ok(wires.some(pair=>pair.some(n=>n.i===1&&n.pad===info.pins[j].id)&&pair.some(n=>n.i===0&&n.pad===info.anchor.pin)),'Pointer failed for '+entry.name+' '+info.pins[j].label)
     if(j===0&&screenshots[group]===group+'.png'&&!screenshots[group+'-wired']){
      const file=group+'-wired.png';await page.screenshot({path:'competition/verification/visual-usability/adafruit-recovery/'+file});screenshots[group+'-wired']=file;screenshots[group+'-search']=group+'-search.png'
     }
     connected.push(info.pins[j].id)
     await page.keyboard.press('Control+z')
     await page.waitForFunction(()=>(window.CircuitMindStudio.getCircuit().wires||[]).length===0)
    }
    assert.deepEqual(errors,[]);results.push({identity:entry.identity,name:entry.name,connected})
   }finally{await page.close()}
  }
  const out='competition/verification/visual-usability/adafruit-recovery';fs.writeFileSync(out+'/browser.json',JSON.stringify({transport:'real loopback HTTP and mouse',screenshots,results},null,2)+'\n')
  console.log(JSON.stringify({components:results.length,terminals:results.reduce((n,r)=>n+r.connected.length,0)}))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

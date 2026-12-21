// Exhaustive production canvas geometry and connection audit. Real pointer
// journeys are covered separately by browser-resistor-wiring and IDE tests.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('')
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 const out=path.resolve(process.env.AUDIT_OUTPUT||'.review/registry-wiring');fs.mkdirSync(out,{recursive:true})
 const detail=path.join(out,'records.jsonl');fs.writeFileSync(detail,'')
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  // The visual asset audit separately checks files and browser image loading.
  // Avoid downloading thousands of images while testing terminal geometry.
  await page.route('**/assets/**',route=>route.abort())
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const inventory=await page.evaluate(()=>{
   const lib=window.CircuitMindPhysicalLibrary,all=[]
   for(let offset=0;;offset+=500){const p=lib.page('',{offset,limit:500,includeTemplates:true});all.push(...p.items);if(offset+500>=p.total)break}
   const anchor=lib.search('Resistor').find(p=>p.pads.length===2&&p.pads.every(a=>!a.locked))
   const category=p=>{
    if(p.profileKind==='footprint-template')return 'footprint templates'
    if(p.profileKind==='controller')return 'controllers'
    const n=p.name+' '+(p.category||'')
    if(/capacitor|\bcap\b/i.test(n))return 'capacitors'
    if(/resistor|potentiometer|rheostat/i.test(n))return 'resistors'
    if(/transistor|mosfet|\b[ np]pn\b/i.test(n))return 'transistors'
    if(/matrix|display|oled|lcd/i.test(n))return 'displays and matrices'
    if(/led|light emitting/i.test(n))return 'LEDs'
    if(/diode|rectifier|zener/i.test(n))return 'diodes'
    if(/sensor|ultrasonic|accelerometer|gyroscope/i.test(n))return 'sensors'
    if(p.profileKind==='complete-module')return 'other modules'
    return 'other components'
   }
   const seen=new Map()
   for(const p of all){const k=String(p.variant).toLowerCase();seen.set(k,(seen.get(k)||0)+1)}
   return {anchor:anchor.id,records:all.map(p=>({id:p.id,variant:p.variant,category:category(p),
    duplicateVariant:seen.get(String(p.variant).toLowerCase())>1})),total:all.length}
  })
  const totals={},start=Date.now()
  for(const item of inventory.records){
   const t=totals[item.category]??={records:0,passed:0,failed:0,unverified:0,terminals:0,connected:0,locked:0,duplicateVariantRecords:0}
   t.records++;if(item.duplicateVariant)t.duplicateVariantRecords++
  }
  const limit=process.env.AUDIT_LIMIT?Math.min(inventory.records.length,Number(process.env.AUDIT_LIMIT)):inventory.records.length
  for(let offset=0;offset<limit;offset+=20){
   const batch=inventory.records.slice(offset,Math.min(offset+20,limit))
   const results=await page.evaluate(({batch,anchorId})=>{
    const lib=window.CircuitMindPhysicalLibrary,c=window.CircuitMindStudio.getCircuit(),anchor=lib.get(anchorId),out=[]
    const screen=(el,p)=>new DOMPoint(p.x,p.y).matrixTransform(el.getScreenCTM())
    for(const item of batch){
     if(item.category==='footprint templates'){out.push({...item,status:'unverified',reason:'generic footprint excluded'});continue}
     let connected=0,locked=0,reason=null,failed=false
     try{
      const profile=lib.get(item.id),target=Parts.peripheral(profile),ref=Parts.peripheral(anchor)
      target.x=64;target.y=64;ref.x=profile.w+320;ref.y=64
      c.loads.splice(0,c.loads.length,target,ref);c.wires=[];c.crossings=[]
      fit()
      let svg=document.querySelector('#map>svg');const original=svg.getAttribute('viewBox')
      let group=document.querySelector('#map [data-terminal-group="0"]')
      const pins=profile.pads,anchorPin={i:1,pad:anchor.pads[0].id}
      const positions=new Map()
      for(const p of pins){const k=p.x+','+p.y;positions.set(k,(positions.get(k)||0)+1)}
      let pending=[]
      function flush(){
       if(!pending.length)return
       renderCanvas()
       const paths=[...document.querySelectorAll('#map [data-wire] .wire-visible')]
       if(paths.length!==pending.length){failed=true;reason='Rendered wire count mismatch'}
       for(const path of paths){const length=path.getTotalLength();if(!Number.isFinite(length)||length<=0){failed=true;reason='Invalid rendered wire geometry'}}
       for(const pin of pending)connectCanvasTerminals({i:0,pad:pin.id},anchorPin,true)
       pending=[]
       svg=document.querySelector('#map>svg');group=document.querySelector('#map [data-terminal-group="0"]')
      }
      for(const pin of pins){
       if(pin.locked){locked++;continue}
       if(positions.get(pin.x+','+pin.y)>1){reason=reason||'Coincident source terminals require inspector selection';continue}
       let point=screen(group,pin)
       // Zoom the actual SVG view when a fitted pin is too close to its
       // neighbour. Hit testing still uses the production screen transform.
       const nearest=Math.min(...pins.filter(p=>p!==pin).map(p=>Math.hypot(p.x-pin.x,p.y-pin.y)))
       const m=group.getScreenCTM(),scale=Math.hypot(m.a,m.b)
       if(nearest*scale<8&&Number.isFinite(nearest)){
        const base=svg.viewBox.baseVal,factor=nearest*scale/8,inv=svg.getScreenCTM().inverse(),world=point.matrixTransform(inv)
        const w=base.width*factor,h=base.height*factor
        svg.setAttribute('viewBox',[world.x-w/2,world.y-h/2,w,h].join(' '))
        point=screen(group,pin)
       }
       const hit=padAtPoint(point.x,point.y)
       svg.setAttribute('viewBox',original)
       if(!hit||hit.i!==0||hit.pad!==pin.id){failed=true;reason='Physical hit mismatch at '+pin.id;continue}
       connectCanvasTerminals(hit,anchorPin)
       const wire=c.wires.at(-1)
       if(!wire||!wire.some(n=>n.i===0&&n.pad===pin.id)||!wire.some(n=>n.i===1&&n.pad===anchorPin.pad)){
        failed=true;reason='Connection mismatch at '+pin.id;continue
       }
       connected++;pending.push(pin)
       if(pending.length===8)flush()
      }
      flush()
      const eligible=pins.length-locked
      out.push({...item,terminals:eligible,connected,locked,status:failed?'failed':!eligible||connected!==eligible?'unverified':'passed',reason})
     }catch(e){out.push({...item,connected,locked,status:'failed',reason:String(e.message).slice(0,200)})}
    }
    return out
   },{batch,anchorId:inventory.anchor})
   fs.appendFileSync(detail,results.map(r=>JSON.stringify(r)).join('\n')+'\n')
   for(const r of results){const t=totals[r.category];t[r.status]++;t.terminals+=r.terminals||0;t.connected+=r.connected||0;t.locked+=r.locked||0}
   if(offset%500===0)console.log('Audited',Math.min(offset+20,inventory.total),'/',inventory.total)
  }
  const report={scope:'Production SVG placement, screen hit testing and shared canvas connection/render logic; image requests disabled. Coincident and locked pins recorded separately. Actual mouse journeys are separate.',
   total:inventory.total,audited:Math.min(inventory.total,limit),elapsedMs:Date.now()-start,totals,errors}
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify(report));assert.deepEqual(errors,[])
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

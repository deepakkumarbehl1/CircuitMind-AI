const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer()
 await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const total=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.page('',{offset:0,limit:1}).total)
  const rows=[]
  for(let offset=0;offset<total;offset+=250){
   const batch=await page.evaluate(offset=>{
    const lib=window.CircuitMindPhysicalLibrary
    return lib.page('',{offset,limit:250}).items.map(p=>{
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
     let problem=null
     try{svg.innerHTML=HardwareArt.defs+HardwareArt.art(p)}catch(e){problem=e.message}
     const image=svg.querySelector('image[data-artwork-image]'),fallback=svg.querySelector('.asset-fallback')
     const missing=!!fallback&&!image
     const status=problem?'render-error':missing?'labelled-fallback':image?'source-image':svg.children.length?'vector':'empty'
     if(!Number.isFinite(p.w)||!Number.isFinite(p.h)||p.w<=0||p.h<=0)problem='Invalid dimensions'
     if(!svg.children.length)problem=problem||'Empty SVG'
     if(/\b(?:undefined|NaN)\b/.test(svg.textContent))problem=problem||'Invalid visible label'
     if(image&&image.getAttribute('href')!==p.asset)problem=problem||'Mismatched artwork'
     return {id:p.id,name:p.name,variant:p.variant,kind:p.profileKind,asset:p.asset||null,assetStatus:p.assetStatus||null,status,problem}
    })
   },offset)
   rows.push(...batch)
  }
  const assets=[...new Set(rows.filter(r=>r.status==='source-image').map(r=>r.asset))]
  const decoded=await page.evaluate(async assets=>{
   let cursor=0;const results={}
   async function worker(){
    while(cursor<assets.length){
     const url=assets[cursor++]
     results[url]=await new Promise(resolve=>{
      const img=new Image(),timer=setTimeout(()=>{img.src='';resolve(false)},15000)
      img.onload=()=>{clearTimeout(timer);resolve(img.naturalWidth>0&&img.naturalHeight>0)}
      img.onerror=()=>{clearTimeout(timer);resolve(false)};img.src=url
     })
    }
   }
   await Promise.all(Array.from({length:12},worker));return results
  },assets)
  const counts={}
  for(const r of rows)counts[r.status]=(counts[r.status]||0)+1
  const problems=rows.filter(r=>r.problem||(r.status==='source-image'&&!decoded[r.asset]))
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'competition/verification/visual-usability/production-followup/component-render-audit'
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(out+'/registry.jsonl',rows.map(r=>JSON.stringify(r)).join('\n')+'\n')
  const report={total,checked:rows.length,counts,uniqueSourceImages:assets.length,decodedImages:Object.values(decoded).filter(Boolean).length,problems,pageErrors:errors,scope:'Production renderer markup and browser image decoding. Source geometry and variant accuracy require separate evidence; labelled fallbacks are not physical artwork.'}
  fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({...report,problems:problems.length}))
  assert.equal(rows.length,total);assert.equal(problems.length,0);assert.deepEqual(errors,[])
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

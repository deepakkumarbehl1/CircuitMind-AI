const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const reserve=net.createServer();await new Promise(ok=>reserve.listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok))
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage()
  await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  await page.locator('#nav [data-go="Architect"]').click()
  await page.waitForFunction(()=>!!window.CircuitMindPhysicalLibrary)
  const report=await page.evaluate(async()=>{
   const lib=window.CircuitMindPhysicalLibrary,rows=[],assets=new Map()
   for(let offset=0;;offset+=500){
    const page=lib.page('',{offset,limit:500})
    for(const p of page.items){rows.push({id:p.id,variant:p.variant,kind:p.profileKind,asset:p.asset,status:p.assetStatus});if(p.asset)assets.set(p.asset,null)}
    if(offset+500>=page.total)break
   }
   const queue=[...assets.keys()];let cursor=0
   async function worker(){
    while(cursor<queue.length){
     const url=queue[cursor++]
     const result=await new Promise(resolve=>{
      const image=new Image(),timer=setTimeout(()=>{image.src='';resolve({ok:false,reason:'timeout'})},15000)
      image.onload=()=>{clearTimeout(timer);resolve({ok:image.naturalWidth>0&&image.naturalHeight>0,width:image.naturalWidth,height:image.naturalHeight})}
      image.onerror=()=>{clearTimeout(timer);resolve({ok:false,reason:'decode-or-load-error'})}
      image.src=url
     })
     assets.set(url,result)
    }
   }
   await Promise.all(Array.from({length:12},worker))
   const kinds={}
   for(const row of rows){
    const k=kinds[row.kind]??={total:0,decoded:0,noAsset:0,failed:0}
    k.total++
    if(!row.asset)k.noAsset++
    else if(assets.get(row.asset)?.ok)k.decoded++
    else k.failed++
   }
   return {total:rows.length,uniqueAssets:assets.size,kinds,failures:rows.filter(r=>r.asset&&!assets.get(r.asset)?.ok).map(r=>({...r,result:assets.get(r.asset)})),
    noAsset:rows.filter(r=>!r.asset).map(r=>({id:r.id,variant:r.variant,status:r.status}))}
  })
  const dir='competition/verification/visual-usability/production-followup'
  fs.writeFileSync(dir+'/browser-artwork-decode.json',JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({total:report.total,uniqueAssets:report.uniqueAssets,kinds:report.kinds,failures:report.failures.length,noAsset:report.noAsset.length}))
  assert.equal(report.failures.length,0,'Every declared artwork must decode')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),createServer=require('../server')
const root=path.resolve(__dirname,'..'),out=process.argv[2]||path.join(root,'.review','production-contact-sheets'),dir=path.join(out,'Contact_Sheets_PNG');fs.mkdirSync(dir,{recursive:true})
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']}),page=await browser.newPage({viewport:{width:1800,height:1200}}),handler=createServer('').listeners('request')[0]
 await page.route('http://127.0.0.1:4178/**',async route=>{const u=new URL(route.request().url()),res={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(s,h){this.status=s;Object.assign(this.headers,h)},end(body){this.body=body}};const result=await new Promise(resolve=>{res.end=b=>resolve({status:res.status,headers:res.headers,body:b});handler({url:u.pathname+u.search,method:'GET',headers:{host:u.host}},res)});await route.fulfill(result)})
 try{
  await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.locator('#nav button[data-go="Architect"]').click();await page.waitForFunction(()=>window.CircuitMindPhysicalLibrary?.stats?.searchIndexedDefinitions>0)
  const count=await page.evaluate(()=>window.CircuitMindPhysicalLibrary.rows.length),sheets=Math.ceil(count/40),sheet97=[]
  const first=Math.max(1,Number(process.argv[3])||1),last=Math.min(sheets,Number(process.argv[4])||sheets);let generatedSheets=0
  for(let i=(first-1)*40;i<count&&i/40+1<=last;i+=40){
   generatedSheets++
   const cards=await page.evaluate(offset=>window.CircuitMindPhysicalLibrary.profiles.slice(offset,offset+40).map(p=>{
    const r=Math.max(p.w,p.h)/130
    const terminals=p.pads.map(a=>'<circle cx="'+a.x+'" cy="'+a.y+'" r="'+r+'" fill="#ffdc63" stroke="#202020" stroke-width="'+r/3+'"/>').join('')
    return {name:p.name,variant:p.variant,status:p.assetStatus,pads:p.pads.length,w:p.w,h:p.h,svg:HardwareArt.defs+HardwareArt.art(p)+terminals}
   }),i)
   if(i===3840)sheet97.push(...cards)
   const markup=cards.map(p=>`<article class="${p.status==='ambiguous-source-artwork'?'fallback':''}"><svg viewBox="0 0 ${Math.max(40,p.w)} ${Math.max(40,p.h)}" width="300" height="140">${p.svg.replaceAll('href="/assets/','href="http://127.0.0.1:4178/assets/')}</svg><b>${esc(p.name)}</b><small>${esc(p.variant)}</small><small>${p.status||'unknown'} · ${p.pads} terminals</small></article>`).join('')
   await page.setContent(`<!doctype html><style>body{margin:0;padding:22px;background:#17221f;color:#f4f7f4;font:12px Arial;display:grid;grid-template-columns:repeat(5,1fr);gap:14px}article{height:245px;background:#263a33;border:1px solid #527263;border-radius:10px;padding:8px;box-sizing:border-box;overflow:hidden}article.fallback{border-color:#e0b15a}svg{display:block;width:100%;height:140px;background:#fff;border-radius:5px;margin-bottom:6px}b,small{display:block;overflow-wrap:anywhere;line-height:1.15}b{font-size:13px}small{color:#b8d0c5;margin-top:3px}.fallback small:last-child{color:#f0c674}</style>${markup}`)
   await page.screenshot({path:path.join(dir,`contact-sheet-${String(i/40+1).padStart(3,'0')}.png`),fullPage:true})
  }
  const evidence={renderer:'catalog.js + art.js HardwareArt.art with documented terminal markers',sourceDefinitions:count,sheets,generatedSheets,firstSheet:first,lastSheet:last,sheet97:sheet97.map(x=>({name:x.name,variant:x.variant,status:x.status,terminals:x.pads})),fallbacksOnSheet97:sheet97.filter(x=>x.status==='ambiguous-source-artwork').length};fs.writeFileSync(path.join(out,'PRODUCTION_RENDERER_CONTACT_SHEETS.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

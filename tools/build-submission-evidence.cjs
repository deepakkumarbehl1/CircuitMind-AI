// Render the canonical records and their supporting session notes into a printable PDF.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const output=process.argv[2]
if(!output)throw Error('Usage: node tools/build-submission-evidence.cjs OUTPUT.pdf')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function inline(s){
 return esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>label+' <span class="ref">('+url+')</span>')
}
function markdown(text){
 let html='',code=false
 for(const line of text.split(/\r?\n/)){
  if(/^\s*\x60\x60\x60/.test(line)){html+=code?'</pre>':'<pre>';code=!code;continue}
  if(code){html+=esc(line)+'\n';continue}
  const h=line.match(/^(#{1,6})\s+(.+)/)
  if(h){const n=Math.min(h[1].length+1,6);html+='<h'+n+'>'+inline(h[2])+'</h'+n+'>';continue}
  if(!line.trim())continue
  const list=line.match(/^\s*([-*]|\d+\.)\s+(.+)/)
  if(list){html+='<p class="item">'+inline(list[1]==='-'||list[1]==='*'?'• '+list[2]:list[1]+' '+list[2])+'</p>';continue}
  if(line.startsWith('|')){if(!/^\|[\s:|\-]+\|?$/.test(line))html+='<p class="table">'+inline(line)+'</p>';continue}
  html+='<p>'+inline(line)+'</p>'
 }
 return html+(code?'</pre>':'')
}
async function main(){
 const base=['CODEX_EVIDENCE_PACK.md','EVIDENCE_INDEX.md','DEVELOPMENT_TIMELINE.md','MODEL_USAGE.md',
  'HUMAN_CONTRIBUTIONS.md','KNOWN_LIMITATIONS.md','FINAL_SUBMISSION_PACKAGE.md','FINAL_VISUAL_AND_MANUFACTURER_CHECK.md']
 const files=base.map(f=>'competition/'+f)
 for(const dir of ['sessions','daily-logs','prompts']){
  for(const f of fs.readdirSync(path.join(root,'competition',dir)).sort())
   if(/\.(md|txt)$/i.test(f)&&fs.statSync(path.join(root,'competition',dir,f)).isFile())files.push('competition/'+dir+'/'+f)
 }
 const entries=files.map(f=>{const data=fs.readFileSync(path.join(root,f));return {file:f,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex'),text:data.toString('utf8')}})
 const content=entries.map(e=>'<section><div class="path">'+esc(e.file)+'</div>'+markdown(e.text)+'</section>').join('')
 const html='<!doctype html><meta charset="utf-8"><style>@page{size:A4;margin:19mm 17mm 20mm}*{box-sizing:border-box}body{font:10pt/1.42 Arial,sans-serif;color:#182d33;overflow-wrap:anywhere}h1,h2,h3,h4,h5,h6{color:#075b56;break-after:avoid;margin:15pt 0 5pt;line-height:1.2}h1{font-size:27pt}h2{font-size:19pt}h3{font-size:14pt}p{margin:4pt 0;orphans:3;widows:3}.item{padding-left:9pt}.table,pre{font:8pt/1.35 Consolas,monospace;white-space:pre-wrap}.ref{color:#43646b;font-size:8pt}.path{font:9pt Consolas,monospace;color:#41636a;border-bottom:1px solid #aacbc4;padding-bottom:5pt}section{break-before:page}.cover{min-height:220mm;display:flex;flex-direction:column;justify-content:center}.manifest{font:8pt/1.4 Consolas,monospace}</style>'+
 '<div class="cover"><div class="path">CIRCUITMIND AI · COMPETITION EVIDENCE</div><h1>Development Evidence Pack</h1><p>Canonical records, chronological milestones, session notes and verification limitations.</p><p>'+entries.length+' source documents · Generated '+esc(new Date().toISOString().slice(0,10))+'</p><p>Supporting screenshots, project exports and source code are distributed separately in the source archive. This pack does not certify physical hardware or competition eligibility.</p></div>'+
 '<section><h2>Included source records</h2>'+entries.map(e=>'<p class="manifest">'+esc(e.file)+' · '+e.bytes+' bytes · '+e.sha256+'</p>').join('')+'</section>'+content
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{const page=await browser.newPage();await page.setContent(html,{waitUntil:'load'});await page.pdf({path:output,format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font:8px Arial;color:#49636a;width:100%;text-align:center">CircuitMind AI · Evidence Pack · <span class="pageNumber"></span> / <span class="totalPages"></span></div>'})}
 finally{await browser.close()}
 console.log('Rendered '+entries.length+' records to '+output+' ('+fs.statSync(output).size+' bytes)')
}
main().catch(e=>{console.error(e);process.exitCode=1})

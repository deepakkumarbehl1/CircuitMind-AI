function createDocumentCache(limit=6,maxBytes=40*1024*1024){
 const map=new Map();let bytes=0
 const size=value=>Number.isFinite(value?.bytes)?value.bytes:0
 return {get(key){const value=map.get(key);if(value){map.delete(key);map.set(key,value)}return value},set(key,value){if(map.has(key))bytes-=size(map.get(key));map.set(key,value);bytes+=size(value);while(map.size>limit||bytes>maxBytes){const oldest=map.keys().next().value;if(oldest===undefined)break;bytes-=size(map.get(oldest));map.delete(oldest)}},has(key){return map.has(key)},clear(){map.clear();bytes=0},stats(){return {entries:map.size,bytes}}}
}
function extractRows(lines,page){
 const rows=[]
 const types={Voltage:/\b(?:voltage|VDD\w*|VCC\w*|VIN|VOH|VOL|VIH|VIL)\b/i,Current:/\b(?:current|IDD|ICC|IOH|IOL)\b/i,Pin:/\b(?:GPIO[_ ]?\d+|SDA\d*|SCL\d*|MOSI|MISO|TXD?\d*|RXD?\d*|GND|VSS|RESET|EN|CS|SCK)\b/i,Interface:/\b(?:I[²2]C|SPI|UART|USB|CAN|I2S|SDIO)\d*\b/i,Temperature:/temperature|°\s*C\b/i,Frequency:/\bfrequency\b/i}
 for(const raw of lines){
 const text=raw.replace(/\s+/g,' ').trim().slice(0,450)
 if(text.length<2)continue
 const values=[...text.matchAll(/([−+-]?\d+(?:\.\d+)?)\s*(mV|V|nA|µA|μA|uA|mA|A|°\s*C|[kMG]?Hz)\b/g)].map(m=>({value:Number(m[1].replace('−','-')),unit:m[2]}))
 const tags=Object.keys(types).filter(t=>types[t].test(text))
 for(const {unit} of values)tags.push(unit.endsWith('V')?'Voltage':unit.endsWith('A')?'Current':unit.endsWith('C')?'Temperature':'Frequency')
 if(!tags.length)continue
 const pins=[...text.matchAll(/\b(?:GPIO[_ ]?\d+|SDA\d*|SCL\d*|MOSI|MISO|TXD?\d*|RXD?\d*|GND|VSS|RESET|EN|CS|SCK)\b/gi)].map(m=>m[0])
 rows.push({page,text,tags:[...new Set(tags)],values,pins,flag:/absolute maximum|stress rating/i.test(text)?'Limit warning':values.length>1?'Check range and conditions':values.length?'Check units and context':'Context only'})
 }
 return rows
}
function pageLines(items){
 const lines=[]
 let line='',y
 for(const item of items){
 if(typeof item.str!=='string')continue
 if(line&&Math.abs(item.transform[5]-y)>2.5){lines.push(line);line=''}
 y=item.transform[5]
 line+=' '+item.str
 if(item.hasEOL){lines.push(line);line=''}
 }
 return [...new Set([...lines,line])]
}
function differences(rows){
 const seen=new Map(),issues=new Set()
 for(const r of rows){
 const label=r.text.match(/\b(VDD\w*|VCC\w*|VIN|VIH|VIL|VOH|VOL|ICC|IDD)\b/i)?.[0]?.toUpperCase()
 if(!label||!r.values.length)continue
 const values=JSON.stringify(r.values)
 if(seen.has(label)&&seen.get(label)!==values)issues.add(label)
 seen.set(label,values)
 }
 return [...issues]
}
if(typeof module!=='undefined')module.exports={createDocumentCache,extractRows,pageLines,differences}
else{
 const ui=id=>document.getElementById(id),status=ui('sheetStatus'),msg=ui('sheetMsg'),documentCache=createDocumentCache()
 let pdf,token=0,source,rows=[],selected=new Set(),render,previewId=0
 async function documentHash(data){
  try{const hash=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{let n=2166136261;for(const byte of new Uint8Array(data))n=Math.imul(n^byte,16777619);return data.byteLength+':'+(n>>>0).toString(16)}
 }
 function reset(){
 token++;previewId++;render?.cancel();pdf?.destroy();pdf=null;rows=[];selected.clear()
 ui('pageImage').width=0;ui('viewer').open=false;ui('review').hidden=true;ui('evidence').replaceChildren()
 ui('category').value='All';ui('evidenceFilter').value='';msg.textContent=status.textContent=''
 }
 function count(){
 ui('selected').textContent=selected.size+' selected'
 ui('buildSymbol').disabled=ui('saveSheet').disabled=ui('exportSheet').disabled=!selected.size
 }
 async function page(n){
 const id=++previewId
 render?.cancel()
 try{
 const p=await pdf.getPage(n)
 if(id!==previewId)return
 const canvas=ui('pageImage'),scale=Math.min(2,1300/p.view[2],1800/p.view[3]),viewport=p.getViewport({scale})
 canvas.width=viewport.width;canvas.height=viewport.height
 render=p.render({canvasContext:canvas.getContext('2d'),viewport})
 await render.promise
 if(id!==previewId)return
 ui('viewer').open=true;ui('viewer').querySelector('summary').textContent='PDF page '+n
 ui('viewer').scrollIntoView({block:'start'})
 }catch{if(id===previewId)msg.textContent='Open the original file to inspect this page.'}
 }
 function list(){
 const q=ui('evidenceFilter').value.toLowerCase(),tag=ui('category').value,box=ui('evidence')
 const hits=rows.filter(r=>(tag==='All'||r.tags.includes(tag))&&r.text.toLowerCase().includes(q))
 box.replaceChildren()
 ui('summaryText').textContent=hits.length+' matching lines · All candidates unverified'
 let i=0
 function more(){
 for(const r of hits.slice(i,i+40)){
 const line=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input'),note=document.createElement('small'),btn=document.createElement('button')
 check.type='checkbox';check.checked=selected.has(r)
 check.onchange=()=>{if(check.checked)selected.add(r);else selected.delete(r);count()}
 label.append(check,r.text)
 note.textContent=r.tags.join(' / ')+' · '+r.flag
 btn.textContent='p. '+r.page;btn.disabled=!pdf;btn.onclick=()=>page(r.page)
 line.append(btn,label,note);box.append(line)
 }
 i+=40
 if(i<hits.length){const b=document.createElement('button');b.textContent='More evidence';b.onclick=()=>{b.remove();more()};box.append(b)}
 }
 more();count()
 }
 function show(){
 ui('modelName').value=source.name;ui('review').hidden=false
 const warnings=differences(rows)
 if(warnings.length)status.textContent+=' Different values for '+warnings.slice(0,8).join(', ')+'. Check conditions before selecting.'
 list()
 }
 window.showEvidence=p=>{
 reset();source=p;rows=p.rows;selected=new Set(rows);ui('sheets').open=true
 status.textContent='Saved evidence · '+p.file+' · Reopen the original PDF to render pages.'
 show();ui('sheets').scrollIntoView()
 }
 window.readSheet=async item=>{
 reset();const id=token
 ui('sheets').open=true;ui('sheets').scrollIntoView()
 status.textContent='Opening PDF…'
 try{
 if(location.protocol==='file:')throw Error('Run node server.js and open '+(location.origin&&location.origin!=='null'?location.origin:'the local CircuitMind address')+' for PDF processing.')
 if(item.size>25*1024*1024)throw Error('Please use a PDF under 25 MB.')
 const lib=await import('./pdf.min.mjs')
 lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const local=item instanceof File
 if(local&&(!/\.pdf$/i.test(item.name)||(item.type&&item.type!=='application/pdf')))throw Error('Please use a PDF file.')
 const file=local?item:await fetch(item.url?'/document':'/datasheet',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item.url?{url:item.url,variant:item.name}:{part:item.name}),signal:AbortSignal.timeout(60000)})
 if(!local&&!file.ok)throw Error('Could not retrieve this PDF. Try choosing a local copy under 25 MB.')
 const data=await file.arrayBuffer(),hash=file.headers?.get('x-document-sha256')||await documentHash(data)
 if(data.byteLength>25*1024*1024||new TextDecoder().decode(data.slice(0,5))!=='%PDF-')throw Error('Please use a valid PDF under 25 MB.')
 if(id!==token)return
 const cached=documentCache.get(hash)
 if(cached){source={...cached.source,name:item.name.replace(/\.pdf$/i,'').slice(0,150),file:item.name,url:local?'':item.url,hash};rows=cached.rows.map(row=>({...row,values:row.values?.map(value=>({...value}))||[],tags:[...(row.tags||[])],pins:[...(row.pins||[])]}));status.textContent=source.file+' · reused cached extraction for '+cached.source.pages+' pages. Select evidence to save.';show();if(window.__circuitmindSelectedLoad?.electricalEvidence?.documentHash===hash)return;window.dispatchEvent(new CustomEvent('datasheet-extracted',{detail:{source,rows:[...rows],cached:true}}));return}
 const doc=await lib.getDocument({data,isEvalSupported:false,stopAtErrors:false}).promise
 if(id!==token){doc.destroy();return}
 pdf=doc
 source={name:item.name.replace(/\.pdf$/i,'').slice(0,150),file:item.name,url:local?'':item.url,revision:local?'':file.headers?.get('x-document-revision')||'',hash,pages:doc.numPages}
 const end=Math.min(doc.numPages,400),deadline=Date.now()+120000
 for(let n=1;n<=end;n++){
 if(id!==token)return
 if(Date.now()>deadline)throw Error('PDF processing timed out. Try a shorter manufacturer datasheet.')
 status.textContent='Reading page '+n+' of '+end
 const p=await doc.getPage(n),content=await p.getTextContent()
 if(id!==token)return
 rows.push(...extractRows(pageLines(content.items),n));p.cleanup()
 }
 status.textContent=source.file+' · '+end+' of '+doc.numPages+' pages scanned. '+(rows.length?'Select evidence to save.':'No matching text. Scanned images need OCR.')
 documentCache.set(hash,{source:{...source},rows:rows.map(row=>({...row,values:row.values?.map(value=>({...value}))||[],tags:[...(row.tags||[])],pins:[...(row.pins||[])]})),bytes:data.byteLength})
 show()
 window.dispatchEvent(new CustomEvent('datasheet-extracted',{detail:{source,rows:[...rows],cached:false}}))
 }catch(e){if(id===token)status.textContent=e.message.startsWith('Run node')||e.message.startsWith('Please use')||e.message.startsWith('Could not retrieve')||e.message.startsWith('PDF processing timed out')?e.message:'PDF could not be read. Check that the file is valid and unlocked.'}
 }
 ui('closeSheet').onclick=()=>{reset();ui('pdfFile').value=''}
 ui('pdfFile').onchange=e=>{const f=e.target.files[0];if(f)readSheet(f);e.target.value=''}
 ui('category').onchange=ui('evidenceFilter').oninput=list
 function profile(){return {...source,name:ui('modelName').value.trim(),status:'unverified',rows:[...selected],possibleDifferences:differences([...selected])}}
 let draft
 function previewSymbol(){
 const board=ui('symbolRole').value==='board'
 ui('addSymbol').textContent=board?'Create circuit':'Add to canvas'
 const box=ui('symbolPreview')
 box.replaceChildren()
 try{
 const names=symbolPins(ui('signalNames').value,board)
 for(const n of names){
 const label=document.createElement('span')
 const name=board?'GPIO'+n:n
 const row=draft.rows.find(r=>suggestedPins([r]).includes(name))
 label.textContent=name+(row?' · p. '+row.page:' · manual')
 box.append(label)
 }
 ui('symbolError').textContent=''
 }catch(e){ui('symbolError').textContent=e.message}
 }
 function suggest(){
 const board=ui('symbolRole').value==='board'
 const names=suggestedPins(draft.rows).filter(n=>!board||/^GPIO\d+$/.test(n))
 ui('detected').textContent=names.length?names.length+' candidate labels from selected lines. '+(names.length>512?'Showing the first 512.':''):'No matching signal labels found. Enter them manually after review.'
 ui('signalNames').value=names.slice(0,512).join(', ')
 previewSymbol()
 }
 ui('symbolRole').onchange=suggest
 ui('signalNames').oninput=previewSymbol
 ui('buildSymbol').onclick=()=>{
 draft=profile()
 ui('symbolName').value=draft.name.slice(0,100)
 ui('symbolRole').value=suggestedPins(draft.rows).some(n=>/^GPIO\d+$/.test(n))?'board':'part'
 suggest();ui('symbolEditor').showModal()
 }
 ui('cancelSymbol').onclick=()=>ui('symbolEditor').close()
 ui('symbolForm').onsubmit=e=>{
 e.preventDefault()
 try{
 const board=ui('symbolRole').value==='board'
 const name=ui('symbolName').value.trim()
 if(!name)throw Error('Enter the exact part name.')
 const names=symbolPins(ui('signalNames').value,board)
 addReviewedSymbol({...draft,name},names,board)
 ui('symbolEditor').close()
 ui('sheets').open=false
 ui('map').scrollIntoView({block:'center'})
 }catch(err){ui('symbolError').textContent=err.message}
 }
 ui('saveSheet').onclick=async()=>{
 if(!profile().name){msg.textContent='Enter a part name first.';return}
 try{if(await saveEvidence(profile()))msg.textContent='Evidence saved locally under My parts.'}catch{msg.textContent='Browser storage unavailable. Export JSON instead.'}
 }
 ui('exportSheet').onclick=()=>{
 const a=document.createElement('a')
 a.download='component-evidence.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(profile(),null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}


const cleanPart=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function matchesPart(name,query){
 const s=cleanPart(name)
 return !query.trim()||s.includes(cleanPart(query))||query.trim().split(/\s+/).every(word=>s.includes(cleanPart(word)))
}
function validLink(url){
 try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}
function indexParts(data){
 return Object.entries(data).flatMap(([host,slugs])=>slugs.map(slug=>{
 const name=slug.replace(/\/$/,'').replaceAll('-',' ')
 return {name,host,key:cleanPart(name),url:'https://'+host+(host==='evelta.com'?'/':'/products/')+slug}
 }))
}
function findParts(index,q,host){
 const key=cleanPart(q),words=q.trim().split(/\s+/).map(cleanPart).filter(Boolean)
 if(q.trim()&&!key)return []
 const hits=index.filter(r=>(!host||host===r.host)&&(r.key.includes(key)||words.every(w=>w.length<=2?r.name.split(' ').includes(w):r.key.includes(w))))
 const score=r=>r.key===key?0:r.key.startsWith(key)?1:r.key.includes(key)?2:3
 return key?hits.sort((a,b)=>score(a)-score(b)||a.key.length-b.key.length):hits
}
if(typeof module!=='undefined')module.exports={findParts,indexParts,matchesPart,validLink}
else{
 let index=[]
 let supplierIndexReady=false
 let supplierIndexLoad=null
 const ensureSupplierIndex=()=>{
  if(supplierIndexReady)return Promise.resolve(index)
  if(supplierIndexLoad)return supplierIndexLoad
  const load=typeof window.loadCircuitMindScript==='function'
   ?Promise.allSettled(['suppliers.js','evelta.js'].map(name=>window.loadCircuitMindScript(name)))
   :Promise.resolve([])
  supplierIndexLoad=load.then(()=>{
   index=indexParts({...typeof suppliers==='undefined'?{}:suppliers,'evelta.com':typeof evelta==='undefined'?[]:evelta})
   supplierIndexReady=true
   return index
  })
  return supplierIndexLoad
 }
 const el=id=>document.getElementById(id)
 let saved=[]
 try{saved=JSON.parse(localStorage.cmParts||'[]')}catch{}
 const link=(name,url)=>{
 const a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 const action=(name,fn)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b
 }
 const form=el('partForm')
 function openPart(name,url='',role=0,editing=-1){
 form.hidden=false;form.dataset.index=editing
 el('partName').value=name.slice(0,150);el('partUrl').value=url;el('partRole').selectedIndex=role
 el('partName').focus()
 }
 el('custom').onclick=()=>openPart(el('filter').value)
 el('cancelPart').onclick=()=>{form.hidden=true;el('notice').textContent=''}
 form.onsubmit=e=>{
 e.preventDefault()
 const name=el('partName').value.trim(),url=el('partUrl').value.trim(),role=el('partRole').selectedIndex
 const message=el('notice')
 if(!name||url&&!validLink(url)){message.textContent='Enter a name and, if supplied, an HTTPS link without credentials.';return}
 const i=Number(form.dataset.index)
 const next=saved.slice()
 if(next.some((p,j)=>j!==i&&p.name.toLowerCase()===name.toLowerCase())){message.textContent='Already saved. Edit your record or specify a different variant.';return}
 const unknown=window.CircuitMindComponentIntelligence?.createUnknownComponent?.({variant:name,componentKind:'unknown'})||null
 next[i<0?next.length:i]={...next[i],name,url,role,status:'unverified',componentIntelligence:unknown}
 try{localStorage.cmParts=JSON.stringify(next)}catch{message.textContent='Browser storage unavailable. Record not saved.';return}
 saved=next;form.hidden=true;el('vendor').value='saved';el('filter').value=name.slice(0,120);library()
 message.textContent='Saved locally · Unverified'
 }
 window.saveEvidence=async profile=>{
 const i=saved.findIndex(p=>p.name.toLowerCase()===profile.name.toLowerCase())
 if(i>=0&&!(await window.CircuitMindConfirm?.('Attach the selected evidence to this existing part and replace any earlier evidence?',{acceptLabel:'Replace evidence'})))return false
 const next=saved.slice()
 next[i<0?next.length:i]={role:0,url:profile.url,...next[i],name:profile.name,profile}
 try{localStorage.cmParts=JSON.stringify(next)}catch{const notice=el('notice');if(notice)notice.textContent='Browser storage unavailable. Evidence was not saved.';return false}
 saved=next
 el('vendor').value='saved';el('filter').value=profile.name.slice(0,120);library()
 return true
 }
 el('vendor').onchange=()=>library()
 let pending,autoDiscoveryKey=''
 const live=el('liveResults'),status=el('lookupStatus'),lookup=el('lookup')
 lookup.onclick=async()=>{
 const query=el('filter').value.trim()
 if(!window.CircuitMindRuntime?.canUseServer?.()){
 status.textContent='Open CircuitMind through its web server for live discovery. Offline search remains available.'
 return
 }
 const job=pending=new AbortController()
 lookup.disabled=true;live.replaceChildren()
 status.textContent='Looking for manufacturer documents, products and community references…'
 try{
 const response=await fetch('/discover',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query}),signal:job.signal})
 const data=await response.json()
 if(job!==pending)return
 if(data.error){status.textContent=data.error;return}
 const summary=data.results.length?data.results.length+(data.results.length===1?' candidate':' candidates')+' · Verify the part and revision.':data.checked.length?'No candidates found in responding sources.':'No sources responded.'
 status.textContent=[summary,data.checked.length?'Checked '+data.checked.join(', '):'',data.failed.length?'Unavailable: '+data.failed.join(', '):'',(data.cached?'Cached · ':'')+new Date(data.time).toLocaleTimeString()].filter(Boolean).join('  ')
 for(const item of data.results){
 if(!validLink(item.url))continue
 const line=document.createElement('section'),title=document.createElement('div'),small=document.createElement('small')
 title.textContent=item.name;small.textContent=item.kind;title.append(small)
 const controls=[title,link('Review ↗',item.url),action('Save reference',()=>openPart(item.name,item.url))]
 if(item.component){
  try{
   const result=window.CircuitMindPhysicalLibrary?.register?.(item.component)
   if(!result)throw Error('Physical registry unavailable')
   const profile=result.profile
   controls.push(action(result.added?'Register and place':'Place exact variant',()=>{
    if(typeof window.chooseHardware!=='function'){status.textContent='Studio placement is unavailable until the canvas is ready.';return}
    window.chooseHardware(profile);status.textContent=profile.name+' · exact variant placed in Studio'
   }))
   small.textContent+=' · '+(result.added?'registered locally':'already registered')
  }catch(error){small.textContent+=' · '+error.message}
 }
 line.append(...controls)
 if(item.kind.includes('Manufacturer PDF'))line.append(action('Analyze PDF',()=>readSheet(item)))
 live.append(line)
 }
 if(!data.results.length)live.append(action('Create unverified record',()=>openPart(query)))
 }catch{if(job===pending)status.textContent='Online discovery unavailable. Retry or use the supplier links below.'}
 finally{if(job===pending)lookup.disabled=false}
 }
 el('size').textContent='supplier links load on demand'
 window.discover=()=>{
 const q=el('filter').value.trim(),v=el('vendor').value,out=el('matches'),links=el('links')
  pending?.abort();pending=null;live.replaceChildren();status.textContent=''
 el('online').hidden=!q;lookup.disabled=q.length<2
 el('notice').textContent='';out.replaceChildren();links.replaceChildren()
 if(q&&!v&&!supplierIndexReady){
  out.textContent='Loading the offline supplier index…'
  ensureSupplierIndex().then(()=>{if(el('filter').value.trim()===q&&el('vendor').value===v)window.discover()})
  return
 }
 const row=(title,info,...controls)=>{
 const line=document.createElement('section'),label=document.createElement('div'),small=document.createElement('small')
 label.textContent=title;small.textContent=info;label.append(small);line.append(label,...controls);out.append(line)
 }
  if(!v||v==='saved')saved.forEach((p,i)=>{
 if(!matchesPart(p.name,q))return
 const buttons=[action('Edit',()=>openPart(p.name,p.url,p.role,i))]
 if(p.profile)buttons.push(action('Evidence ('+p.profile.rows.length+')',()=>showEvidence(p.profile)))
 if(validLink(p.url))buttons.push(link('Source ↗',p.url))
 if(p.role>=2)buttons.push(action('Add signal',()=>addCustom(p)))
 row(p.name,'Unverified · '+el('partRole').options[p.role].text,...buttons)
 })
 if(!v&&cleanPart(q).includes('esp32p4'))row('ESP32-P4-Function-EV-Board v1.5.2','Espressif · Board reference only. Check your exact variant.',link('J1 pinout ↗','https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html'))
 if(v==='built'||v==='saved'||(!q&&!v)){
 if(!el('parts').children.length&&!out.children.length)out.textContent='No matching records in this filter.'
 return
 }
  const hits=findParts(index,q,v)
  const localCount=window.CircuitMindPhysicalLibrary?.count?.(q)||0
  if(q.length>=2&&!v&&localCount===0){
   const key=q.toLowerCase()
   if(autoDiscoveryKey!==key){autoDiscoveryKey=key;status.textContent='No local physical match. Starting source discovery…';setTimeout(()=>lookup.click(),0)}
  }else if(localCount>0)autoDiscoveryKey=''
 if(hits.length||!localCount){
  const label=document.createElement('p')
  label.textContent=hits.length?hits.length+' supplier references · Pinouts and stock unverified.':'No offline supplier references found.'
  out.append(label)
 }
 let pos=0
 function more(){
 for(const item of hits.slice(pos,pos+8))row(item.name,item.host,link('View ↗',item.url),action('Save',()=>openPart(item.name,item.url)))
 pos+=8
 if(pos<hits.length){const b=action('Show more',()=>{b.remove();more()});out.append(b)}
 }
 more()
 if(q){
 const term=encodeURIComponent(q)
 const heading=document.createElement('strong');heading.textContent='Search online'
 links.append(heading,link('Datasheets ↗','https://www.google.com/search?q='+term+'+manufacturer+datasheet'),link('Robu ↗','https://robu.in/?s='+term+'&post_type=product'),link('RoboCraze ↗','https://robocraze.com/search?q='+term),link('Quartz ↗','https://quartzcomponents.com/search?q='+term),link('Evelta ↗','https://evelta.com/search.php?search_query='+term))
 }
 }
}

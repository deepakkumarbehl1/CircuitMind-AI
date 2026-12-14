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
 const name=slug.replaceAll('-',' ')
 return {name,host,key:cleanPart(name),url:'https://'+host+'/products/'+slug}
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
 const index=indexParts(typeof suppliers==='undefined'?{}:suppliers)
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
 next[i<0?next.length:i]={name,url,role}
 try{localStorage.cmParts=JSON.stringify(next)}catch{message.textContent='Browser storage unavailable. Record not saved.';return}
 saved=next;form.hidden=true;el('vendor').value='saved';el('filter').value=name.slice(0,120);library()
 message.textContent='Saved locally · Unverified'
 }
 el('vendor').onchange=()=>library()
 el('size').textContent=index.length.toLocaleString('en-US')+' supplier links'
 window.discover=()=>{
 const q=el('filter').value.trim(),v=el('vendor').value,out=el('matches'),links=el('links')
 el('notice').textContent='';out.replaceChildren();links.replaceChildren()
 const row=(title,info,...controls)=>{
 const line=document.createElement('section'),label=document.createElement('div'),small=document.createElement('small')
 label.textContent=title;small.textContent=info;label.append(small);line.append(label,...controls);out.append(line)
 }
 if(!v||v==='saved')saved.forEach((p,i)=>{
 if(!matchesPart(p.name,q))return
 const buttons=[action('Edit',()=>openPart(p.name,p.url,p.role,i))]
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
 const label=document.createElement('p')
 label.textContent=hits.length?hits.length+' supplier links · Names inferred from URLs. Pinouts and stock unverified.':'No supplier matches. Try a shorter model number or save a missing part.'
 out.append(label)
 let pos=0
 function more(){
 for(const item of hits.slice(pos,pos+8))row(item.name,item.host,link('View ↗',item.url),action('Save',()=>openPart(item.name,item.url)))
 pos+=8
 if(pos<hits.length){const b=action('Show more',()=>{b.remove();more()});out.append(b)}
 }
 more()
 if(q){
 const term=encodeURIComponent(q)
 links.append('Search online',link('Datasheets ↗','https://www.google.com/search?q='+term+'+manufacturer+datasheet'),link('Robu ↗','https://robu.in/?s='+term+'&post_type=product'),link('RoboCraze ↗','https://robocraze.com/search?q='+term),link('Quartz ↗','https://quartzcomponents.com/search?q='+term))
 }
 }
}

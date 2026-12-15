const compact=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const fs=typeof require==='function'?require('fs'):null
const path=typeof require==='function'?require('path'):null
function documents(q){
 const id=compact(q)
 const esp=id.match(/^(esp32(?:[schp]\d{1,2})?|esp8266)(?:$|devkit|functionevboard|wroom|wrover)/)
 if(esp){
 const family=esp[1].replace(/^esp32([a-z])/,'esp32-$1')
 return [['Espressif',family,'https://documentation.espressif.com/'+family+'_datasheet_en.pdf']]
 }
 if(/^(tps|bq|ina|lm|tlv|sn|msp|drv|ads|opa|tca|txs|txb|tmux|am|cc)\d/.test(id))
 return [['Texas Instruments',id,'https://www.ti.com/lit/ds/symlink/'+id+'.pdf']]
 if(/^(ad|ltc|lt|max|ds)\w*\d/.test(id))
 return [['Analog Devices',id,'https://www.analog.com/media/en/technical-documentation/data-sheets/'+id+'.pdf']]
 if(/^rp(2040|2350)$/.test(id))
 return [['Raspberry Pi',id,'https://datasheets.raspberrypi.com/'+id+'/'+id+'-datasheet.pdf']]
 if(id==='bme280')
 return [['Bosch Sensortec',id,'https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf']]
 if(/^stm(8|32)/.test(id))
 return [['STMicroelectronics',id,'https://www.st.com/resource/en/datasheet/'+id+'.pdf']]
 return []
}
function makeLookup(request,options={}){
 const cache=new Map(),cachePath=typeof options.cachePath==='string'?options.cachePath:null
 const local=Array.isArray(options.local)?options.local.filter(Boolean):[]
 const now=()=>Date.now()
 const readCache=()=>{
  if(!cachePath||!fs)return
  try{
   const stored=JSON.parse(fs.readFileSync(cachePath,'utf8'))
   if(stored&&Array.isArray(stored.entries))for(const entry of stored.entries.slice(-80)){
    if(entry?.key&&entry?.until>now()&&entry.data)cache.set(entry.key,entry)
   }
  }catch{}
 }
 const writeCache=()=>{
  if(!cachePath||!fs||!path)return
  try{
   fs.mkdirSync(path.dirname(cachePath),{recursive:true})
   const tmp=cachePath+'.tmp'
   fs.writeFileSync(tmp,JSON.stringify({version:1,entries:[...cache.values()].slice(-80)}))
   fs.renameSync(tmp,cachePath)
  }catch{}
 }
 readCache()
 let catalog,expires=0
 const get=url=>request(url,{redirect:'error',signal:AbortSignal.timeout(13000),headers:{'User-Agent':'CircuitMind-Discovery/1.0'}})
 async function json(url){
 const r=await get(url)
 if(!r.ok)throw Error('unavailable')
 return r.json()
 }
 async function checkPDF([vendor,id,url]){
 const r=await get(url)
 try{
 if(r.status===404)return []
 if(!r.ok)throw Error('unavailable')
 if(!r.headers.get('content-type')?.includes('application/pdf'))return []
 const reader=r.body.getReader()
 let prefix=''
 try{
 while(prefix.length<5){
 const {value,done}=await reader.read()
 if(done)break
 prefix+=Buffer.from(value.slice(0,5)).toString('ascii')
 }
 }finally{reader.releaseLock()}
 if(!prefix.startsWith('%PDF-'))return []
 return [{name:id.toUpperCase(),url,kind:vendor+' · Manufacturer PDF · Confirm exact variant'}]
 }finally{await r.body?.cancel().catch(()=>{})}
 }
 async function parts(q){
 if(!catalog||expires<Date.now()){
 expires=Date.now()+3600000
 catalog=json('https://www.adafruit.com/api/products').then(rows=>rows.filter(p=>/^\d+$/.test(p.product_id)&&typeof p.product_name==='string').map(p=>({
 name:p.product_name.slice(0,150),url:'https://www.adafruit.com/product/'+p.product_id,
 key:compact(p.product_name+' '+(p.product_mpn||'')),kind:'Adafruit · Product listing'
 }))).catch(e=>{catalog=null;throw e})
 }
 const id=compact(q)
 return (await catalog).filter(p=>p.key.includes(id)).slice(0,6).map(({name,url,kind})=>({name,url,kind}))
 }
 async function projects(q){
 const term=q.replace(/^esp32[ _]?([pcsh]\d+)$/i,'ESP32-$1')
 const data=await json('https://api.github.com/search/repositories?per_page=8&q='+encodeURIComponent(term+' in:name'))
 return data.items.filter(p=>/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(p.full_name)&&compact(p.full_name.split('/')[1]).includes(compact(q))).slice(0,4).map(p=>({
 name:p.full_name,url:'https://github.com/'+p.full_name,kind:'GitHub · Community reference'
 }))
 }
 return async query=>{
 if(typeof query!=='string'||!/^[-a-z0-9 .+_/]{2,80}$/i.test(query.trim())||compact(query).length<2)throw Error('invalid')
 const q=query.trim(),key=q.toLowerCase()
 const prior=cache.get(key)
 if(prior&&prior.until>Date.now())return {...prior.data,cached:true}
 const localHits=local.filter(item=>typeof item.name==='string'&&compact(item.name+' '+(item.variant||'')+' '+(item.aliases||[]).join(' ')).includes(compact(q))).slice(0,8).map(item=>({...item,url:item.source,kind:'Local registry · validated fixture',component:item}))
 const jobs=localHits.length?[['Local component registry',async()=>localHits]]:[...documents(q).map(doc=>[doc[0],()=>checkPDF(doc)]),['Adafruit',()=>parts(q)],['GitHub',()=>projects(q)]]
 const results=await Promise.allSettled(jobs.map(j=>j[1]()))
 const data={results:[],failed:[],checked:[],time:new Date().toISOString()}
 results.forEach((r,i)=>{
 if(r.status==='fulfilled'){data.results.push(...r.value);data.checked.push(jobs[i][0])}
 else data.failed.push(jobs[i][0])
 })
 if(cache.size>=80)cache.delete(cache.keys().next().value)
 const entry={key,until:Date.now()+600000,data}
 cache.set(key,entry);writeCache()
 return data
 }
}
module.exports={documents,makeLookup}

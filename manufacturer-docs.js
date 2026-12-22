const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path')
const dns=require('node:dns').promises,https=require('node:https'),net=require('node:net'),{Readable}=require('node:stream')
const MAX=25*1024*1024
const cache=new Map(),hashCache=new Map()
const blocked=new net.BlockList()
for(const [address,prefix,type] of [
 ['0.0.0.0',8,'ipv4'],['10.0.0.0',8,'ipv4'],['100.64.0.0',10,'ipv4'],
 ['127.0.0.0',8,'ipv4'],['169.254.0.0',16,'ipv4'],['172.16.0.0',12,'ipv4'],
 ['192.0.0.0',24,'ipv4'],['192.0.2.0',24,'ipv4'],['192.168.0.0',16,'ipv4'],
 ['198.18.0.0',15,'ipv4'],['198.51.100.0',24,'ipv4'],['203.0.113.0',24,'ipv4'],
 ['224.0.0.0',4,'ipv4'],['240.0.0.0',4,'ipv4'],
 ['2001::',23,'ipv6'],['2001:db8::',32,'ipv6'],['2002::',16,'ipv6']
])blocked.addSubnet(address,prefix,type)
const globalV6=new net.BlockList()
globalV6.addSubnet('2000::',3,'ipv6')
function isPublicAddress(address){
 const family=net.isIP(address)
 if(!family)return false
 const type=family===4?'ipv4':'ipv6'
 return !blocked.check(address,type)&&(family===4||globalV6.check(address,type))
}
async function resolvePublicAddresses(host,lookup=dns.lookup,signal){
 const name=host.replace(/^\[|\]$/g,'')
 let timer
 const timeout=signal?new Promise((_,reject)=>{
  if(signal.aborted)return reject(Error('Documentation lookup timed out.'))
  const abort=()=>reject(Error('Documentation lookup timed out.'))
  signal.addEventListener('abort',abort,{once:true})
  timer=()=>signal.removeEventListener('abort',abort)
 }):null
 let addresses
 try{
  const result=net.isIP(name)?Promise.resolve([{address:name,family:net.isIP(name)}]):lookup(name,{all:true,verbatim:true})
  addresses=await (timeout?Promise.race([result,timeout]):result)
 }finally{if(timer)timer()}
 if(!addresses.length||addresses.some(a=>!isPublicAddress(a.address)))throw Error('Documentation host resolves to a non-public address.')
 return addresses
}
async function publicFetch(url,options={}){
 const target=validateUrl(url),addresses=await resolvePublicAddresses(target.hostname,dns.lookup,options.signal)
 // Pin the checked DNS result to the actual connection, including retries.
 return new Promise((resolve,reject)=>{
  const req=https.request(target,{method:'GET',headers:options.headers,signal:options.signal,
   lookup:(_host,opts,callback)=>{
    const candidates=opts.family?addresses.filter(a=>a.family===opts.family):addresses
    if(!candidates.length)return callback(Error('No permitted address for requested family.'))
    if(opts.all)return callback(null,candidates)
    callback(null,candidates[0].address,candidates[0].family)
   }},res=>{
    const headers=new Headers()
    for(const [key,value] of Object.entries(res.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(', '):value)
    resolve({status:res.statusCode,ok:res.statusCode>=200&&res.statusCode<300,headers,
     body:{getReader:()=>Readable.toWeb(res).getReader()}})
   })
  req.on('error',reject);req.end()
 })
}
function remember(key,result){
 cache.delete(key);cache.set(key,result)
 while(cache.size>8)cache.delete(cache.keys().next().value)
}
function trimDisk(dir,limit=128){try{const entries=fs.readdirSync(dir).filter(x=>x.endsWith('.json')).map(name=>({name,time:fs.statSync(path.join(dir,name)).mtimeMs})).sort((a,b)=>b.time-a.time);for(const old of entries.slice(limit)){const stem=old.name.slice(0,-5);try{fs.unlinkSync(path.join(dir,old.name));fs.unlinkSync(path.join(dir,stem+'.pdf'))}catch{}}}catch{}}
function privateHost(host){
 const h=host.toLowerCase().replace(/[\[\]]/g,'')
 if(h==='localhost'||h.endsWith('.localhost')||h.endsWith('.local')||h==='::1')return true
 const v=h.split('.').map(Number)
 return v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&(v[0]===10||v[0]===127||v[0]===0||(v[0]===192&&v[1]===168)||(v[0]===172&&v[1]>=16&&v[1]<=31))
}
function validateUrl(value){
 let u
 try{u=new URL(value)}catch{throw Error('Invalid documentation URL.')}
 if(u.protocol!=='https:'||u.username||u.password||(u.port&&u.port!=='443')||privateHost(u.hostname)||
    (net.isIP(u.hostname.replace(/^\[|\]$/g,''))&&!isPublicAddress(u.hostname.replace(/^\[|\]$/g,''))))throw Error('Documentation URL is not a permitted public HTTPS source.')
 return u
}
function documentIdentityMatches(url,variant){
 const wanted=String(variant||'').toLowerCase().replace(/[^a-z0-9]/g,'')
 if(!wanted)return false
 return String(url).toLowerCase().replace(/[^a-z0-9]/g,'').includes(wanted)
}
async function retrieve(url,{fetchImpl=publicFetch,timeoutMs=15000,maxBytes=MAX,cacheDir}={}){
 const u=validateUrl(url),key=u.href
 if(cache.has(key)){const hit=cache.get(key);if(hit.bytes.length>maxBytes)throw Error('Documentation exceeds the file-size limit.');remember(key,hit);return {...hit,cached:true}}
 const dir=cacheDir||process.env.CIRCUITMIND_DOC_CACHE||path.join('.build','datasheets')
 const diskKey=crypto.createHash('sha256').update(key).digest('hex'),pdfPath=path.join(dir,diskKey+'.pdf'),metaPath=path.join(dir,diskKey+'.json')
 try{const meta=JSON.parse(fs.readFileSync(metaPath,'utf8'));const bytes=fs.readFileSync(pdfPath);const diskHash=crypto.createHash('sha256').update(bytes).digest('hex');if(meta.url===key&&meta.hash===diskHash&&bytes.length<=maxBytes&&bytes.subarray(0,5).toString('ascii')==='%PDF-'){const hit={bytes,hash:meta.hash,url:key,contentType:meta.contentType||'application/pdf',revision:meta.revision||null};remember(key,hit);return {...hit,cached:true}}}catch{}
 let res,lastError
 for(let attempt=0;attempt<2;attempt++){
  try{const signal=AbortSignal.timeout(timeoutMs);res=await fetchImpl(key,{redirect:'manual',signal,headers:{'User-Agent':'CircuitMind-Documentation/1.0','Accept':'application/pdf'}});break}catch(e){lastError=e;if(attempt===1)throw e}
 }
 if(!res)throw lastError||Error('Documentation source unavailable.')
 if(res.status>=300&&res.status<400)throw Error('Redirected documentation URLs are rejected for safety.')
 if(!res.ok)throw Error('Documentation source unavailable.')
 const type=(res.headers.get('content-type')||'').toLowerCase()
 const declared=Number(res.headers.get('content-length')||0)
 if(declared>maxBytes)throw Error('Documentation exceeds the file-size limit.')
 if(type&&!type.includes('application/pdf'))throw Error('Documentation source did not return a PDF.')
 const reader=res.body?.getReader?.()
 const chunks=[];let total=0
 if(reader){for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw Error('Documentation exceeds the file-size limit.')}chunks.push(Buffer.from(value))}}
 else chunks.push(Buffer.from(await res.arrayBuffer()))
 const bytes=Buffer.concat(chunks)
 if(bytes.length<5||bytes.subarray(0,5).toString('ascii')!=='%PDF-')throw Error('Documentation is not a valid PDF.')
 const hash=crypto.createHash('sha256').update(bytes).digest('hex'),duplicate=hashCache.get(hash)
 const result={bytes,hash,url:key,contentType:type||'application/pdf',revision:res.headers.get('etag')||res.headers.get('last-modified')||null,duplicateOf:duplicate&&duplicate!==key?duplicate:null}
 hashCache.set(hash,key)
 while(hashCache.size>128)hashCache.delete(hashCache.keys().next().value)
 try{fs.mkdirSync(dir,{recursive:true});const tmp=pdfPath+'.tmp-'+process.pid;fs.writeFileSync(tmp,bytes,{flag:'wx'});fs.renameSync(tmp,pdfPath);fs.writeFileSync(metaPath,JSON.stringify({url:key,hash:result.hash,contentType:result.contentType,revision:result.revision}),{encoding:'utf8'});trimDisk(dir)}catch{}
 remember(key,result)
 return {...result,cached:false}
}
function clearCache(){cache.clear();hashCache.clear()}
module.exports={MAX,privateHost,validateUrl,documentIdentityMatches,retrieve,clearCache,isPublicAddress,resolvePublicAddresses}


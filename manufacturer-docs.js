const crypto=require('node:crypto')
const MAX=25*1024*1024
const cache=new Map()
function privateHost(host){
 const h=host.toLowerCase().replace(/[\[\]]/g,'')
 if(h==='localhost'||h.endsWith('.localhost')||h.endsWith('.local')||h==='::1')return true
 const v=h.split('.').map(Number)
 return v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&(v[0]===10||v[0]===127||v[0]===0||(v[0]===192&&v[1]===168)||(v[0]===172&&v[1]>=16&&v[1]<=31))
}
function validateUrl(value){
 let u
 try{u=new URL(value)}catch{throw Error('Invalid documentation URL.')}
 if(u.protocol!=='https:'||u.username||u.password||privateHost(u.hostname))throw Error('Documentation URL is not a permitted public HTTPS source.')
 return u
}
function documentIdentityMatches(url,variant){
 const wanted=String(variant||'').toLowerCase().replace(/[^a-z0-9]/g,'')
 if(!wanted)return false
 return String(url).toLowerCase().replace(/[^a-z0-9]/g,'').includes(wanted)
}
async function retrieve(url,{fetchImpl=globalThis.fetch,timeoutMs=15000,maxBytes=MAX}={}){
 const u=validateUrl(url),key=u.href
 if(cache.has(key))return {...cache.get(key),cached:true}
 const signal=AbortSignal.timeout(timeoutMs)
 const res=await fetchImpl(key,{redirect:'manual',signal,headers:{'User-Agent':'CircuitMind-Documentation/1.0','Accept':'application/pdf'}})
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
 const result={bytes,hash:crypto.createHash('sha256').update(bytes).digest('hex'),url:key,contentType:type||'application/pdf'}
 cache.set(key,result)
 return {...result,cached:false}
}
function clearCache(){cache.clear()}
module.exports={MAX,privateHost,validateUrl,documentIdentityMatches,retrieve,clearCache}

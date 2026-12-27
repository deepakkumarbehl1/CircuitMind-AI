// Static resources only. API responses must use the server's no-store sender.
const fs=require('node:fs/promises'),crypto=require('node:crypto'),zlib=require('node:zlib')
const {promisify}=require('node:util')
const gzip=promisify(zlib.gzip)
const entries=new Map()
const budget=48*1024*1024
let bytes=0
function evict(){
 while(bytes>budget&&entries.size>1){
  const oldest=entries.keys().next().value,removed=entries.get(oldest)
  entries.delete(oldest);bytes-=removed.weight
 }
}
function clearCache(){entries.clear();bytes=0}
function cacheStats(){
 let compressed=0
 for(const item of entries.values())compressed+=item.compressedBytes||0
 return {entries:entries.size,bytes,budget,compressedBytes:compressed}
}
function acceptsEncoding(header){
 const values=new Map()
 for(const part of String(header||'').split(',')){
  const [name,...params]=part.trim().toLowerCase().split(';')
  if(!name)continue
  const q=params.find(p=>p.trim().startsWith('q='))?.trim().slice(2)
  const n=q===undefined?1:Number(q)
  values.set(name,Number.isFinite(n)&&n>=0&&n<=1?n:0)
 }
 return {gzip:values.get('gzip')??values.get('*')??0,identity:values.get('identity')??(values.get('*')===0?0:1)}
}
async function entryFor(filename,transform){
 const stat=await fs.stat(filename)
 const key=filename+(transform?'|transformed':'')
 let item=entries.get(key)
 if(item&&item.mtime===stat.mtimeMs&&item.size===stat.size){
  entries.delete(key);entries.set(key,item);return item
 }
 if(item){bytes-=item.weight;entries.delete(key)}
 let data=await fs.readFile(filename)
 if(transform)data=Buffer.from(transform(data.toString('utf8')))
 const tag='"'+crypto.createHash('sha256').update(data).digest('hex')+'"'
 // Another request may have populated this entry while the file was read.
 const concurrent=entries.get(key)
 if(concurrent&&concurrent.mtime===stat.mtimeMs&&concurrent.size===stat.size)return concurrent
 if(concurrent){bytes-=concurrent.weight;entries.delete(key)}
 item={key,data,tag,mtime:stat.mtimeMs,size:stat.size,weight:data.length,compressed:null,compressedBytes:0}
 entries.set(key,item);bytes+=item.weight
 evict()
 return item
}
async function sendStatic(req,res,filename,type,options={}){
 if(req.method&&req.method!=='GET'&&req.method!=='HEAD'){
  res.writeHead(405,{'Allow':'GET, HEAD','Cache-Control':'no-store'});return res.end()
 }
 const item=await entryFor(filename,options.transform)
 const compressible=/^(?:text\/|application\/(?:json|javascript)|image\/svg\+xml)/i.test(type)
 const accepted=acceptsEncoding(req.headers?.['accept-encoding'])
 const useGzip=compressible&&(item.data.length>=512||accepted.identity===0)&&accepted.gzip>0&&accepted.gzip>=accepted.identity
 if(!useGzip&&accepted.identity===0){
  res.writeHead(406,{'Vary':'Accept-Encoding','Cache-Control':'no-store'});return res.end()
 }
 const tag=useGzip?'W/'+item.tag:item.tag
 const headers={'Content-Type':type,'X-Content-Type-Options':'nosniff',
  'Cache-Control':options.immutable?'public,max-age=31536000,immutable':'public,max-age=0,must-revalidate',
  'ETag':tag}
 if(compressible)headers.Vary='Accept-Encoding'
 if(useGzip)headers['Content-Encoding']='gzip'
 const match=String(req.headers?.['if-none-match']||'').split(',').map(s=>s.trim().replace(/^W\//,''))
 if(match.includes('*')||match.includes(item.tag)){
  res.writeHead(304,headers);return res.end()
 }
 let data=item.data
 if(useGzip){
  if(!item.compressed)item.compressed=gzip(item.data).then(buffer=>{
   // Compressed buffers are retained by the cache too. Account for them only
   // if this entry is still current; an invalidated/evicted request must not
   // mutate the accounting of a replacement entry.
   if(entries.get(item.key)===item&&!item.compressedBytes){item.compressedBytes=buffer.length;item.weight+=buffer.length;bytes+=buffer.length;evict()}
   return buffer
  }).catch(error=>{item.compressed=null;throw error})
  data=await item.compressed
 }
 headers['Content-Length']=data.length
 res.writeHead(200,headers)
 return res.end(req.method==='HEAD'?undefined:data)
}
module.exports={sendStatic,acceptsEncoding,cacheStats,clearCache}

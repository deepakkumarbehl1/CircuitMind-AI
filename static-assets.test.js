const test=require('node:test'),assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib')
const {sendStatic,acceptsEncoding,cacheStats,clearCache}=require('./static-assets')
test('static negotiation respects explicit encoding exclusions',()=>{
 assert.deepEqual(acceptsEncoding('gzip;q=0, *;q=1'),{gzip:0,identity:1})
 assert.deepEqual(acceptsEncoding('gzip, identity;q=0'),{gzip:1,identity:0})
})
test('static responses compress, revalidate, invalidate and handle HEAD',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'circuitmind-static-'))
 const file=path.join(dir,'test.js')
 await fs.writeFile(file,'a'.repeat(2048))
 const server=http.createServer((req,res)=>sendStatic(req,res,file,'text/javascript; charset=utf-8').catch(()=>{res.writeHead(500);res.end()}))
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const request=(headers={},method='GET')=>new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port:server.address().port,path:'/',method,headers},res=>{
   const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}))
  });req.on('error',reject);req.end()
 })
 try{
  const zipped=await request({'accept-encoding':'gzip'})
  assert.equal(zipped.headers['content-encoding'],'gzip')
  assert.equal(zlib.gunzipSync(zipped.body).toString(),'a'.repeat(2048))
  assert.equal(zipped.headers.vary,'Accept-Encoding')
  const plain=await request({'accept-encoding':'gzip;q=0'})
  assert.equal(plain.headers['content-encoding'],undefined)
  assert.equal((await request({'if-none-match':zipped.headers.etag})).status,304)
  assert.equal((await request({'accept-encoding':'identity;q=0,gzip;q=0'})).status,406)
  assert.equal((await request({},'HEAD')).body.length,0)
  assert.equal((await request({},'POST')).status,405)
  await fs.writeFile(file,'b'.repeat(3072))
  const changed=await request({'if-none-match':plain.headers.etag})
  assert.equal(changed.status,200);assert.notEqual(changed.headers.etag,plain.headers.etag)
  assert.equal(changed.body.toString(),'b'.repeat(3072))
 }finally{
  await new Promise(ok=>server.close(ok));await fs.rm(dir,{recursive:true,force:true})
 }
})
test('private API errors remain no-store',async()=>{
 const createServer=require('./server'),server=createServer('')
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 try{
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/session')
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.equal(response.headers.get('content-encoding'),null)
 }finally{await new Promise(ok=>server.close(ok))}
})
test('compressed buffers are included in static cache accounting',async()=>{
 clearCache()
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'circuitmind-static-cache-'))
 const file=path.join(dir,'random.js'),source=Buffer.allocUnsafe(1024*1024)
 for(let i=0;i<source.length;i++)source[i]=(i*73+19)&255
 await fs.writeFile(file,source)
 const server=http.createServer((req,res)=>sendStatic(req,res,file,'text/javascript').catch(error=>{res.writeHead(500);res.end(error.message)}))
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 try{
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/',{headers:{'accept-encoding':'gzip'}})
  assert.equal(response.status,200);await response.arrayBuffer()
  const stats=cacheStats()
  assert.equal(stats.entries,1)
  assert.ok(stats.compressedBytes>0)
  assert.ok(stats.bytes>=source.length+stats.compressedBytes)
 }finally{await new Promise(ok=>server.close(ok));await fs.rm(dir,{recursive:true,force:true});clearCache()}
})

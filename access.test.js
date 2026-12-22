const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const makeServer=require('./server'),access=require('./access')
function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-owner-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const handle=makeServer('',()=>assert.fail(),access(dir)).listeners('request')[0]
 return async(url,data={},cookie='')=>{
  const req=Object.assign([Buffer.from(JSON.stringify(data))],{url,method:'POST',headers:{cookie,host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
  const res={}
  await handle(req,{setHeader(k,v){res[k]=v},writeHead(status){res.status=status},end(text){res.result=JSON.parse(text)}})
  return res
 }
}
test('concurrent sign-in requests cannot start parallel password derivations',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-pending-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const guard=access(dir)
 let entered,release
 const waiting=new Promise(resolve=>{entered=resolve}),gate=new Promise(resolve=>{release=resolve})
 const slow={url:'/register',headers:{},async *[Symbol.asyncIterator](){entered();await gate;yield Buffer.from('{"password":"short"}')}}
 const response=()=>({setHeader(){}})
 const send=(status,body)=>({status,body})
 const first=guard(slow,response(),send)
 await waiting
 const second=await guard({url:'/register',headers:{}},response(),send)
 assert.equal(second.status,429)
 release()
 assert.equal((await first).status,400)
})
test('owner lifecycle, no arbitrary sketch upload, revocation',async t=>{
 const call=fixture(t)
 for(const url of ['/compile','/quota','/explain'])assert.equal((await call(url)).status,401)
 const data={password:require('node:crypto').randomBytes(20).toString('hex')}
 assert.equal((await call('/register',{password:'short'})).status,400)
 const r=await call('/register',data)
 assert.equal(r.status,200)
 assert.match(r['Set-Cookie'],/HttpOnly; SameSite=Strict/)
 const cookie=r['Set-Cookie'].split(';')[0]
 assert.equal((await call('/register',data)).status,409)
 assert.equal((await call('/compile',{code:'void setup(){}'},cookie)).status,400)
 assert.equal((await call('/quota',{},cookie)).status,503)
 await call('/logout',{},cookie)
 assert.equal((await call('/quota',{},cookie)).status,401)
 assert.equal((await call('/login',{password:data.password+'x'})).status,401)
 assert.equal((await call('/login',data)).status,200)
})
test('login throttles invalid bodies before hashing',async t=>{
 const call=fixture(t)
 for(let i=0;i<5;i++)await call('/login')
 assert.equal((await call('/login')).status,429)
})
test('firmware uses actual bus and rejects conflicting assignments',()=>{
 const {generateSketch}=require('./firmware')
 const c={board:'Arduino Uno',ports:[18,19],loads:[{bus:true,name:'BME280',addr:'0x77',pin:18,clock:19}]}
 assert.match(generateSketch(c).code,/sensor1.begin\(0x77\)/)
 assert.equal(generateSketch(c,[18]).code,'')
 c.loads.push(c.loads[0])
 assert.equal(generateSketch(c).code,'')
})
test('project compilation endpoint rejects unresolved multi-controller contracts before toolchain work',async t=>{
 const call=fixture(t),data={password:require('node:crypto').randomBytes(20).toString('hex')}
 const login=await call('/register',data),cookie=login['Set-Cookie'].split(';')[0]
 const response=await call('/compile-project',{project:{circuits:[{name:'A',board:'ESP32-S3',ports:[4],loads:[]}],links:[{from:0,to:0,protocol:'UART'}]}},cookie)
 assert.equal(response.status,400)
 assert.match(response.result.error,/preflight|bounded/i)
})

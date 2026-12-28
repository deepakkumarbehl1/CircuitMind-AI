const test=require('node:test'),assert=require('node:assert/strict')
const server=require('./server')
test('configured bind hosts preserve bracketed IPv6 syntax',()=>{
 assert.deepEqual(server.parseBindHost('[::1]:4178'),{hostname:'::1',port:4178,display:'[::1]:4178'})
 assert.ok(server.allowedHostNames('[::1]:4178').has('[::1]:4178'))
 assert.ok(server.allowedHostNames('[::1]:4178').has('localhost:4178'))
})
async function call(url,request,origin='http://127.0.0.1:4178'){
 const handler=server('fake',request,()=>true).listeners('request')[0]
 const req=Object.assign([JSON.stringify({summary:'test'})],{url,method:'POST',headers:{host:'127.0.0.1:4178',origin,'content-type':'application/json'}})
 let code,data
 await handler(req,{writeHead(n){code=n},end(body){data=JSON.parse(body)}})
 return {code,data}
}
test('free model only',async()=>{
 let payload
 const r=await call('/explain',async(url,opts)=>{
 payload=JSON.parse(opts.body)
 return {ok:true,json:async()=>({model:'sample',choices:[{message:{content:'ok'}}]})}
 })
 assert.equal(payload.model,'openrouter/free')
 assert.equal(payload.provider.data_collection,'deny')
 assert.equal(r.data.text,'ok')
})
test('health endpoint is a bounded no-store liveness response',async()=>{
 const handler=server('',()=>{},()=>true).listeners('request')[0]
 let code,headers={},body
 await handler({url:'/health',method:'GET',headers:{host:'127.0.0.1:4178'}},{setHeader(k,v){headers[k]=v},writeHead(status,h){code=status;Object.assign(headers,h||{})},end(value){body=value}})
 assert.equal(code,200);assert.equal(headers['Cache-Control'],'no-store');assert.deepEqual(JSON.parse(body),{ok:true,service:'circuitmind',version:1})
})
test('quota exposes counters only',async()=>{
 const r=await call('/quota',async()=>({ok:true,json:async()=>({data:{secret:'hidden',free_model_daily_requests:{limit:50,remaining:8}}})}))
 assert.deepEqual(r.data,{limit:50,remaining:8})
})
test('cross origin blocked',async()=>assert.equal((await call('/quota',()=>{},'https://example.org')).code,403))
test('quota exhausted stops without retry',async()=>{
 let calls=0
 const r=await call('/explain',async()=>{calls++;return {ok:false,status:429}})
 assert.equal(calls,1);assert.match(r.data.error,/quota/)
})
test('document retrieval endpoint rejects unsafe URLs before network access',async()=>{
 const handler=server('fake',()=>{throw Error('network must not run')},()=>true).listeners('request')[0]
 const req=Object.assign(['{"url":"https://127.0.0.1/private.pdf"}'],{url:'/document',method:'POST',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
 let code;await handler(req,{writeHead(n){code=n},end(){}});assert.equal(code,502)
})
test('document retrieval endpoint rejects a different variant',async()=>{
 const handler=server('fake',()=>{throw Error('network must not run')},()=>true).listeners('request')[0]
 const req=Object.assign(['{"url":"https://vendor.example/esp32-c6-datasheet.pdf","variant":"ESP32-C3"}'],{url:'/document',method:'POST',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
 let code;await handler(req,{writeHead(n){code=n},end(){}});assert.equal(code,409)
})
test('row enrichment keeps the exact selected variant identity',async()=>{
 const handler=server('fake',()=>{},()=>true).listeners('request')[0]
 const req=Object.assign([JSON.stringify({variant:'BME280-MOD-REV2',source:'manufacturer.pdf',rows:[{page:4,text:'Operating voltage: 3.3 V',tags:['Voltage']} ]})],{url:'/enrich-rows',method:'POST',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
 let data;await handler(req,{writeHead(){},end(body){data=JSON.parse(body)}});assert.equal(data.identity,'BME280-MOD-REV2');assert.equal(data.evidence[0].page,4);assert.equal(data.registryProfile.version,2);assert.equal(data.registryProfile.variant,'BME280-MOD-REV2')
})
test('enrichment rejects evidence without a selected variant',async()=>{
 const handler=server('fake',()=>{},()=>true).listeners('request')[0]
 const req=Object.assign([JSON.stringify({source:'unknown.pdf',rows:[{page:1,text:'3.3 V'}]})],{url:'/enrich-rows',method:'POST',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
 let code;await handler(req,{writeHead(n){code=n},end(){}});assert.equal(code,400)
})
test('physical asset route serves the imported thumbnail and retains SVG fallback support',async()=>{
 const handler=server('',()=>{},()=>true).listeners('request')[0]
 const req={url:'/assets/parts/9b9eebe29c728f9b28ef5897d8ce8b4d10575427501dbf6648adaece1e9bc7d3.png',method:'GET',headers:{host:'127.0.0.1:4178'}}
 let code,headers={},body;await handler(req,{writeHead(n,h){code=n;headers=h||{}},end(value){body=value}})
 assert.equal(code,200);assert.equal(headers['Content-Type'],'image/png');assert.ok(Buffer.isBuffer(body)&&body.length>0)
})
test('index route aliases the root and publishes metadata, favicon and confirmation dialog',async()=>{
 const handler=server('',()=>{},()=>true).listeners('request')[0]
 const request=async url=>new Promise(async resolve=>{
  const response={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers||{})},end(body){resolve({status:this.status,headers:this.headers,body:Buffer.isBuffer(body)?body.toString():String(body||'')})}}
  await handler({url,method:'GET',headers:{host:'127.0.0.1:4178'}},response)
 })
 const root=await request('/'),index=await request('/index.html'),icon=await request('/assets/favicon.svg'),dialog=await request('/confirm-dialog.js')
 assert.equal(root.status,200);assert.equal(index.status,200);assert.equal(index.body,root.body)
 assert.match(index.body,/name=description/);assert.match(index.body,/property=og:title/);assert.match(index.body,/assets\/favicon\.svg/);assert.match(index.body,/id=confirmDialog/);assert.match(index.body,/src=confirm-dialog\.js/)
 assert.equal(icon.status,200);assert.match(icon.headers['Content-Type'],/image\/svg\+xml/)
 assert.equal(dialog.status,200);assert.match(dialog.headers['Content-Type'],/javascript/)
 assert.equal(root.headers['X-Frame-Options'],'DENY')
})
test('browser confirmation paths do not call blocking native confirm',()=>{
 assert.doesNotMatch(require('node:fs').readFileSync('discovery.js','utf8'),/\bconfirm\s*\(/)
 assert.doesNotMatch(require('node:fs').readFileSync('editor.js','utf8'),/\bconfirm\s*\(/)
 const sheets=require('node:fs').readFileSync('sheets.js','utf8')
 assert.doesNotMatch(sheets,/127\.0\.0\.1:4178/)
 assert.match(sheets,/location\.origin/)
})
test('component artwork routes preserve their actual media MIME types',async()=>{
 const handler=server('',()=>{},()=>true).listeners('request')[0]
 for(const [url,type] of [['/assets/components/ds3231-breakout.svg','image/svg+xml'],['/assets/components/esp32-s3-generated.png','image/png']]){
  const req={url,method:'GET',headers:{host:'127.0.0.1:4178'}};let code,headers={},body
  await handler(req,{writeHead(n,h){code=n;headers=h||{}},end(value){body=value}})
  assert.equal(code,200,url);assert.equal(headers['Content-Type'],type,url);assert.ok(Buffer.isBuffer(body)&&body.length>0,url)
 }
})
test('static routes ignore cache query strings and JSON charset is accepted',async()=>{
 const handler=server('',()=>{},()=>true).listeners('request')[0]
 const get=async url=>new Promise(resolve=>{const out={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(s,h){this.status=s;Object.assign(this.headers,h||{})},end(body){resolve({status:this.status,headers:this.headers,body})}};handler({url,method:'GET',headers:{host:'127.0.0.1:4178'}},out)})
 assert.equal((await get('/index.html?rev=1')).status,200)
 assert.equal((await get('/assets/favicon.svg?v=2')).status,200)
 const req=Object.assign([JSON.stringify({text:'Operating voltage 3.3 V',source:'local.pdf',variant:'TEST-REV-A'})],{url:'/enrich?from=inspector',method:'POST',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json; charset=utf-8'}})
 let code;await handler(req,{writeHead(status){code=status},end(){}});assert.equal(code,200)
})
test('document and enrichment endpoints remain authentication-protected',async()=>{
 const handler=server('fake',()=>{}).listeners('request')[0]
 for(const url of ['/document','/enrich','/enrich-rows']){
  const req=Object.assign(['{}'],{url,method:'POST',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
  let code;await handler(req,{setHeader(){},writeHead(status){code=status},end(){}});assert.equal(code,401,url)
 }
})

const test=require('node:test'),assert=require('node:assert/strict')
const server=require('./server')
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
test('component artwork routes preserve their actual media MIME types',async()=>{
 const handler=server('',()=>{},()=>true).listeners('request')[0]
 for(const [url,type] of [['/assets/components/ds3231-breakout.svg','image/svg+xml'],['/assets/components/esp32-s3-generated.png','image/png']]){
  const req={url,method:'GET',headers:{host:'127.0.0.1:4178'}};let code,headers={},body
  await handler(req,{writeHead(n,h){code=n;headers=h||{}},end(value){body=value}})
  assert.equal(code,200,url);assert.equal(headers['Content-Type'],type,url);assert.ok(Buffer.isBuffer(body)&&body.length>0,url)
 }
})

const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {makeLookup,documents}=require('./lookup')
const fake=async url=>{
 if(url.includes('github.com'))return Response.json({items:[{full_name:'example/esp32-p4-demo'},{full_name:'evil.example/unrelated'}]})
 if(url.includes('adafruit.com'))return Response.json([{product_name:'ESP32 P4 board',product_id:57}])
 return new Response('%PDF-1.5',{headers:{'Content-Type':'application/pdf'}})
}
test('family PDF first, listing and reference kept separate, repeated query cached',async()=>{
 let calls=0
 const lookup=makeLookup(url=>{calls++;return fake(url)})
 const data=await lookup('ESP32 P4')
 assert.equal(data.results.length,3)
 assert.match(data.results[0].url,/espressif.com\/esp32-p4_datasheet_en.pdf/)
 assert.equal(data.results[1].url,'https://www.adafruit.com/product/57')
 assert.equal((await lookup('esp32 p4')).cached,true)
 assert.equal(calls,3)
})
test('manufacturer routing and unknown family',()=>{
 assert.equal(documents('TPS7A02')[0][0],'Texas Instruments')
 assert.deepEqual(documents('xyz1000'),[])
})
test('rate limit does not erase independent results',async()=>{
 const result=await makeLookup(url=>url.includes('github')?new Response('',{status:429}):fake(url))('ESP32-P4')
 assert.deepEqual(result.failed,['GitHub'])
 assert.equal(result.results.length,2)
})
test('ignore HTML served as PDF',async()=>{
 const result=await makeLookup(url=>url.endsWith('.pdf')?new Response('<html>',{headers:{'content-type':'application/pdf'}}):fake(url))('TPS7A02')
 assert.deepEqual(result.results,[])
})
test('reject URLs and project objects before network',async()=>{
 let calls=0
 const lookup=makeLookup(()=>{calls++})
 for(const value of ['https://example.test',{},null,'', 'a'.repeat(81)])await assert.rejects(lookup(value))
 assert.equal(calls,0)
})
test('local exact-variant fixtures register without network and persist discovery cache',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-discovery-')),cachePath=path.join(dir,'cache.json')
 const component={id:'fixture:test-v1',name:'Test Sensor',variant:'Test Sensor v1',source:'https://fixture.invalid/test-sensor',license:'CC BY-SA 3.0',asset:'/assets/components/ds3231-breakout.svg',pads:[{id:'1',label:'VCC',x:1,y:1}]}
 let calls=0
 const first=await makeLookup(()=>{calls++;throw Error('network must not be used')},{local:[component],cachePath})('test sensor')
 assert.equal(first.results[0].component.variant,'Test Sensor v1')
 assert.equal(first.checked[0],'Local component registry')
 assert.equal(calls,0)
 assert.equal(fs.existsSync(cachePath),true)
 const second=await makeLookup(()=>{calls++;throw Error('cache miss')},{cachePath})('TEST SENSOR')
 assert.equal(second.cached,true)
 assert.equal(second.results[0].component.id,'fixture:test-v1')
 assert.equal(calls,0)
 fs.rmSync(dir,{recursive:true,force:true})
})
test('discovery endpoint requires local origin but no API key',async()=>{
 const handler=require('./server')('',fake).listeners('request')[0]
 for(const [origin,expected] of [['http://127.0.0.1:4178',200],['https://example.com',403]]){
 const req=Object.assign([JSON.stringify({query:'TPS7A02'})],{url:'/discover',method:'POST',headers:{host:'127.0.0.1:4178',origin,'content-type':'application/json'}})
 let status
 await handler(req,{writeHead(n){status=n},end(){}})
 assert.equal(status,expected)
 }
})

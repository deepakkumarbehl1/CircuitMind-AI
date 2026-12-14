const {test}=require('node:test'),assert=require('node:assert/strict')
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
test('discovery endpoint requires local origin but no API key',async()=>{
 const handler=require('./server')('',fake).listeners('request')[0]
 for(const [origin,expected] of [['http://127.0.0.1:4178',200],['https://example.com',403]]){
 const req=Object.assign([JSON.stringify({query:'TPS7A02'})],{url:'/discover',method:'POST',headers:{host:'127.0.0.1:4178',origin,'content-type':'application/json'}})
 let status
 await handler(req,{writeHead(n){status=n},end(){}})
 assert.equal(status,expected)
 }
})

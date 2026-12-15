const test=require('node:test'),assert=require('node:assert/strict')
const {createDocumentCache,extractRows,differences,pageLines}=require('./sheets')
test('document cache reuses recent entries and evicts by count or bytes',()=>{
 const cache=createDocumentCache(2,10)
 cache.set('a',{rows:[],bytes:6});cache.set('b',{rows:[],bytes:4});assert.equal(cache.stats().entries,2);assert.equal(cache.stats().bytes,10)
 assert.equal(cache.get('a').bytes,6);cache.set('c',{rows:[],bytes:4});assert.equal(cache.has('a'),true);assert.equal(cache.has('b'),false);assert.equal(cache.stats().bytes,10)
})
const {indexParts}=require('./discovery')
test('candidate values and page evidence',()=>{
 const r=extractRows(['VDD 3.3 V','GPIO12 SDA','I2C clock 400 kHz','Current 42 µA'],7)
 assert.equal(r.length,4)
 assert.deepEqual(r[0].values,[{value:3.3,unit:'V'}])
 assert.equal(r[0].page,7)
 assert.deepEqual(r[1].pins,['GPIO12','SDA'])
 assert.ok(r[2].tags.includes('Frequency'))
 assert.ok(r[3].tags.includes('Current'))
})
test('detect differing values without declaring a rating',()=>{
 const r=extractRows(['VDD 3.3 V','VDD 5 V','Absolute maximum voltage 6 V'],1)
 assert.deepEqual(differences(r),['VDD'])
 assert.equal(r[2].flag,'Limit warning')
})
test('text rows retain separate lines',()=>{
 assert.equal(pageLines(['GPIO1','GPIO2'].map((str,i)=>({str,transform:[0,0,0,0,0,i*12]}))).length,2)
})
test('Evelta paths preserve root and trailing slash',()=>{
 assert.equal(indexParts({'evelta.com':['test-part/']})[0].url,'https://evelta.com/test-part/')
})
test('only known manufacturer PDF paths can be requested',async()=>{
 const handler=require('./server')('',async url=>{
 assert.equal(url,'https://www.ti.com/lit/ds/symlink/tps7a02.pdf')
 return new Response('%PDF-test',{headers:{'Content-Type':'application/pdf'}})
 }).listeners('request')[0]
 for(const [part,status] of [['TPS7A02',200],['https://example.org',400]]){
 const req=Object.assign([JSON.stringify({part})],{method:'POST',url:'/datasheet',headers:{host:'127.0.0.1:4178',origin:'http://127.0.0.1:4178','content-type':'application/json'}})
 let code
 await handler(req,{writeHead(c){code=c},end(){}})
 assert.equal(code,status)
 }
})

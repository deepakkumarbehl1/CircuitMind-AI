const test=require('node:test'),assert=require('node:assert/strict')
const {indexParts,findParts,validLink}=require('./discovery')
const {audit,demo}=require('./engine')
const source=require('node:fs').readFileSync('suppliers.js','utf8').trim()
const index=indexParts(JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1)))
test('normalized P4 and reordered search',()=>{
 const hits=findParts(index,'ESP32 P4')
 assert.ok(hits.length>0)
 assert.deepEqual(hits,findParts(index,'esp32-p4'))
 assert.ok(findParts(index,'P4 Elecrow').length)
 assert.equal(findParts(index,'zz-no-such-device-12345').length,0)
})
test('supplier isolation',()=>{
 const hits=findParts(index,'','robocraze.com')
 assert.ok(hits.length&&hits.length<index.length)
 assert.ok(hits.every(x=>x.url.startsWith('https://robocraze.com/products/')))
})
test('custom signal remains unverified',()=>{
 const d=demo();d.loads[1].custom=true
 assert.ok(audit(d).issues.some(x=>x[0]==='Unverified'))
})
test('accept only credential-free HTTPS links',()=>{
 assert.ok(validLink('https://example.org/part'))
 for(const u of ['javascript:alert(1)','https://secret@host','file:///foo'])assert.ok(!validLink(u))
})

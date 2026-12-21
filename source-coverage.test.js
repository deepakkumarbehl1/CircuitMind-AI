const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const dir='competition/verification/visual-usability/production-followup/'
test('published source audit reconciles every record and category with its summary',()=>{
 const rows=fs.readFileSync(dir+'source-pin-records.jsonl','utf8').trim().split('\n').map(JSON.parse)
 const {coverage}=JSON.parse(fs.readFileSync(dir+'source-pin-browser.json','utf8'))
 const ids=new Set(),kinds={},scopes={fritzing:0,'kicad-symbol-footprint':0},unmatched={}
 for(const row of rows){
  assert.ok(!ids.has(row.id),'Duplicate audit ID: '+row.id);ids.add(row.id)
  const kind=kinds[row.kind]??={total:0,matched:0};kind.total++
  if(row.status==='source-agreement'){
   assert.ok(Object.hasOwn(scopes,row.scope),'Unknown source scope')
   scopes[row.scope]++;kind.matched++
  }else{
   assert.equal(row.status,'no-indexed-agreement')
   assert.ok(row.reason,'Unmatched record needs a reason')
  }
 }
 assert.equal(coverage.total,rows.length)
 assert.deepEqual(kinds,coverage.byKind)
 assert.deepEqual(scopes,coverage.byScope)
 assert.equal(coverage.matched,Object.values(scopes).reduce((a,b)=>a+b,0))
 assert.equal(coverage.unmatched,rows.length-coverage.matched)
 assert.equal(Object.values(coverage.unmatchedByArtworkStatus).reduce((a,b)=>a+b,0),coverage.unmatched)
})

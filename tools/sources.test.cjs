const test=require('node:test')
const assert=require('node:assert/strict')
const {sourceManifest}=require('./sources')

test('source manifest distinguishes verified revisions from pending optional collections',()=>{
 const core=sourceManifest.find(s=>s.id==='fritzing-core')
 const optional=sourceManifest.find(s=>s.id==='sparkfun')
 assert.match(core.repository,/github\.com\/fritzing\/fritzing-parts/)
 assert.ok(core.revision)
 assert.equal(optional.revision,null)
 assert.match(optional.status,/awaiting local archive/)
 assert.match(optional.repository,/sparkfun\/Fritzing-Library/)
})

const test=require('node:test'),assert=require('node:assert/strict')
const {breadboardSource}=require('./fritzing-source-path.cjs')
test('resolves core and contributed art, including unique obsolete artwork',()=>{
 const e={'r/svg/core/breadboard/a.svg':Buffer.from('core'),
  'r/svg/contrib/breadboard/b.svg':Buffer.from('contrib'),
  'r/svg/obsolete/breadboard/c.svg':Buffer.from('obsolete')}
 assert.equal(String(breadboardSource(e,'r/','r/core/a.fzp','breadboard/a.svg')),'core')
 assert.equal(String(breadboardSource(e,'r/','r/contrib/b.fzp','breadboard/b.svg')),'contrib')
 assert.equal(String(breadboardSource(e,'r/','r/core/c.fzp','breadboard/c.svg')),'obsolete')
 assert.equal(breadboardSource(e,'r/','r/core/a.fzp','../a.svg'),null)
})
test('conflicting cross-folder artwork stays ambiguous',()=>{
 const e={'r/svg/one/breadboard/a.svg':Buffer.from('one'),'r/svg/two/breadboard/a.svg':Buffer.from('two')}
 assert.equal(breadboardSource(e,'r/','r/core/a.fzp','breadboard/a.svg'),null)
 e['r/svg/two/breadboard/a.svg']=Buffer.from('one')
 assert.equal(String(breadboardSource(e,'r/','r/core/a.fzp','breadboard/a.svg')),'one')
})

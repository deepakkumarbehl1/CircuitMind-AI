const test=require('node:test'),assert=require('node:assert/strict')
const {sourceKey,audit}=require('./tools/audit-requested-sources.cjs')
test('source attribution uses the repository, not a manufacturer name or lookalike host',()=>{
 assert.equal(sourceKey('https://github.com/SparkFun/SparkFun-KiCad-Libraries/blob/abc/symbols/a'),'spark-kicad')
 assert.equal(sourceKey('https://github.com/Digi-Key/digikey-kicad-library'),'digikey')
 assert.equal(sourceKey('https://github.com.evil.example/DFRobot/Fritzing-library'),null)
 assert.equal(sourceKey('https://github.com/Digi-Key/digikey-kicad-library?DFRobot'),'digikey')
 assert.equal(sourceKey('https://github.com/DFRobot/Fritzing-library.git'),'dfrobot')
})
test('coverage counts searchable records only and excludes generic packages',()=>{
 const rows=[
  {source:'https://github.com/Seeed-Studio/fritzing_parts',profileKind:'complete-module',assetStatus:'source-backed-physical-artwork'},
  {source:'https://github.com/DawidCislo/Alternate-KiCad-Library',profileKind:'footprint-template'}
 ]
 const result=audit({page:()=>({items:rows,total:rows.length})})
 assert.equal(result.groups.seeed.records,1)
 assert.equal(result.groups.seeed.kinds['complete-module'],1)
 assert.equal(result.groups.alternate.records,0)
})

const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {zipSync,strToU8}=require('fflate')
const {importCollections,discoverSources}=require('./import-collections.cjs')

const footprint='(footprint "Collection_R" (version 20240108) (generator pcbnew) (pad "1" smd round (at 0 0) (size 1 1) (layers "F.Cu" "F.Paste" "F.Mask")) (pad "2" smd round (at 3 0) (size 1 1) (layers "F.Cu" "F.Paste" "F.Mask")))'
test('manifest runner imports available collections and reports pending sources',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-collections-'))
 try{
  fs.writeFileSync(path.join(root,'fixture.zip'),Buffer.from(zipSync({'pkg/collection.kicad_mod':strToU8(footprint)})))
  const manifest=[{id:'fixture',name:'Fixture KiCad',repository:'https://example.invalid/fixture',revision:'fixture-rev',license:'CC BY-SA 4.0'}]
  const first=await importCollections({root,manifest,libraryFile:path.join(root,'imported-library.js'),reportFile:path.join(root,'report.json'),checkpointDir:path.join(root,'checkpoints'),assetsDir:path.join(root,'assets')})
  assert.equal(first.totals.imported,1)
  assert.equal(first.totalDefinitions,1)
  const second=await importCollections({root,manifest,libraryFile:path.join(root,'imported-library.js'),reportFile:path.join(root,'report.json'),checkpointDir:path.join(root,'checkpoints'),assetsDir:path.join(root,'assets')})
  assert.equal(second.totals.imported,0)
  assert.equal(second.totals.reused,1)
  assert.deepEqual(second.sources[0].rejectedReasons,[])
  assert.equal(JSON.parse(fs.readFileSync(path.join(root,'report.json'),'utf8')).totalDefinitions,1)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('manifest runner preserves an unavailable-source report',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-missing-'))
 try{
  const result=await importCollections({root:path.join(root,'does-not-exist'),manifest:[{id:'missing',name:'Missing source'}],reportFile:path.join(root,'report.json'),libraryFile:path.join(root,'library.js')})
  assert.equal(result.pending[0].status,'unavailable')
  assert.equal(fs.existsSync(path.join(root,'report.json')),true)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('content discovery identifies renamed collections from internal content',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-discovery-'))
 try{
  fs.writeFileSync(path.join(root,'unrelated-name.zip'),Buffer.from(zipSync({'README.md':strToU8('Seeed Studio community parts'),'parts/R.kicad_mod':strToU8(footprint)})))
  const found=discoverSources([root])
  assert.equal(found.length,1)
  assert.match(found[0].name,/Seeed Studio/)
  assert.equal(found[0].candidateCount,1)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {zipSync,strToU8}=require('fflate')
const {importArchive,safeArchiveEntries}=require('./import-physical-archive.cjs')

const footprint=(name,pads)=>'(footprint "'+name+'" (version 20240108) (generator pcbnew) '+pads.map((p,i)=>'(pad "'+(i+1)+'" smd round (at '+p+' 0) (size 1 1) (layers "F.Cu" "F.Paste" "F.Mask"))').join('')+')'
function fritzingPart(){return '<module moduleId="fixture-resistor"><version>1</version><title>Fixture resistor</title><author>Open hardware</author><views><breadboardView image="breadboard/fixture.svg"><p/></breadboardView></views><connector id="connector0" name="1"><breadboardView><p svgId="connector0pin"/></breadboardView></connector><connector id="connector1" name="2"><breadboardView><p svgId="connector1pin"/></breadboardView></connector></module>'}
function fritzingSvg(){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40"><rect id="body" x="20" y="10" width="60" height="20"/><rect id="connector0pin" x="4" y="19" width="3" height="3"/><rect id="connector1pin" x="93" y="19" width="3" height="3"/></svg>'}

test('reviewed selection resolves artwork from the complete archive',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-selection-'))
 try{
  const zip=zipSync({'selected.fzp':strToU8(fritzingPart()),'excluded.fzp':strToU8('<invalid/>'),'svg.breadboard.fixture.svg':strToU8(fritzingSvg())})
  const report=await importArchive(Buffer.from(zip),{includeEntries:['selected.fzp'],assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'cache')})
  assert.equal(report.entries,1);assert.equal(report.imported,1);assert.deepEqual(report.rejected,[])
  assert.equal(report.rows[0][9].length,2)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('Fritzing import preserves declared internal buses for electrical topology',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-bus-'))
 try{
  const part=fritzingPart().replace('</module>','<buses><bus id="rail"><nodeMember connectorId="connector0"/><nodeMember connectorId="connector1"/></bus></buses></module>')
  const zip=zipSync({'fixture.fzp':strToU8(part),'svg.breadboard.fixture.svg':strToU8(fritzingSvg())})
  const options={assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'cache')}
  const report=await importArchive(Buffer.from(zip),options)
  assert.deepEqual(report.rows[0][10],[['connector0','connector1']])
  const resumed=await importArchive(Buffer.from(zip),options)
  assert.deepEqual(resumed.rows[0][10],[['connector0','connector1']])
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('imports KiCad packages and Fritzing parts through one bounded adapter',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-archive-'))
 try{
  const zip=zipSync({
   'KiCad/R_0603.kicad_mod':strToU8(footprint('R_0603',[0,3])),
   'parts/fixture.fzpz':zipSync({'fixture.fzp':strToU8(fritzingPart()),'svg.breadboard.fixture.svg':strToU8(fritzingSvg())})
  })
  const report=await importArchive(Buffer.from(zip),{sourceName:'Fixture archive',revision:'test-revision',assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'checkpoints'),outputFile:path.join(root,'report.json'),libraryFile:path.join(root,'imported-library.js')})
  assert.equal(report.imported,2)
  assert.equal(report.rejected.length,0)
  assert.equal(report.rows.length,2)
  assert.ok(report.rows.every(row=>row[9].length>0&&row[6]&&row[15]))
  assert.ok(fs.readdirSync(path.join(root,'assets')).some(name=>name.endsWith('.svg')))
  assert.equal(JSON.parse(fs.readFileSync(path.join(root,'report.json'),'utf8')).rows.length,2)
  assert.match(fs.readFileSync(path.join(root,'imported-library.js'),'utf8'),/^\/\/ Generated[\s\S]*const importedLibrary=/)
  const resumed=await importArchive(Buffer.from(zip),{sourceName:'Fixture archive',revision:'test-revision',assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'checkpoints'),previousRows:report.rows})
  assert.equal(resumed.imported,0)
  assert.equal(resumed.reused,2)
  assert.equal(resumed.rows.length,2)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('rejects unsafe or oversized archive entries before parsing',()=>{
 const unsafe=zipSync({'../escape.kicad_mod':strToU8('bad')})
 assert.throws(()=>safeArchiveEntries(Buffer.from(unsafe)),/unsafe/i)
})

test('FZBZ resolves the named artwork instead of an unrelated first SVG',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-fzbz-'))
 try{
  const wrong=fritzingSvg().replace('connector0pin','wrong0')
  const nested=zipSync({
   'svg.breadboard.other.svg':strToU8(wrong),
   'part.fixture.fzp':strToU8(fritzingPart()),
   'svg.breadboard.fixture.svg':strToU8(fritzingSvg())
  })
  const outer=zipSync({'parts.fzbz':nested})
  const report=await importArchive(Buffer.from(outer),{assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'checkpoints')})
  assert.equal(report.imported,1)
  assert.equal(report.rejected.length,0)
  assert.deepEqual(report.rows[0][9].map(p=>p[0]),['connector0','connector1'])
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('resumed imports retain rejected and duplicate reasons',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-resume-'))
 try{
  const archive=zipSync({'bad.fzp':strToU8('<broken/>'),'good.fzp':strToU8(fritzingPart()),'svg.breadboard.fixture.svg':strToU8(fritzingSvg())})
  const options={assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'checkpoints')}
  const first=await importArchive(Buffer.from(archive),options)
  const resumed=await importArchive(Buffer.from(archive),{...options,previousRows:first.rows})
  assert.equal(first.rejected.length,1)
  assert.deepEqual(resumed.rejected,first.rejected)
  assert.equal(resumed.imported,0)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('imports an extracted library directory without changing the renderer path',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-directory-'))
 try{
  fs.mkdirSync(path.join(root,'packages','resistors'),{recursive:true})
  fs.writeFileSync(path.join(root,'packages','resistors','R_0805.kicad_mod'),footprint('R_0805',[0,3]))
  const report=await importArchive(root,{sourceName:'Extracted KiCad fixture',assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'checkpoints')})
  assert.equal(report.imported,1)
  assert.equal(report.rejected.length,0)
  assert.equal(report.rows[0][1],'R_0805')
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('recursively imports component definitions inside a renamed nested archive',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-nested-'))
 try{
  const nested=zipSync({'vendor/renamed.kicad_mod':strToU8(footprint('Nested_R',[0,3]))})
  const outer=zipSync({'documentation/README.txt':strToU8('Combined community component collection'),'payload.zip':nested})
  const report=await importArchive(Buffer.from(outer),{sourceName:'Content-discovered collection',assetsDir:path.join(root,'assets'),checkpointDir:path.join(root,'checkpoints')})
  assert.equal(report.imported,1)
  assert.equal(report.rows[0][1],'renamed')
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

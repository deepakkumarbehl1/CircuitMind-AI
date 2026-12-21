// Rebuild legacy footprint-only projections without presenting them as devices.
// The pinned archive contains KiCad footprints, not symbol-to-device mappings.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate')
const {footprint}=require('./kicad-symbol-footprint.cjs')
const {loadRows}=require('./import-collections.cjs')
const {writeLibrary}=require('./import-physical-archive.cjs')
const sha='97859d0942c4343f89b79a7e9d95bf36de4d23e83ac5b11550f5078102f12cff'
const source='https://github.com/DawidCislo/Alternate-KiCad-Library'
function project(bytes,rows){
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Unexpected archive hash')
 const wanted=new Set(rows.map(r=>r[2]))
 const files=unzipSync(bytes,{filter:f=>wanted.has(f.name)&&f.originalSize<=2000000})
 const replacements=[],rejected=[]
 for(const row of rows){
  try{
   const bytes=files[row[2]]
   if(!bytes)throw Error('Footprint absent from pinned archive')
   const p=footprint(strFromU8(bytes))
   const next=[...row]
   next[3]=source;next[4]='Alternate KiCad Library';next[6]=p.hash
   next[7]=p.w;next[8]=p.h
   next[9]=p.pads.map(pin=>[pin.id,pin.number,pin.x,pin.y])
   next[10]=[];next[11]=p.widthMM;next[12]=p.heightMM;next[13]=[]
   next[14]='archive-sha256:'+sha;next[15]='CC BY-SA 4.0 with KiCad exception'
   next[16]={kind:'generated-package',profileKind:'footprint-template',footprint:row[2]}
   replacements.push({key:row[0],row:next,svg:p.svg})
  }catch(e){rejected.push({key:row[0],entry:row[2],reason:e.message})}
 }
 return {replacements,rejected}
}
function main(){
 const archive=process.argv[2]
 if(!archive)throw Error('Usage: node tools/reproject-alternate-kicad.cjs <archive.zip> [--apply]')
 const all=loadRows('imported-library.js')
 const isTemplate=r=>String(r[2]).startsWith('Alternate-KiCad-Library-main/Footprints/')&&String(r[2]).endsWith('.kicad_mod')
 const isTarget=r=>isTemplate(r)||(r[16]?.profileKind==='footprint-template'&&r[3]===source)
 const baseline=process.argv.find(a=>a.startsWith('--baseline='))?.slice(11)
 let old=all.filter(isTarget)
 if(baseline){
  if(!/^[0-9a-f]{7,40}$/i.test(baseline))throw Error('Invalid baseline revision')
  const code=require('node:child_process').execFileSync('git',['show',baseline+':imported-library.js'],{maxBuffer:100*1024*1024}).toString('utf8')
  const context={};require('node:vm').runInNewContext(code+';this.rows=importedLibrary',context)
  old=context.rows.filter(isTemplate)
  if(old.length!==all.filter(isTarget).length)throw Error('Baseline row count differs')
 }
 const result=project(fs.readFileSync(archive),old)
 const report={source,archiveSha256:sha,considered:old.length,projected:result.replacements.length,rejected:result.rejected}
 if(process.argv.includes('--apply')){
  if(result.rejected.length)throw Error('Projection failures require review before applying')
  let index=0
  for(const r of result.replacements){
   const target=path.join('assets','parts',r.row[6]+'.svg')
   if(!fs.existsSync(target))fs.writeFileSync(target,r.svg)
  }
  writeLibrary('imported-library.js',all.map(r=>isTarget(r)?result.replacements[index++].row:r))
 }
 console.log(JSON.stringify({...report,rejected:report.rejected.slice(0,10)},null,2))
}
if(require.main===module)try{main()}catch(e){console.error(e.message);process.exitCode=1}
module.exports={project,sha}

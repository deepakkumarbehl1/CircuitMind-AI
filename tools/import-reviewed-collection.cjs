// Import identified, locally supplied archives with reviewed license notices.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {loadRows}=require('./import-collections.cjs')
const {importArchive,writeLibrary}=require('./import-physical-archive.cjs')
const sources={
 '50fb714c98e5f823b37381c211ad9e48ccee5181714e20fa7a3df98dbecc489e':
  {name:'GreenShoeGarage Arduino Fritzing parts',url:'https://github.com/GreenShoeGarage/Fritzing-Parts-Modern-Arduino-Boards',license:'CC BY-SA 3.0'},
 '462f8664aca4530c86a5861c5d1953ec11231b7c7477c3c83aebd6616e1f9b7f':
  {name:'OgreTransporter Fritzing parts',url:'https://github.com/OgreTransporter/fritzing-parts-extra',license:'GPL-3.0'},
 '28009341d78bd5f3851bb42accb265381bf77e16015a5793283c9c2050da8300':
  {name:'Seeed Studio Fritzing Parts',url:'https://github.com/Seeed-Studio/fritzing_parts',license:'CC BY-SA 4.0'},
 'abbd6690c09bc5ff2d90ffeec31308f5a8586a4223f60800b70ffa173b56efa2':
  {name:'MatsRobot Fritzing Part Catalogue',url:'https://github.com/MatsRobot/Fritzing_Part_Catalogue',license:'MIT'},
 '809c7fc72ec71b3f803e8aa9a06fa5c00f87552575512218255568b08829028a':
  {name:'MatsRobot Fritzing Part Catalogue',url:'https://github.com/MatsRobot/Fritzing_Part_Catalogue',license:'MIT'}
}
async function main(){
 const file=process.argv.slice(2).find(a=>!a.startsWith('--'))
 if(!file)throw Error('Provide a reviewed local archive.')
 const bytes=fs.readFileSync(file),hash=crypto.createHash('sha256').update(bytes).digest('hex'),source=sources[hash]
 if(!source)throw Error('Archive hash has no reviewed source and license record.')
 const staging=path.resolve('.review/physical/reviewed-'+hash.slice(0,12))
 const existing=loadRows('imported-library.js')
 const prior=[...loadRows('coreLibrary.js','coreLibrary'),...loadRows('adafruitLibrary.js','adafruitLibrary'),
  ...loadRows('kicadPackageLibrary.js','kicadPackageLibrary'),...existing]
 const report=await importArchive(bytes,{sourceName:source.name,sourceUrl:source.url,license:source.license,
  revision:'archive-sha256:'+hash,previousRows:prior,assetsDir:path.join(staging,'assets'),
  checkpointDir:path.join(staging,'checkpoints'),cacheName:'reviewed-v3-'+hash.slice(0,12)})
 const added=report.rows.slice(prior.length)
 fs.mkdirSync(staging,{recursive:true})
 fs.writeFileSync(path.join(staging,'report.json'),JSON.stringify({source,archiveSha256:hash,
  entries:report.entries,added:added.length,duplicates:report.duplicates,rejected:report.rejected},null,2))
 if(process.argv.includes('--apply')&&added.length){
  fs.mkdirSync('assets/parts',{recursive:true})
  for(const row of added)for(const ext of ['svg','png']){
   const name=row[6]+'.'+ext,src=path.join(staging,'assets',name),dst=path.join('assets/parts',name)
   if(fs.existsSync(src)&&!fs.existsSync(dst))fs.copyFileSync(src,dst)
  }
  writeLibrary('imported-library.js',[...existing,...added])
 }
 console.log(JSON.stringify({source:source.name,entries:report.entries,added:added.length,
  duplicates:report.duplicates.length,rejected:report.rejected.length,applied:process.argv.includes('--apply')}))
}
main().catch(e=>{console.error(e.message);process.exitCode=1})

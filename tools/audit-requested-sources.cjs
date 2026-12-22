// Count actual runtime provenance, keeping source collections separate from
// manufacturer names and from records merely reviewed for redistribution.
const fs=require('node:fs'),path=require('node:path')
const {loadRegistry,summarize}=require('./audit-electrical-coverage.cjs')
const sources=[
 ['seeed','Seeed Fritzing','seeed-studio/fritzing_parts'],
 ['dfrobot','DFRobot Fritzing','dfrobot/fritzing-library'],
 ['soldered','Soldered Electronics','solderedelectronics/e-radionica.com-fritzing-library-parts-'],
 ['greenshoe','GreenShoeGarage','greenshoegarage/fritzing-parts-modern-arduino-boards'],
 ['ogre','OgreTransporter','ogretransporter/fritzing-parts-extra'],
 ['mats','MatsRobot','matsrobot/fritzing_part_catalogue'],
 ['wokwi','Wokwi Elements','wokwi/wokwi-elements'],
 ['spark-kicad','SparkFun KiCad','sparkfun/sparkfun-kicad-libraries'],
 ['spark-fritzing','SparkFun Fritzing','sparkfun/fritzing_parts'],
 ['core','Fritzing core','fritzing/fritzing-parts'],
 ['adafruit','Adafruit Fritzing','adafruit/fritzing-library'],
 ['digikey','Digi-Key KiCad','digi-key/digikey-kicad-library'],
 ['digikey-partner','Digi-Key Partner KiCad','digi-key/digikey-partner-kicad-library'],
 ['alternate','Alternate KiCad','dawidcislo/alternate-kicad-library']
]
function sourceKey(url){
 try{
  const u=new URL(url)
  if(u.hostname.toLowerCase()!=='github.com')return null
  const repo=u.pathname.toLowerCase().split('/').filter(Boolean).slice(0,2).join('/').replace(/\.git$/,'')
  return sources.find(s=>s[2]===repo)?.[0]||null
 }catch{return null}
}
function audit(lib){
 const groups=Object.fromEntries(sources.map(([id,name,repository])=>[id,{name,repository,records:0,kinds:{},artwork:{},reviewedElectrical:0}]))
 let other=0
 for(let offset=0;;offset+=500){
  const page=lib.page('',{offset,limit:500})
  for(const p of page.items){
  if(p.profileKind==='footprint-template')continue
  const group=groups[sourceKey(p.source)]
  if(!group){other++;continue}
  group.records++
  const kind=p.profileKind||'unclassified',art=p.assetStatus||'unknown'
  group.kinds[kind]=(group.kinds[kind]||0)+1
  group.artwork[art]=(group.artwork[art]||0)+1
   if(summarize(p)?.status==='verified')group.reviewedElectrical++
  }
  if(offset+500>=page.total)break
 }
 return {scope:'Searchable non-template records by recorded source repository; not unique SKUs or full manufacturer certification.',groups,other}
}
if(require.main===module){
 const result=audit(loadRegistry()),out=process.env.CIRCUITMIND_EVIDENCE_DIR||path.join('.review','requested-source-coverage')
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'coverage.json'),JSON.stringify(result,null,2)+'\n')
 console.log(JSON.stringify(Object.fromEntries(Object.entries(result.groups).map(([id,g])=>[id,g.records]))))
}
module.exports={sourceKey,audit}

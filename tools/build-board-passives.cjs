// Compile only two-terminal passives with explicit values and two mapped
// external nets from pinned manufacturer board files. Active ICs stay unknown.
const fs=require('node:fs'),path=require('node:path')
const {readBoard}=require('./eagle-board-pins.cjs')
const evidence=require('../board-pin-evidence')
const dir=path.join(__dirname,'../competition/verification/visual-usability/board-sources')
function valueOf(name,value){
 const s=String(value||'').trim().replace(/µ|μ/g,'u')
 if(/^R\d+$/.test(name)){
  const m=s.match(/^(\d+(?:\.\d+)?)(k|K|M|Meg|MEG|meg)?(?:Ω|[oO][hH][mM])?$/)
  if(!m)return null
  const multiplier=({k:1e3,K:1e3,M:1e6,meg:1e6}[m[2]]||(/^meg$/i.test(m[2]||'')?1e6:1))
  const n=Number(m[1])*multiplier
  return n>0&&Number.isFinite(n)?{model:'resistor',resistanceOhm:n}:null
 }
 if(/^C\d+$/.test(name)){
  const m=s.match(/^(\d+(?:\.\d+)?)([pnum]?)F$/)
  if(!m)return null
  const n=Number(m[1])*({p:1e-12,n:1e-9,u:1e-6,m:1e-3}[m[2]]||1)
  return n>0&&Number.isFinite(n)?{model:'capacitor',capacitanceF:n}:null
 }
 return null
}
function compile(board,proof){
 if(board.sha256!==proof.sha256)throw Error('Board source hash mismatch: '+proof.variant)
 const nets=new Set(proof.pins.map(p=>p.net).filter(Boolean)),elements=[],excluded=[]
 for(const e of board.elements){
  if(!/^[RC]\d+$/.test(e.name))continue
  const spec=valueOf(e.name,e.value),pair=e.pads.map(p=>p.net)
  if(!spec||pair.length!==2||!pair.every(n=>n&&nets.has(n))||pair[0]===pair[1]){
   excluded.push(e.name);continue
  }
  elements.push({name:e.name,value:e.value,nets:pair,...spec})
 }
 return {name:proof.name,variant:proof.variant,source:proof.source,sha256:proof.sha256,revision:proof.revision,
  license:proof.license,attribution:proof.attribution,
  pins:proof.pins.map(({id,label,net,status})=>({id,label,net,status})),elements,excluded}
}
function build(){
 // Resolve against the same production registry geometry used by Studio.
 const vm=require('node:vm'),context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file})
 const registry=context.window.CircuitMindPhysicalLibrary
 // Every reviewed board map participates automatically. A map without an
 // exact board proof is an error rather than an implicitly trusted model.
 return fs.readdirSync(dir).filter(name=>name.endsWith('-map.json')).sort().map(name=>{
  const config=JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'))
  const proof=evidence.find(e=>e.variant===config.variant)
  if(!proof)throw Error('Missing board proof')
  if(proof.sha256!==config.boardSha256||proof.source!==config.source||proof.revision!==config.revision)throw Error('Board map provenance mismatch: '+name)
  const model=compile(readBoard(fs.readFileSync(path.join(dir,config.boardFile))),proof)
  const part=registry.profiles.find(p=>p.variant===proof.variant&&p.name===proof.name)
  if(!part||!proof.pins.every(p=>part.pads.some(q=>q.id===p.id&&q.label===p.label)))throw Error('Registry pin mapping mismatch: '+name)
  model.geometry={asset:part.asset,w:part.w,h:part.h,
   pads:Array.from(part.pads,p=>[p.id,p.label,p.x,p.y])}
  return model
 })
}
if(require.main===module){
 const output='// Generated from pinned manufacturer board designs; see board-sources for licenses and attribution.\n'+
  '(function(){const models='+JSON.stringify(build(),null,2)+';if(typeof module!==\'undefined\')module.exports=models;else window.CircuitMindBoardPassives=models})()\n'
 const file=path.join(__dirname,'../board-passive-models.js')
 if(process.argv.includes('--write'))fs.writeFileSync(file,output)
 else if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==output)throw Error('Board passive models are stale')
 console.log(JSON.stringify(build().map(b=>({variant:b.variant,modeled:b.elements.length,excluded:b.excluded.length}))))
}
module.exports={valueOf,compile,build}

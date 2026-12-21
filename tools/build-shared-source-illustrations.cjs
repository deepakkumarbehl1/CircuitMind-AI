// Recover only drawings explicitly referenced by a pinned Fritzing part
// whose complete pin mapping already matches the source comparison index.
// These remain shared illustrations, never exact board or electrical proof.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),context={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(context)
for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js',
 'imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js',
 'source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js',
 'package-art-manifest.js','shared-module-art-manifest.js','reference-modules.js','catalog.js'])
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})
const index=JSON.parse(fs.readFileSync(path.join(root,'source-pin-agreement.json'),'utf8'))
const records=new Map(index.records.filter(r=>!r.scope).map(r=>[r.id+'|'+r.variant,r]))
const sources=new Map(index.sources.map(s=>[s.file,s.sha256])),checked=new Map(),out=[]
const lib=context.window.CircuitMindPhysicalLibrary
for(let offset=0;;offset+=500){
 const page=lib.page('',{offset,limit:500})
 for(const p of page.items){
  if(p.assetStatus!=='ambiguous-source-artwork'||p.sourceReview)continue
  const r=records.get(p.id.replace(/^physical:/,'')+'|'+p.variant)
  if(!r||r.signature!==p.sourcePinSignature||!sources.has(r.source)||!/^[a-f0-9]{64}$/.test(r.artwork))continue
  if(!checked.has(r.artwork)){
   const file=path.join(root,'assets','parts',r.artwork+'.svg')
   checked.set(r.artwork,fs.existsSync(file)&&crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')===r.artwork)
  }
  if(checked.get(r.artwork))out.push({id:p.id,variant:p.variant,artwork:r.artwork,signature:r.signature,source:r.source})
 }
 if(offset+500>=page.total)break
}
out.sort((a,b)=>(a.id+'|'+a.variant).localeCompare(b.id+'|'+b.variant,'en'))
const body='// Generated from pinned Fritzing source agreement. Shared illustrations only.\n'+
 'window.CircuitMindSharedSourceIllustrations='+JSON.stringify(out)+'\n'
const target=path.join(root,'shared-source-illustrations.js')
if(process.argv.includes('--write'))fs.writeFileSync(target,body)
else if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==body)throw Error('Shared illustration manifest is stale')
console.log(JSON.stringify({records:out.length,uniqueArtwork:checked.size}))

const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm')
const {DOMParser}=require('@xmldom/xmldom')
const {manufacturerReviews,reviewGeometry}=require('../device-electrical-evidence')
const {summarize}=require('./audit-electrical-coverage.cjs')
const assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),context={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(context)
for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js',
 'imported-library.js','electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js',
 'board-pin-evidence.js','board-power-paths.js','board-layouts.js','board-pullups.js',
 'manufacturer-drawing-geometry.js','drawing-projection.js','source-pin-repairs.js','source-internal-buses.js',
 'source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js',
 'reference-modules.js','catalog.js']){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})
}
const lib=context.window.CircuitMindPhysicalLibrary,results=[]
for(const [id,review] of Object.entries(manufacturerReviews)){
 const p=lib.search(review.name,{limit:100}).find(p=>p.id===id)
 assert.ok(p,id);assert.equal(summarize(p).status,'verified',review.name)
 const bytes=fs.readFileSync(path.join(root,review.asset.slice(1)))
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),path.basename(review.asset,'.svg'))
 const xml=new DOMParser().parseFromString(bytes.toString('utf8'),'image/svg+xml')
 const pads=new Map()
 for(const rect of Array.from(xml.getElementsByTagName('rect'))){
  const title=rect.getElementsByTagName('title')[0],match=title?.textContent.match(/^Pad (\d+)$/)
  if(!match)continue
  pads.set(match[1],[Number(rect.getAttribute('x'))+Number(rect.getAttribute('width'))/2,
   Number(rect.getAttribute('y'))+Number(rect.getAttribute('height'))/2])
 }
 assert.equal(pads.size,review.geometry.count)
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 for(const [a,pa] of pads)for(const [b,pb] of pads){
  const x=p.pads.find(q=>q.id===a),y=p.pads.find(q=>q.id===b)
  assert.ok(x&&y)
  const projected=distance([x.x*p.widthMM/p.w,x.y*p.heightMM/p.h],[y.x*p.widthMM/p.w,y.y*p.heightMM/p.h])
  assert.ok(Math.abs(projected-distance(pa,pb))<.02,review.name+' pad '+a+'/'+b)
 }
 results.push({name:p.name,variant:p.variant,source:review.source,artworkSha256:path.basename(review.asset,'.svg'),
  pads:pads.size,geometry:reviewGeometry(p,review.geometry),scope:'generated package terminal projection'})
}
console.log(JSON.stringify({verified:results.length,results},null,2))

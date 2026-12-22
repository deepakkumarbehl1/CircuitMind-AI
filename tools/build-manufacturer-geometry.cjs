const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path')
const {unzipSync,strFromU8}=require('fflate'),{fritzing}=require('../physical-assets')
const {sha256}=require('./build-manufacturer-drawings.cjs')
const archive=process.argv[2]||'.review/physical/adafruit.zip',bytes=fs.readFileSync(archive)
if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha256)throw Error('Unpinned archive')
const entries=unzipSync(bytes,{filter:f=>f.originalSize<2500000&&/\.fzpz$/i.test(f.name)})
const manifest=require('../manufacturer-drawing-evidence.json')
const audit=process.argv.includes('--audit')
const variants=audit?manifest.records.map(r=>r.variant):JSON.parse(fs.readFileSync('manufacturer-geometry-review.json','utf8').replace(/^\uFEFF/,''))
const records=variants.map(variant=>{
 const r=manifest.records.find(r=>r.variant===variant)
 if(!r)throw Error('Missing source record '+variant)
 const name=decodeURIComponent(r.source.split('/parts/')[1])
 const entry=Object.keys(entries).find(k=>k.endsWith('/parts/'+name))
 if(!entry)throw Error('Missing pinned part '+name)
 const nested=unzipSync(entries[entry],{filter:f=>f.originalSize<2500000&&/\.(fzp|svg)$/i.test(f.name)})
 const keys=Object.keys(nested),part=keys.find(k=>/\.fzp$/i.test(k)),art=keys.find(k=>/breadboard.*\.svg$/i.test(k))
 const parsed=fritzing(strFromU8(nested[part]),strFromU8(nested[art]))
 if(parsed.moduleId!==variant||parsed.name!==r.title||parsed.asset.hash!==r.artwork)throw Error('Identity mismatch')
 const iw=parsed.widthMM&&parsed.heightMM?parsed.widthMM:parsed.w
 const ih=parsed.widthMM&&parsed.heightMM?parsed.heightMM:parsed.h
 const scale=Math.min(iw/parsed.w,ih/parsed.h),ox=(iw-parsed.w*scale)/2,oy=(ih-parsed.h*scale)/2
 return {variant,name:r.title,artwork:r.artwork,source:r.source,aspect:iw/ih,
  pins:parsed.pads.map(p=>[p.id,p.label,+((ox+p.x*scale)/iw).toFixed(8),+((oy+p.y*scale)/ih).toFixed(8)])}
})
const output='// Generated from the pinned Adafruit drawing archive.\n(function(root){const data='+JSON.stringify(records)+';if(typeof module!=="undefined")module.exports=data;else root.CircuitMindDrawingGeometry=data})(typeof window!=="undefined"?window:globalThis)\n'
if(audit){
 const {byVariant}=require('./load-runtime-registry.cjs'),{project}=require('../drawing-projection')
 const differences=[];let compared=0
 for(const r of records){const p=byVariant.get(r.variant);if(!p||p.name!==r.name||p.asset!=='/assets/parts/'+r.artwork+'.svg')continue
  const projected=project(r,p.pads,p.w,p.h);if(!projected){differences.push({variant:r.variant,name:r.name,reason:'pin-identity'});continue}
  compared++;const max=Math.max(...projected.map((q,i)=>Math.hypot(q.x-p.pads[i].x,q.y-p.pads[i].y)))
  if(max>0.25)differences.push({variant:r.variant,name:r.name,maxCanvasDistance:+max.toFixed(3)})
 }
 fs.mkdirSync('.review/drawing-projection',{recursive:true});fs.writeFileSync('.review/drawing-projection/audit.json',JSON.stringify({compared,differences},null,2)+'\n')
 console.log(JSON.stringify({compared,differences:differences.length}));process.exit(0)
}
const target='manufacturer-drawing-geometry.js'
if(process.argv.includes('--write'))fs.writeFileSync(target,output)
else if(fs.readFileSync(target,'utf8')!==output)throw Error('Stale drawing geometry')
console.log(JSON.stringify({records:records.length}))

// Bulk compile the pinned Fritzing core. No extraction onto paths provided by the archive.
const fs=require('node:fs'),{unzipSync,strFromU8}=require('fflate'),{Resvg}=require('@resvg/resvg-js')
const {fritzing}=require('../physical-assets')
const path=require('node:path'),crypto=require('node:crypto')
const {load}=require('./sources')
const {create}=require('./import-cache.cjs')
const base='https://raw.githubusercontent.com/fritzing/fritzing-parts/27535f2fd02097be9bed229b75aa8e9be282a4a0/'
const out='assets/parts',failed=[],hashes=new Set()
fs.mkdirSync(out,{recursive:true})
async function compile(id,source,width,flags={}){
 const {url,svgURL,fzp,svg}=source
 if(/all rights reserved|noncommercial|non-commercial|CC-BY-NC|no derivatives/i.test(fzp+svg))throw Error('Needs license review')
 const p=fritzing(fzp,svg)
 const {content,hash}=p.asset
 if(!hashes.has(hash)){
  const normalized=content.replace(/<svg\b[^>]+>/,s=>s.replace(/ (width|height)="[^"]*"/g,'').replace('>', ' width="'+(p.w*112/Math.max(p.w,p.h))+'" height="'+(p.h*112/Math.max(p.w,p.h))+'">'))
  const render=new Resvg(normalized,{font:{loadSystemFonts:false}})
  if(render.width>150||render.height>150||render.width<2||render.height<2)throw Error('Unsupported aspect ratio')
  const thumb=render.render()
  if(!thumb.pixels.some((v,i)=>i%4===3&&v>80))throw Error('Empty graphic')
  fs.writeFileSync(path.join(out,hash+'.png'),thumb.asPng())
  fs.writeFileSync(path.join(out,hash+'.svg'),content)
  hashes.add(hash)
 }
 const factor=width/p.w,round=v=>+v.toFixed(3)
 const pads=p.pads.map(a=>({...a,x:round(a.x*factor),y:round(a.y*factor)}))
 if(new Set(pads.map(a=>[a.x,a.y].join())).size!==pads.length)throw Error('Coincident terminals')
 return {...p,id,source:url,artSource:svgURL||url,license:'CC BY-SA 3.0',asset:'assets/parts/'+hash+'.svg',thumbnail:'assets/parts/'+hash+'.png',
  w:width,h:round(p.h*factor),pads,type:'module',status:'Library map · ratings unverified',...flags}
}
function save(name,rows){
 fs.writeFileSync(name+'.js','// Derived breadboard data, CC BY-SA 3.0. See ASSET_CREDITS.md\nconst '+name+'='+JSON.stringify(rows)+'\n')
}
async function bulk(){
 const data=unzipSync(fs.readFileSync('.review/physical/core.zip'),{filter:f=>f.originalSize<2000000&&/^[^/]+\/(core\/[^/]+\.fzp|svg\/core\/breadboard\/[^/]+\.svg)$/i.test(f.name)})
 const source=new Map(Object.entries(data).map(([key,bytes])=>[key.slice(key.indexOf('/')+1),bytes]))
 let previous=[];try{const text=fs.readFileSync('coreLibrary.js','utf8'),m=text.match(/const coreLibrary=(\[[\s\S]*\])/);if(m)previous=JSON.parse(m[1])}catch{}
 const rows=[...previous],seen=new Set(previous.map(r=>r[5])),cache=create('core'),started=Date.now()
 for(const [file,bytes] of source){
  if(!file.startsWith('core/'))continue
  if(cache.has(file))continue
  try{
   const fzp=strFromU8(bytes),image=fzp.match(/<breadboardView[^>]*>[\s\S]*?image=['"]([^'"]+)['"]/)?.[1]
   if(!image||!source.has('svg/core/'+image))throw Error('No paired breadboard')
   const svg=strFromU8(source.get('svg/core/'+image)),url=base+encodeURI(file),svgURL=base+'svg/core/'+encodeURI(image)
   const key=crypto.createHash('sha256').update(fzp+svg).digest('hex').slice(0,20)
   const p=await compile('fz-'+key,{url,svgURL,fzp,svg},200)
   if(!p.moduleId||seen.has(p.moduleId))throw Error('Duplicate or missing module')
   const props=[...fzp.matchAll(/<property\b[^>]*name="(family|part number|package|variant|resistance|capacitance)"[^>]*>([^<]+)</gi)].map(m=>m[2].trim().slice(0,55))
   const ratio=Math.min(1,300/p.h),round=n=>+n.toFixed(2)
   rows.push([key,p.name,file.slice(5),image.slice(11),p.author,p.moduleId,p.asset.slice(13,-4),round(p.w*ratio),round(p.h*ratio),
    p.pads.map(t=>[t.id,t.label,round(t.x*ratio),round(t.y*ratio)]),p.internal,p.widthMM,p.heightMM,props,p.revision])
   seen.add(p.moduleId)
   cache.mark(file,{status:'imported',moduleId:p.moduleId,sourceHash:key})
  }catch(err){failed.push([file,err.message.slice(0,100)]);cache.mark(file,{status:'rejected',reason:err.message.slice(0,100)})}
 }
 if(!rows.length)throw Error('No importable components')
 fs.writeFileSync('.review/physical/skipped.json',JSON.stringify(failed))
 save('coreLibrary',rows)
 console.log({imported:rows.length,skipped:failed.length,graphics:new Set(rows.map(r=>r[6])).size,pads:rows.reduce((n,r)=>n+r[9].length,0),seconds:((Date.now()-started)/1000).toFixed(1),resumable:true})
}
if(require.main===module)bulk()
module.exports={compile,save,load}

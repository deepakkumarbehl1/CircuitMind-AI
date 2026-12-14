// Import Adafruit's pinned CC BY-SA Fritzing parts through the shared parser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{fritzing}=require('../physical-assets')
const {create,mapLimit}=require('./import-cache.cjs')
const root='Fritzing-Library-177b43989c4e827ac2f1cb4581ed4ea3efc07ac6/'
const out='assets/parts';fs.mkdirSync(out,{recursive:true})
const archive=unzipSync(fs.readFileSync('.review/physical/adafruit.zip'),{filter:f=>f.originalSize<2000000})
let previous=[];try{const text=fs.readFileSync('adafruitLibrary.js','utf8'),m=text.match(/const adafruitLibrary=(\[[\s\S]*\])/);if(m)previous=JSON.parse(m[1])}catch{}
const rows=[...previous],failed=[],seen=new Set(previous.map(r=>r[5])),assets=new Set(),cache=create('adafruit'),started=Date.now(),entries=Object.entries(archive).filter(([name])=>/\.fzpz$/i.test(name))
async function one(pair){const [name,bytes]=pair;if(cache.has(name))return null
 try{
  const nested=unzipSync(bytes,{filter:f=>f.originalSize<2000000}),keys=Object.keys(nested)
  const fzpKey=keys.find(k=>/\.fzp$/i.test(k)),svgKey=keys.find(k=>/breadboard.*\.svg$/i.test(k))||keys.find(k=>/\.svg$/i.test(k))
  if(!fzpKey||!svgKey)throw Error('missing FZP/SVG')
  const fzp=strFromU8(nested[fzpKey]),svg=strFromU8(nested[svgKey]),p=fritzing(fzp,svg),hash=p.asset.hash
  if(!assets.has(hash)&&!cache.asset(hash)&&!fs.existsSync(path.join(out,hash+'.svg'))){fs.writeFileSync(path.join(out,hash+'.svg'),p.asset.content);assets.add(hash);cache.remember(hash)}
  const key=crypto.createHash('sha256').update(name).digest('hex').slice(0,20),moduleId=p.moduleId||name.split('/').pop().replace(/\.fzpz$/i,''),nameOnly=p.name||moduleId
  if(seen.has(moduleId))return null;seen.add(moduleId)
  const row=[key,nameOnly,name,svgKey,p.author,moduleId,hash,200,Math.round(p.h*200/p.w),p.pads.map(a=>[a.id,a.label,Math.round(a.x*200/p.w),Math.round(a.y*200/p.w)]),p.internal,p.widthMM,p.heightMM,[],p.revision];cache.mark(name,{status:'imported',moduleId});return row
 }catch(e){cache.mark(name,{status:'rejected',reason:String(e.message).slice(0,100)});return {failed:[name,String(e.message).slice(0,100)]}}
}
;(async()=>{const results=await mapLimit(entries,4,one);for(const r of results)if(r?.failed)failed.push(r.failed);else if(r)rows.push(r)
fs.writeFileSync('adafruitLibrary.js','// Adafruit Fritzing Library, CC BY-SA 3.0, pinned commit 177b43989c4e827ac2f1cb4581ed4ea3efc07ac6\nconst adafruitLibrary='+JSON.stringify(rows)+'\n')
fs.writeFileSync('.review/physical/adafruit-skipped.json',JSON.stringify(failed))
console.log({imported:rows.length,duplicates:entries.length-rows.length-failed.length,rejected:failed.length,graphics:assets.size,pads:rows.reduce((n,r)=>n+r[9].length,0),seconds:((Date.now()-started)/1000).toFixed(1),resumable:true})})()

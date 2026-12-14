// Import Adafruit's pinned CC BY-SA Fritzing parts through the shared parser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{fritzing}=require('../physical-assets')
const root='Fritzing-Library-177b43989c4e827ac2f1cb4581ed4ea3efc07ac6/'
const out='assets/parts';fs.mkdirSync(out,{recursive:true})
const archive=unzipSync(fs.readFileSync('.review/physical/adafruit.zip'),{filter:f=>f.originalSize<2000000})
const rows=[],failed=[],seen=new Set(),assets=new Set()
for(const [name,bytes] of Object.entries(archive)){
 if(!/\.fzpz$/i.test(name))continue
 try{
  const nested=unzipSync(bytes,{filter:f=>f.originalSize<2000000}),keys=Object.keys(nested)
  const fzpKey=keys.find(k=>/\.fzp$/i.test(k)),svgKey=keys.find(k=>/breadboard.*\.svg$/i.test(k))||keys.find(k=>/\.svg$/i.test(k))
  if(!fzpKey||!svgKey)throw Error('missing FZP/SVG')
  const fzp=strFromU8(nested[fzpKey]),svg=strFromU8(nested[svgKey]),p=fritzing(fzp,svg),hash=p.asset.hash
  if(!assets.has(hash)){fs.writeFileSync(path.join(out,hash+'.svg'),p.asset.content);assets.add(hash)}
  const key=crypto.createHash('sha256').update(name).digest('hex').slice(0,20),moduleId=p.moduleId||name.split('/').pop().replace(/\.fzpz$/i,''),nameOnly=p.name||moduleId
  if(seen.has(moduleId))continue;seen.add(moduleId)
  rows.push([key,nameOnly,name,svgKey,p.author,moduleId,hash,200,Math.round(p.h*200/p.w),p.pads.map(a=>[a.id,a.label,Math.round(a.x*200/p.w),Math.round(a.y*200/p.w)]),p.internal,p.widthMM,p.heightMM,[],p.revision])
 }catch(e){failed.push([name,String(e.message).slice(0,100)])}
}
fs.writeFileSync('adafruitLibrary.js','// Adafruit Fritzing Library, CC BY-SA 3.0, pinned commit 177b43989c4e827ac2f1cb4581ed4ea3efc07ac6\nconst adafruitLibrary='+JSON.stringify(rows)+'\n')
fs.writeFileSync('.review/physical/adafruit-skipped.json',JSON.stringify(failed))
console.log({imported:rows.length,skipped:failed.length,graphics:assets.size,pads:rows.reduce((n,r)=>n+r[9].length,0)})

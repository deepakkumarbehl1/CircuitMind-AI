#!/usr/bin/env node
/*
 * Universal offline archive adapter.
 *
 * It accepts a supplied Fritzing (.fzp/.fzpz), KiCad footprint (.kicad_mod),
 * mixed ZIP archive or extracted library directory and emits the same tuples consumed by
 * catalog.js.  It never fetches a repository and never treats an unpaired
 * graphic or schematic-only record as a physical component.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate')
const {Resvg}=require('@resvg/resvg-js')
const {fritzing}=require('../physical-assets')
const {parseFootprint}=require('../kicad-footprint')
const {create,mapLimit}=require('./import-cache.cjs')

const MAX_ARCHIVE=256*1024*1024,MAX_ENTRY=8*1024*1024,MAX_ENTRIES=100000
const safeName=name=>typeof name==='string'&&name.length>0&&name.length<512&&!name.includes('\0')&&!/(^|[\\/])\.\.([\\/]|$)/.test(name)&&!path.isAbsolute(name)
function safeEntryList(entries,options={}){
 if(entries.length>MAX_ENTRIES)throw Error('Archive contains too many entries.')
 let total=0,rejected=[]
 const accepted=[]
 for(const [name,raw] of entries){
  if(!safeName(name))throw Error('Archive contains an unsafe entry.')
  const bytes=Buffer.isBuffer(raw)?raw:Buffer.from(raw)
  if(bytes.length>MAX_ENTRY&&!/\.(?:zip|fzbz)$/i.test(name)){
   if(options.skipOversize){rejected.push({entry:name,reason:'Archive entry exceeds the bounded import limit.'});continue}
   throw Error('Archive entry exceeds the bounded import limit.')
  }
  total+=bytes.length
  if(total>MAX_ARCHIVE)throw Error('Archive exceeds the bounded import limit.')
  accepted.push([name,bytes])
 }
 return options.withRejections?{entries:accepted,rejected}:accepted
}
function readArchiveEntries(buffer){
 if(!(Buffer.isBuffer(buffer)||buffer instanceof Uint8Array)||buffer.length>MAX_ARCHIVE)throw Error('Archive exceeds the bounded import limit.')
 if(!Buffer.isBuffer(buffer))buffer=Buffer.from(buffer)
 let files,oversized=[],expandedBytes=0
 try{files=unzipSync(buffer,{filter:entry=>{if(entry.originalSize>MAX_ENTRY&&!/\.(?:zip|fzbz)$/i.test(entry.name)){oversized.push({entry:entry.name,reason:'Archive entry exceeds the bounded import limit.'});return false}expandedBytes+=entry.originalSize;if(expandedBytes>MAX_ARCHIVE)throw Error('Archive exceeds the bounded import limit.');return true}})}catch(error){if(String(error.message).includes('bounded import limit'))throw error;throw Error('Malformed or unsupported ZIP archive.')}
 const result=safeEntryList(Object.entries(files),{skipOversize:true,withRejections:true})
 return {entries:result.entries,rejected:[...oversized,...result.rejected]}
}
function safeArchiveEntries(buffer){
 return readArchiveEntries(buffer).entries
}
function expandNestedCollections(entries,depth=0,prefix='',budget={bytes:0}){
 const expanded=[],rejected=[]
 for(const [name,bytes] of entries){
  const qualified=prefix?prefix+'/'+name:name
  if(/\.(?:zip|fzbz)$/i.test(name)&&depth<3){
   try{const nested=readArchiveEntries(bytes);budget.bytes+=nested.entries.reduce((n,[,b])=>n+b.length,0);if(budget.bytes>MAX_ARCHIVE)throw Error('Nested archives exceed the bounded import limit.');const result=expandNestedCollections(nested.entries,depth+1,qualified,budget);expanded.push(...result.entries);rejected.push(...nested.rejected,...result.rejected)}
   catch(error){rejected.push({entry:qualified,reason:'Nested archive rejected: '+String(error.message||error).slice(0,160)})}
  }else expanded.push([qualified,bytes])
 }
 return {entries:expanded,rejected}
}
function readDirectoryEntries(root){
 const base=path.resolve(root),out=[],stack=[base]
 let rejected=[]
 while(stack.length){
  const current=stack.pop()
  for(const entry of fs.readdirSync(current,{withFileTypes:true})){
   const absolute=path.join(current,entry.name),relative=path.relative(base,absolute).split(path.sep).join('/')
   if(entry.isSymbolicLink())continue
   if(entry.isDirectory()){stack.push(absolute);continue}
   if(!/\.(?:fzp|fzpz|svg|kicad_mod)$/i.test(entry.name))continue
   const bytes=fs.readFileSync(absolute)
   if(bytes.length>MAX_ENTRY){rejected.push({entry:relative,reason:'Archive entry exceeds the bounded import limit.'});continue}
   out.push([relative,bytes])
  }
 }
 const result=safeEntryList(out,{skipOversize:true,withRejections:true})
 return {entries:result.entries,rejected:[...rejected,...result.rejected]}
}
function collectDirectoryEntries(root){return readDirectoryEntries(root).entries}
const digestEntries=entries=>digest(Buffer.concat(entries.slice().sort((a,b)=>a[0].localeCompare(b[0])).flatMap(([name,bytes])=>[Buffer.from(name),Buffer.from([0]),bytes])) )
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex')
const cleanText=value=>String(value||'').replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,160)
function packageSvg(p){
 const title=String(p.name).replace(/[<>&"']/g,'')
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+p.w+' '+p.h+'"><title>'+title+'</title><rect x="2" y="2" width="'+Math.max(1,p.w-4)+'" height="'+Math.max(1,p.h-4)+'" rx="5" fill="#263746" stroke="#d0a86e"/>'+p.pads.map(a=>'<circle cx="'+a.x+'" cy="'+a.y+'" r="4" fill="#e6b86e"><title>Pad '+String(a.label).replace(/[<>&"']/g,'')+'</title></circle>').join('')+'</svg>'
}
function tuple({identity,name,file,author,hash,w,h,pads,internal=[],props=[],revision,sourceName,sourceRef,license}){
 return [identity.slice(0,20),cleanText(name),file,sourceRef||sourceName,cleanText(author)||sourceName,identity,hash,w,h,pads.map(a=>[String(a.id),cleanText(a.label||a.id),Number(a.x),Number(a.y)]),internal,null,null,props.map(cleanText),revision||null,license||null]
}
function writeAsset(assetDir,hash,svg,makePng=true){
 fs.mkdirSync(assetDir,{recursive:true})
 const svgPath=path.join(assetDir,hash+'.svg')
 if(!fs.existsSync(svgPath))fs.writeFileSync(svgPath,svg)
 if(makePng){
  const pngPath=path.join(assetDir,hash+'.png')
  if(!fs.existsSync(pngPath)){
   // Keep untrusted source viewBoxes from allocating an unbounded thumbnail.
   const thumbnailSvg=svg.replace(/<svg\b([^>]*)>/i,(full,attrs)=>'<svg'+attrs.replace(/\s(?:width|height)="[^"]*"/gi,'')+' width="512" height="512">')
   const render=new Resvg(thumbnailSvg,{font:{loadSystemFonts:false}})
   fs.writeFileSync(pngPath,render.render().asPng())
  }
 }
}
function writeLibrary(file,rows,variable='importedLibrary'){
 if(!/^[A-Za-z_$][\w$]*$/.test(variable))throw Error('Invalid library variable.')
 const target=path.resolve(file),tmp=target+'.tmp-'+process.pid
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(tmp,'// Generated from a licensed local physical archive. Preserve source and license metadata.\nconst '+variable+'='+JSON.stringify(rows)+'\n')
 fs.renameSync(tmp,target)
 return target
}
function resolveFritzing(entries,entryName,raw){
 let fzp=raw,svg=null,svgName=null
 const image=raw.match(/<breadboardView[^>]*\bimage=['"]([^'"]+)['"]/i)?.[1]||raw.match(/<breadboardView[^>]*>[\s\S]*?\bimage=['"]([^'"]+)['"]/i)?.[1]
 if(image){
  const wanted=path.posix.normalize(image).replace(/^\.?\//,'')
  const base=path.posix.basename(wanted),flat='svg.'+wanted.replaceAll('/','.')
  const matches=entries.filter(([name])=>{
   const leaf=path.posix.basename(name)
   return name===wanted||name.endsWith('/'+wanted)||leaf===flat||(wanted.startsWith('breadboard/')&&leaf===base&&name.includes('/breadboard/'))
  })
  const parent=path.posix.dirname(entryName),scoped=matches.filter(([name])=>path.posix.dirname(name)===parent)
  const found=scoped.length===1?scoped[0]:matches.length===1?matches[0]:null
  if(found){svgName=found[0];svg=strFromU8(found[1])}
 }
 return {fzp,svg,svgName,entryName}
}
async function importArchive(input,options={}){
 let entries,preRejected=[]
 if(typeof input==='string'&&fs.statSync(input).isDirectory()){const result=readDirectoryEntries(input);entries=result.entries;preRejected=result.rejected}
 else {const buffer=Buffer.isBuffer(input)?input:fs.readFileSync(input);const result=readArchiveEntries(buffer);const expanded=expandNestedCollections(result.entries);entries=expanded.entries;preRejected=[...result.rejected,...expanded.rejected]}
 const sourceName=options.sourceName||'Local physical archive',sourceRef=options.sourceUrl||sourceName,license=options.license||(/kicad/i.test(sourceName)?'CC BY-SA 4.0 with KiCad exception':'CC BY-SA 3.0'),revision=options.revision||null
 const archiveHash=digestEntries(entries),cacheName=(options.cacheName||'universal-physical-'+archiveHash.slice(0,12))+'-mapping-v4'
 const checkpointDir=options.checkpointDir||path.resolve('.review','physical'),cache=create(cacheName,{directory:checkpointDir})
 const assetDir=options.assetsDir||path.resolve('assets','parts'),oldRows=Array.isArray(options.previousRows)?options.previousRows.slice():[]
 const rows=[...oldRows],rejected=[...preRejected],duplicates=[],existing=new Set(rows.map(r=>String(r[5]||r[1]||r[0]))),seen=new Set(existing)
 // A reviewed subset still resolves artwork against the complete source archive.
 const included=options.includeEntries?new Set(options.includeEntries):null
 const candidates=entries.filter(([name])=>(/\.kicad_mod$/i.test(name)||/\.fzp(?:z)?$/i.test(name))&&(!included||included.has(name)))
 const worker=async([name,bytes])=>{
  const key=name+'@'+digest(bytes)
  if(cache.has(key)){
   const saved=cache.state.completed[key]
   if(saved?.status==='rejected'){rejected.push({entry:name,reason:saved.reason});return null}
   if(saved?.status==='duplicate'){duplicates.push({entry:name,identity:saved.identity,reason:'duplicate component identity'});return null}
   return saved?.row?{row:saved.row,reused:true}:null
  }
  try{
   let result
   if(/\.kicad_mod$/i.test(name)){
    const p=parseFootprint(strFromU8(bytes),path.basename(name,'.kicad_mod')),svg=packageSvg(p),hash=digest(svg)
    if(options.writeAssets!==false)writeAsset(assetDir,hash,svg,true)
    const identity=path.basename(name,'.kicad_mod')
    result={row:tuple({identity,name:p.name,file:name,author:'KiCad community',hash,w:p.w,h:p.h,pads:p.pads,revision,sourceName,sourceRef,license})}
   }else{
    let fzpBytes=bytes,innerEntries=entries
    if(/\.fzpz$/i.test(name)){innerEntries=safeArchiveEntries(bytes);const f=innerEntries.find(([n])=>/\.fzp$/i.test(n));if(!f)throw Error('FZPZ has no part metadata.');fzpBytes=f[1]}
    const context=resolveFritzing(innerEntries,name,strFromU8(fzpBytes)),svg=context.svg
    if(!svg)throw Error('FZP metadata has no paired breadboard SVG.')
    const p=fritzing(context.fzp,svg),hash=p.asset.hash
    if(options.writeAssets!==false)writeAsset(assetDir,hash,p.asset.content,true)
    const identity=p.moduleId||name
    result={row:tuple({identity,name:p.name,file:name,author:p.author,hash,w:p.w,h:p.h,pads:p.pads,internal:p.internal,props:[p.widthMM&&p.widthMM+' mm',p.heightMM&&p.heightMM+' mm'],revision:p.revision||revision,sourceName,sourceRef,license})}
   }
   const identity=String(result.row[5])
   if(seen.has(identity)){duplicates.push({entry:name,identity,reason:'duplicate component identity'});cache.mark(key,{status:'duplicate',identity});return null}
   seen.add(identity);cache.mark(key,{status:'imported',identity,row:result.row});return result
  }catch(error){const reason=String(error.message||error).slice(0,180);rejected.push({entry:name,reason});cache.mark(key,{status:'rejected',reason});return null}
 }
 const results=await mapLimit(candidates,Math.max(1,Math.min(8,Number(options.concurrency)||4)),worker)
 for(const item of results)if(item?.row&&(!item.reused||!existing.has(String(item.row[5]||item.row[1]||item.row[0]))))rows.push(item.row)
 const report={schemaVersion:1,source:sourceName,revision,archiveHash,entries:candidates.length,imported:rows.length-oldRows.length,reused:results.filter(x=>x?.reused).length,rejected,duplicates,rows,assetDirectory:assetDir,checkpoint:cacheName}
 if(options.outputFile){const file=path.resolve(options.outputFile),tmp=file+'.tmp-'+process.pid;fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(tmp,JSON.stringify(report,null,2));fs.renameSync(tmp,file)}
 if(options.libraryFile)writeLibrary(options.libraryFile,rows,options.libraryVariable||'importedLibrary')
 return report
}
if(require.main===module){
 const file=process.argv[2];if(!file)throw Error('Usage: node tools/import-physical-archive.cjs <archive.zip> [source] [revision]')
 importArchive(file,{sourceName:process.argv[3]||path.basename(file),revision:process.argv[4]||null,libraryFile:process.argv[5]||null,sourceUrl:process.argv[6]||null}).then(report=>console.log(JSON.stringify({...report,rows:report.rows.length},null,2))).catch(error=>{console.error(error.message);process.exitCode=1})
}
module.exports={importArchive,safeArchiveEntries,collectDirectoryEntries,packageSvg,writeLibrary,readArchiveEntries,expandNestedCollections}

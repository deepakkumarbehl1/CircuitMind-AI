#!/usr/bin/env node
/* Run the same universal archive adapter over every source supplied locally. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto')
const {importArchive,writeLibrary,readArchiveEntries,expandNestedCollections,collectDirectoryEntries}=require('./import-physical-archive.cjs')
const {sourceManifest}=require('./sources')

function loadRows(file,variable='importedLibrary'){
 if(!fs.existsSync(file))return []
 try{const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(file,'utf8')+';this.value=typeof '+variable+'!=="undefined"?'+variable+':[]',context,{timeout:30000});return Array.isArray(context.value)?context.value:[]}catch{return []}
}
function sourceInput(root,source){
 const names=[source.id,source.archive].filter(Boolean)
 for(const name of names){for(const candidate of [path.join(root,name),path.join(root,name+'.zip')])if(fs.existsSync(candidate))return candidate}
 return null
}
function walk(root){
 const out=[],skip=new Set(['.git','node_modules','.arduino-data','CircuitMind-AI.arduino-data'])
 const visit=dir=>{let entries=[];try{entries=fs.readdirSync(dir,{withFileTypes:true})}catch{return};for(const entry of entries){if(skip.has(entry.name))continue;const absolute=path.join(dir,entry.name);if(entry.isSymbolicLink())continue;if(entry.isDirectory())visit(absolute);else if(/\.zip$/i.test(entry.name))out.push(absolute)}}
 visit(path.resolve(root));return out
}
function contentDescriptor(input){
 let entries=[]
 try{if(fs.statSync(input).isDirectory())entries=collectDirectoryEntries(input);else{const result=readArchiveEntries(fs.readFileSync(input));entries=expandNestedCollections(result.entries).entries}}catch{return {candidateCount:0,sourceName:'Unverified local collection',license:'UNVERIFIED: source license not detected',contentHash:null}}
 const candidates=entries.filter(([name])=>/\.(?:fzp|fzpz|kicad_mod)$/i.test(name)),texts=entries.filter(([name])=>/(?:^|\/)(?:readme|license|copying|package)\b/i.test(name)).slice(0,8).map(([,bytes])=>bytes.toString('utf8',0,32768)).join('\n').toLowerCase()
 const matches=[['sparkfun','SparkFun'],['seeed','Seeed Studio'],['adafruit','Adafruit'],['fritzing','Fritzing'],['kicad','KiCad'],['digikey','DigiKey'],['arduino','Arduino'],['dfrobot','DFRobot']].filter(([needle])=>texts.includes(needle)||entries.some(([name])=>name.toLowerCase().includes(needle)))
 const names=[...new Set(matches.map(([,label])=>label))]
 const license=texts.includes('creative commons attribution-sharealike')||texts.includes('cc by-sa')?'CC BY-SA (detected; verify exact terms)':texts.includes('gnu lesser general public license')||texts.includes('lgpl')?'LGPL (detected; verify exact terms)':'UNVERIFIED: source license not detected'
 const hash=crypto.createHash('sha256').update(Buffer.concat(entries.slice().sort((a,b)=>a[0].localeCompare(b[0])).flatMap(([name,bytes])=>[Buffer.from(name),Buffer.from([0]),Buffer.from(bytes)]))).digest('hex')
 return {candidateCount:candidates.length,sourceName:names.length?names.join(' / ')+' local collection':'Local component collection '+hash.slice(0,12),license,contentHash:hash}
}
function discoverSources(roots=[]){
 const seen=new Set(),found=[]
 for(const root of roots){const inputs=[];try{if(fs.statSync(root).isDirectory()){const rootDescriptor=contentDescriptor(root);if(rootDescriptor.candidateCount)inputs.push(root)}}catch{};inputs.push(...walk(root));for(const input of inputs){const descriptor=contentDescriptor(input);if(!descriptor.candidateCount||seen.has(descriptor.contentHash))continue;seen.add(descriptor.contentHash);found.push({id:'local-'+descriptor.contentHash.slice(0,16),name:descriptor.sourceName,archive:input,license:descriptor.license,revision:null,repository:null,contentHash:descriptor.contentHash,candidateCount:descriptor.candidateCount})}}
 return found
}
async function importCollections(options={}){
 const root=path.resolve(options.root||path.join('.review','physical','sources')),rootPresent=fs.existsSync(root)
 const libraryFile=path.resolve(options.libraryFile||'imported-library.js'),checkpointDir=path.resolve(options.checkpointDir||path.join('.review','physical','collection-checkpoints')),assetsDir=path.resolve(options.assetsDir||'assets/parts')
 let rows=loadRows(libraryFile),reports=[],pending=[]
 const manifest=options.discoverRoots?discoverSources(options.discoverRoots):options.manifest||sourceManifest
 for(const source of manifest){
  if(!options.discoverRoots&&!rootPresent){pending.push({id:source.id,name:source.name,status:'unavailable',reason:'local source directory is absent',repository:source.repository||null});continue}
  const input=options.discoverRoots?source.archive:sourceInput(root,source)
  if(!input){pending.push({id:source.id,name:source.name,status:'unavailable',reason:'no local archive or extracted directory supplied',repository:source.repository||null});continue}
  const report=await importArchive(input,{sourceName:source.name,sourceUrl:source.repository||source.archive||null,revision:source.revision||null,license:source.license||'UNVERIFIED: source license not detected',previousRows:rows,assetsDir,checkpointDir,cacheName:'collection-'+source.id})
  rows=report.rows
  reports.push({id:source.id,name:source.name,input,revision:source.revision||null,imported:report.imported,reused:report.reused,rejected:report.rejected.length,rejectedReasons:report.rejected,duplicates:report.duplicates.length,duplicateReasons:report.duplicates,checkpoint:report.checkpoint})
 }
 if(reports.length||options.writeEmpty)writeLibrary(libraryFile,rows,options.libraryVariable||'importedLibrary')
 const result={schemaVersion:1,root,sources:reports,pending,libraryFile,totals:{imported:reports.reduce((n,r)=>n+r.imported,0),reused:reports.reduce((n,r)=>n+r.reused,0),rejected:reports.reduce((n,r)=>n+r.rejected,0),duplicates:reports.reduce((n,r)=>n+r.duplicates,0)},totalDefinitions:rows.length}
 const reportFile=path.resolve(options.reportFile||path.join('.review','physical','collection-import-report.json')),tmp=reportFile+'.tmp-'+process.pid
 fs.mkdirSync(path.dirname(reportFile),{recursive:true});fs.writeFileSync(tmp,JSON.stringify(result,null,2));fs.renameSync(tmp,reportFile)
 return result
}
if(require.main===module){importCollections({root:process.argv[2]||path.join('.review','physical','sources'),libraryFile:process.argv[3]||'imported-library.js'}).then(result=>console.log(JSON.stringify(result,null,2))).catch(error=>{console.error(error.message);process.exitCode=1})}
module.exports={importCollections,loadRows,sourceInput,discoverSources,contentDescriptor}

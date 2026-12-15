#!/usr/bin/env node
/* Run the same universal archive adapter over every source supplied locally. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {importArchive,writeLibrary}=require('./import-physical-archive.cjs')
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
async function importCollections(options={}){
 const root=path.resolve(options.root||path.join('.review','physical','sources')),rootPresent=fs.existsSync(root)
 const libraryFile=path.resolve(options.libraryFile||'imported-library.js'),checkpointDir=path.resolve(options.checkpointDir||path.join('.review','physical','collection-checkpoints')),assetsDir=path.resolve(options.assetsDir||'assets/parts')
 let rows=loadRows(libraryFile),reports=[],pending=[]
 for(const source of options.manifest||sourceManifest){
  if(!rootPresent){pending.push({id:source.id,name:source.name,status:'unavailable',reason:'local source directory is absent',repository:source.repository||null});continue}
  const input=sourceInput(root,source)
  if(!input){pending.push({id:source.id,name:source.name,status:'unavailable',reason:'no local archive or extracted directory supplied',repository:source.repository||null});continue}
  const report=await importArchive(input,{sourceName:source.name,sourceUrl:source.repository||null,revision:source.revision||null,license:source.license||null,previousRows:rows,assetsDir,checkpointDir,cacheName:'collection-'+source.id})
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
module.exports={importCollections,loadRows,sourceInput}

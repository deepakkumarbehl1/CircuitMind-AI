const os=require('node:os'),path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process')
const {platformAdapters,generateSketch,generateFirmwareProject}=require('../firmware')
const {compile,describeCompilerInvocation,toolchainStatus,compilerEnvironment}=require('../compiler')

function installedPlatforms(){
 const cli=toolchainStatus().executable
 try{return JSON.parse(execFileSync(cli,['core','list','--format','json'],{env:compilerEnvironment(),windowsHide:true,maxBuffer:16*1024*1024})).platforms||[]}
 catch(error){return {error:String(error.message||error)}}
}
function platformForTarget(target,platforms){
 const id=target.split(':').slice(0,2).join(':')
 const platform=(platforms||[]).find(item=>item.id===id)
 if(!platform)return {target,id,installed:false,version:null,board:false}
 const release=platform.releases?.[platform.installed_version]
 return {target,id,installed:true,version:platform.installed_version,board:Boolean(release?.boards?.some(board=>board.fqbn===target))}
}
const fixtures={
 'Arduino Uno':{ports:[18,19,2,3],loads:[{name:'BME280',bus:true,addr:'0x76',pin:18,clock:19}]},
 'ESP32-S3':{ports:[4,5,8,9],loads:[{name:'BME280',bus:true,addr:'0x76',pin:4,clock:5}]},
 'ESP32-P4':{ports:[4,5,8,9],loads:[{name:'BME280',bus:true,addr:'0x76',pin:4,clock:5}]},
 RP2040:{ports:[0,1,2,3],loads:[{name:'BME280',bus:true,addr:'0x76',pin:0,clock:1}]},
 RP2350:{ports:[0,1,2,3],loads:[{name:'BME280',bus:true,addr:'0x76',pin:0,clock:1}]}
}
const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-compiler-matrix-')),cache=path.join(root,'cache.json')
async function compileItem(item){
 const result=await compile({target:item.target,code:item.code,dependencies:item.libraries||[],cachePath:cache,cacheTtlMs:Number(process.env.CIRCUITMIND_CACHE_TTL_MS)||600000,deadlineMs:Number(process.env.CIRCUITMIND_DEADLINE_MS)||900000,onProgress:progress=>{if(process.env.CIRCUITMIND_PROGRESS==='1')console.error(JSON.stringify(progress))}})
 return {target:item.target,libraries:item.libraries||[],ok:result.ok,error:result.error||null,log:result.log,diagnostics:result.diagnostics,compilerCorrections:result.compilerCorrections}
}
;(async()=>{
 const discovered=installedPlatforms(),platforms=Array.isArray(discovered)?discovered:[],supported=[]
 for(const [family,adapter] of Object.entries(platformAdapters)){
  const install=platformForTarget(adapter.target,platforms),fixture=fixtures[family]||{ports:[],loads:[]},generated=generateSketch({board:family,...fixture})
  const selectedTargets=(process.env.CIRCUITMIND_ACCEPT_TARGETS||'').split(',').map(value=>value.trim()).filter(Boolean)
  const selected=!selectedTargets.length||selectedTargets.includes(family)||selectedTargets.includes(adapter.target)
  const existing=selected?null:{status:'not-selected',reason:'Selective acceptance excluded this target'}
  supported.push({family,target:adapter.target,platform:adapter.id,installation:install,generated:{libraries:generated.libraries,protocols:generated.protocols,assignments:generated.assignments},compile:selected?await compileItem({...generated}):existing})
 }
 const installed=supported.filter(item=>item.installation.installed&&item.installation.board),selected=supported.filter(item=>item.installation.installed).map(item=>item.family).slice(0,2)
 let multiController={status:'skipped',reason:'Fewer than two installed supported controller targets'}
 if(selected.length===2){
  const project=generateFirmwareProject({circuits:selected.map(family=>({board:family,...fixtures[family]})),links:[{from:0,tx:2,to:1,rx:3,protocol:'UART',baud:57600}]})
  multiController={status:project.ready?'ready':'preflight-blocked',contracts:project.contracts,results:[]}
  if(project.ready)for(const item of project.firmware)multiController.results.push(await compileItem(item))
 }
 const preview=installed[0]||supported[0],sketch=path.join(root,'CircuitMind'),invocation=preview?describeCompilerInvocation({target:preview.target,sketchDir:sketch,buildPath:path.join(root,'out')}):null
 console.log(JSON.stringify({mode:'consolidated-application-compiler-interface',toolchain:toolchainStatus(),installedPlatforms:platforms.map(item=>({id:item.id,version:item.installed_version,latest:item.latest_version})),invocation:invocation&&{executable:invocation.executable,args:invocation.args,cwd:invocation.cwd,dataPath:invocation.dataPath,librariesPath:invocation.librariesPath,environmentKeys:Object.keys(invocation.environment).sort()},targets:supported,multiController,distinctions:{installation:'core list inventory only',compilation:'ok is true only when the real compiler exits successfully',sourceCorrection:'compilerCorrections are proposals requiring user approval; this matrix does not silently edit source',hardware:'no physical upload or telemetry is performed'},cacheOutsideRepo:cache},null,2))
 try{fs.rmSync(root,{recursive:true,force:true})}catch{}
})().catch(error=>{console.error(error);process.exitCode=1})

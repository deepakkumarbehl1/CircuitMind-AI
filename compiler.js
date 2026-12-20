const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto')
const {execFile}=require('node:child_process')
const {platformAdapters}=require('./firmware')
const home=os.homedir(),win=path.join(home,'AppData','Local'),toolchainData=process.env.ARDUINO_DIRECTORIES_DATA||path.join(__dirname,'.arduino-data')
const cliPaths=[process.env.ARDUINO_CLI,...[path.join(win,'Programs'),'C:/Program Files'].map(base=>path.join(base,'Arduino IDE/resources/app/lib/backend/resources/arduino-cli.exe'))]
const cli=cliPaths.find(p=>p&&fs.existsSync(p))||'arduino-cli'
let busy=false
const defaultCachePath=path.join(__dirname,'.review','firmware-compile-cache.json')
function toolchainStatus(){
 const dataPath=toolchainData
 return {executable:cli,configured:cli!=='arduino-cli'||cliPaths.some(p=>p&&fs.existsSync(p)),dataPath,packageIndex:fs.existsSync(path.join(dataPath,'package_index.json')),libraryPath:path.join(__dirname,'.arduino','libraries'),libraries:fs.existsSync(path.join(__dirname,'.arduino','libraries'))}
}
function compilerEnvironment(dataPath=toolchainData){
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(path|systemroot|temp|tmp|home|userprofile|localappdata|appdata|windir|pathext|comspec)$/i.test(k)))
 delete env.OPENROUTER_API_KEY
 if(process.platform==='win32')env.ARDUINO_DIRECTORIES_DATA=dataPath
 return env
}
function describeCompilerInvocation({target,sketchDir,buildPath,librariesPath=path.join(__dirname,'.arduino','libraries')}={}){
 const args=['compile','--fqbn',target,'--jobs','2','--no-color','--build-path',buildPath]
 if(librariesPath&&fs.existsSync(librariesPath))args.push('--libraries',librariesPath)
 args.push(sketchDir)
 return {executable:cli,executableAccessible:cli==='arduino-cli'||fs.existsSync(cli),args,cwd:path.dirname(sketchDir),dataPath:toolchainData,librariesPath:fs.existsSync(librariesPath)?librariesPath:null,environment:compilerEnvironment()}
}
function validateCompilerInvocation(invocation){
 if(!invocation||!invocation.executableAccessible)return 'Arduino CLI executable is not accessible. Set ARDUINO_CLI to an existing executable path.'
 if(!invocation.cwd||!fs.existsSync(invocation.cwd))return 'Compiler working directory is inaccessible.'
 return null
}
function cacheKey(target,code,identity={}){return crypto.createHash('sha256').update(JSON.stringify({target,code,toolchain:identity.toolchain||null,dependencies:[...(identity.dependencies||[])].sort(),compiler:identity.compiler||null})).digest('hex')}
function readCache(cachePath){try{const data=JSON.parse(fs.readFileSync(cachePath,'utf8'));return data?.version===1&&Array.isArray(data.entries)?data.entries:[]}catch{return []}}
function cachedEntry(cachePath,key,now=Date.now(),ttl=600000){return readCache(cachePath).find(entry=>entry.key===key&&entry.result?.ok===true&&now-entry.createdAt<ttl)}
function writeCache(cachePath,entries){try{fs.mkdirSync(path.dirname(cachePath),{recursive:true});const tmp=cachePath+'.tmp';fs.writeFileSync(tmp,JSON.stringify({version:1,entries:entries.slice(-32)}));fs.renameSync(tmp,cachePath)}catch{}
}
function validate(target,code){
 if(!Object.values(platformAdapters).some(adapter=>adapter.target===target))return 'Select a supported board target.'
 if(typeof code!=='string'||!code.trim()||Buffer.byteLength(code)>64000)return 'Provide a sketch of up to 64 KB.'
 const plain=code.replace(/^#include <(?:Arduino|Wire|Adafruit_BME280|Adafruit_SHT31)\.h>\r?$/gm,'')
 if(/#|%:|\?\?|\\\s*[\r\n]|\b(?:asm|__asm__|__asm|_Pragma|__has_include|__has_embed)\b|\0/.test(plain))return 'Local builds allow only the supplied Arduino, Wire and Adafruit includes. Export other sketches to your IDE.'
}
function diagnostics(log=''){
 return String(log).split(/\r?\n/).filter(Boolean).map(line=>{
  const match=line.match(/(?:<build>[/\\][^:]+|CircuitMind\.ino):(\d+):(\d+):\s*(?:(fatal)\s+)?(error|warning):\s*(.*)$/i)
  return match?{severity:match[4].toLowerCase(),line:Number(match[1]),column:Number(match[2]),message:match[5].trim(),fatal:Boolean(match[3])}:{severity:/\berror\b/i.test(line)?'error':/\bwarning\b/i.test(line)?'warning':'info',message:line}
 })
}
function safeCorrection(code){
 const corrected=String(code).replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'')
 return {code:corrected,corrections:corrected===code?[]:['normalized line endings and trailing whitespace']}
}
function classifyDiagnostics(log=''){
 return diagnostics(log).filter(item=>item.severity==='error'||item.severity==='warning').map(item=>{
  const text=item.message||''
  if(/fatal error:.*bits\/(?:c\+\+config|os_defines)\.h|include[\\/]c\+\+/i.test(text))return {...item,kind:'native-toolchain-header',action:'The installed native toolchain is missing a C++ sysroot header. Compare the selected Arduino IDE toolchain and data directory with the external acceptance report; do not install a sketch library or edit source.',manual:{source:'https://arduino.github.io/arduino-cli/latest/commands/arduino-cli_core_install/',powershell:'arduino-cli core list; Get-ChildItem $env:ARDUINO_DIRECTORIES_DATA -Recurse -Filter c++config.h',verify:'Run the consolidated acceptance harness in normal Windows execution'}}
  if(/No such file or directory|file not found|cannot find.*(include|library)|fatal error:.*\.h/i.test(text)){const header=text.match(/([A-Za-z0-9_.-]+)\.h/i)?.[1]||'the missing library';return {...item,kind:'missing-library',dependency:header,action:'Install the named library through the official board/library manager, then regenerate or recompile.',manual:{source:'https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-installing-a-library/',powershell:'arduino-cli lib install "'+header+'"',verify:'arduino-cli lib list'}}}
  if(/was not declared|no matching function|not a member of|invalid conversion|cannot convert/i.test(text))return {...item,kind:'incompatible-api',action:'Select the API variant supported by the declared library and board, then preview the generated change.'}
  if(/unknown board|invalid FQBN|platform.*not found|board.*not found/i.test(text))return {...item,kind:'target-configuration',action:'Select an installed board target whose FQBN matches the project controller.',manual:{source:'https://arduino.github.io/arduino-cli/latest/commands/arduino-cli_core_install/',powershell:'arduino-cli core install <package:architecture>',verify:'arduino-cli core list'}}
  if(/Illegal System DLL Relocation|system DLL .*relocated in memory/i.test(text))return {...item,kind:'native-executable-loading',action:'The native compiler process could not load under Windows. Compare the executable path, data directory, working directory and filtered environment with the external acceptance report; do not alter source code.',manual:{source:'https://learn.microsoft.com/powershell/module/microsoft.powershell.management/get-item',powershell:'Get-Item $env:ARDUINO_AVR_GCC; Get-Command arduino-cli; Get-ChildItem Env:PATH',verify:'Run tools/firmware-compiler-acceptance.cjs outside the restricted environment'}}
  if(/fork\/exec|cannot execute|permission denied.*(exe|toolchain)/i.test(text))return {...item,kind:'toolchain-runtime',action:'Repair or reinstall the installed compiler toolchain, then rerun the same target without changing generated source.',manual:{source:'https://arduino.github.io/arduino-cli/latest/commands/arduino-cli_core_install/',powershell:'arduino-cli core uninstall <package:architecture>\narduino-cli core install <package:architecture>',verify:'arduino-cli core list'}}
  if(/expected [';)]|undeclared|redefinition|conflicting declaration|syntax error/i.test(text))return {...item,kind:'invalid-declaration',action:'Preview a minimal declaration or syntax correction before approval.'}
  if(/not supported|unsupported|not available on|invalid pin|GPIO/i.test(text))return {...item,kind:'unsupported-peripheral',action:'Choose a documented pin/function or remove the unsupported peripheral assignment.'}
  return {...item,kind:'unclassified',action:'Inspect the source line and project preflight evidence before editing.'}
 })
}
function proposeCorrections({log='',code='',target='',dependencies=[]}={}){
 const classified=classifyDiagnostics(log)
 return classified.map((item,index)=>({id:'compiler-correction-'+(index+1),kind:item.kind,severity:item.severity,line:item.line||null,column:item.column||null,action:item.action,dependency:item.dependency||null,manual:item.manual||null,requiresApproval:true,reversible:true,sourceCode:code,target,dependencies:[...dependencies]}))
}
const COMPILER_MIN_DEADLINE_MS=1000,COMPILER_MAX_DEADLINE_MS=900000,COMPILER_DEFAULT_DEADLINE_MS=900000
function boundedDeadline(value){const parsed=Number(value);return Number.isFinite(parsed)?Math.max(COMPILER_MIN_DEADLINE_MS,Math.min(COMPILER_MAX_DEADLINE_MS,parsed)):COMPILER_DEFAULT_DEADLINE_MS}
async function compile({target,code,dependencies=[],cachePath=defaultCachePath,cacheTtlMs=600000,deadlineMs=COMPILER_DEFAULT_DEADLINE_MS,signal,onProgress}={}){
 const error=validate(target,code)
 if(error)return {error,toolchain:toolchainStatus()}
 const status=toolchainStatus(),key=cacheKey(target,code,{toolchain:status,dependencies}),cached=cachedEntry(cachePath,key,Date.now(),cacheTtlMs)
 if(cached)return {...cached.result,cached:true,toolchain:toolchainStatus()}
 if(busy)return {error:'Another build is running. Retry when it finishes.'}
 busy=true
 let dir
 try{
 const root=path.join(__dirname,'.build')
 fs.mkdirSync(root,{recursive:true})
 dir=fs.mkdtempSync(path.join(root,'job-'))
 const sketch=path.join(dir,'CircuitMind')
 fs.mkdirSync(sketch)
 fs.writeFileSync(path.join(sketch,'CircuitMind.ino'),code)
 const libs=path.join(__dirname,'.arduino','libraries')
 const invocation=describeCompilerInvocation({target,sketchDir:sketch,buildPath:path.join(dir,'out'),librariesPath:libs})
 const invocationError=validateCompilerInvocation(invocation)
 if(invocationError)return {error:invocationError,status:'environment-failure',target,toolchain:toolchainStatus(),invocation}
 const deadline=boundedDeadline(deadlineMs),startedAt=Date.now()
 const result=await new Promise(resolve=>{
 let expired=false,cancelled=false,settled=false,stdout='',stderr=''
 const finish=(value)=>{if(!settled){settled=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);resolve(value)}}
 const emit=(phase='compiling',detail='')=>onProgress?.({phase,target,elapsedMs:Date.now()-startedAt,deadlineMs:deadline,detail})
 const cancel=()=>{cancelled=true;emit('cancelling','Compilation cancelled by caller.');kill()}
 const kill=()=>{if(process.platform==='win32'&&child.pid)execFile(path.join(process.env.SystemRoot,'System32','taskkill.exe'),['/PID',String(child.pid),'/T','/F'],{windowsHide:true,timeout:8000},err=>{if(err)child.kill()});else child.kill()}
 const child=execFile(invocation.executable,invocation.args,{cwd:invocation.cwd,env:invocation.environment,windowsHide:true,maxBuffer:2**21},(err,out,errors)=>{
 stdout+=out||'';stderr+=errors||''
 const log=(stderr+'\n'+stdout).trim().replaceAll(dir,'<build>').replaceAll(home,'~').slice(0,18000)
 if(err?.code==='ENOENT')return finish({error:'Arduino CLI missing. Install it or set ARDUINO_CLI to its executable path.',status:'environment-failure',target,toolchain:toolchainStatus()})
 const statusName=cancelled?'cancelled':expired?'timeout':err?'compiler-error':'completed'
 const finalLog=cancelled?'Build cancelled by caller.':expired?`Build timed out after ${Math.round(deadline/60000)} minutes.`:log||(err?'Build failed. Check the installed toolchain.':'Build completed.')
 const result={ok:!err&&!expired&&!cancelled,status:statusName,elapsedMs:Date.now()-startedAt,deadlineMs:deadline,log:finalLog,diagnostics:diagnostics(finalLog),compilerCorrections:proposeCorrections({log:finalLog,code,target,dependencies}),target,toolchain:toolchainStatus()}
 if(result.ok) {const entries=readCache(cachePath).filter(entry=>entry.key!==key);entries.push({key,createdAt:Date.now(),result});writeCache(cachePath,entries)}
 finish(result)
 })
 child.stdout?.on('data',chunk=>{stdout+=chunk.toString();emit('compiling',chunk.toString().trim().split(/\r?\n/).filter(Boolean).slice(-1)[0]||'')})
 child.stderr?.on('data',chunk=>{stderr+=chunk.toString();emit('compiling',chunk.toString().trim().split(/\r?\n/).filter(Boolean).slice(-1)[0]||'')})
 emit('started',`Compiling ${target}`)
 const timer=setTimeout(()=>{if(child.exitCode!==null||!child.pid)return;expired=true;emit('timeout',`Deadline reached (${deadline} ms).`);kill()},deadline)
 signal?.addEventListener('abort',cancel,{once:true})
 if(signal?.aborted)cancel()
 })
 return result
 }finally{
 try{
 if(dir)await fs.promises.rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250})
 }catch{console.warn('Temporary build cleanup deferred. Check .build after toolchain exit.')}
 busy=false
 }
}
async function compileProject(project,generate,options={}){
 const results=[]
 const maxAttempts=Math.max(1,Math.min(2,Number(options.maxAttempts)||1))
 const generated=generate(project)?.firmware||[]
 for(const item of generated){
  if(!item.code){results.push({name:item.name,ok:false,error:'Generation blocked by preflight.',diagnostics:item.errors.map(message=>({severity:'error',message}))});continue}
  let result,source=item.code,corrections=[]
  for(let attempt=1;attempt<=maxAttempts;attempt++){result=await compile({target:item.target,code:source,dependencies:item.libraries||[],deadlineMs:options.deadlineMs,signal:options.signal,onProgress:options.onProgress});result.attempt=attempt;result.corrections=corrections;if(result.ok||result.error||result.status==='timeout'||result.status==='cancelled')break;const fixed=safeCorrection(source);if(!fixed.corrections.length)break;source=fixed.code;corrections.push(...fixed.corrections)}
  results.push({name:item.name,...result})
 }
 return {results,ok:results.length>0&&results.every(item=>item.ok)}
}
module.exports={compile,validate,diagnostics,classifyDiagnostics,proposeCorrections,safeCorrection,compileProject,cacheKey,readCache,writeCache,cachedEntry,toolchainStatus,compilerEnvironment,describeCompilerInvocation,validateCompilerInvocation,boundedDeadline}

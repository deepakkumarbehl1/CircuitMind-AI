const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFile}=require('node:child_process')
const {targets}=require('./firmware')
const home=os.homedir(),win=path.join(home,'AppData','Local')
const cliPaths=[process.env.ARDUINO_CLI,...[path.join(win,'Programs'),'C:/Program Files'].map(base=>path.join(base,'Arduino IDE/resources/app/lib/backend/resources/arduino-cli.exe'))]
const cli=cliPaths.find(p=>p&&fs.existsSync(p))||'arduino-cli'
let busy=false
function validate(target,code){
 if(!Object.values(targets).includes(target))return 'Select a supported board target.'
 if(typeof code!=='string'||!code.trim()||Buffer.byteLength(code)>64000)return 'Provide a sketch of up to 64 KB.'
 const plain=code.replace(/^#include <(?:Arduino|Wire|Adafruit_BME280|Adafruit_SHT31)\.h>\r?$/gm,'')
 if(/#|%:|\?\?|\\\s*[\r\n]|\b(?:asm|__asm__|__asm|_Pragma|__has_include|__has_embed)\b|\0/.test(plain))return 'Local builds allow only the supplied Arduino, Wire and Adafruit includes. Export other sketches to your IDE.'
}
async function compile({target,code}){
 const error=validate(target,code)
 if(error)return {error}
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
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(path|systemroot|temp|tmp|home|userprofile|localappdata|appdata|windir|pathext|comspec)$/i.test(k)))
 delete env.OPENROUTER_API_KEY
 if(process.platform==='win32')env.ARDUINO_DIRECTORIES_DATA=path.join(win,'Arduino15')
 const libs=path.join(__dirname,'.arduino','libraries')
 const args=['compile','--fqbn',target,'--jobs','2','--no-color','--build-path',path.join(dir,'out')]
 if(fs.existsSync(libs))args.push('--libraries',libs)
 args.push(sketch)
 const result=await new Promise(resolve=>{
 let expired=false
 const child=execFile(cli,args,{cwd:dir,env,windowsHide:true,timeout:255000,maxBuffer:2**21},(err,out,errors)=>{
 clearTimeout(timer)
 const log=(errors+'\n'+out).trim().replaceAll(dir,'<build>').replaceAll(home,'~').slice(0,18000)
 if(err?.code==='ENOENT')return resolve({error:'Arduino CLI missing. Install it or set ARDUINO_CLI to its executable path.'})
 resolve({ok:!err&&!expired,log:expired||err?.killed?'Build timed out after four minutes.':log||(err?'Build failed. Check the installed toolchain.':'Build completed.'),target})
 })
 const timer=setTimeout(()=>{
  if(child.exitCode!==null||!child.pid)return
  expired=true
  if(process.platform==='win32'){
   execFile(path.join(process.env.SystemRoot,'System32','taskkill.exe'),['/PID',String(child.pid),'/T','/F'],{windowsHide:true,timeout:8000},err=>{if(err)child.kill()})
  }else child.kill()
 },240000)
 })
 return result
 }finally{
 try{
 if(dir)await fs.promises.rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250})
 }catch{console.warn('Temporary build cleanup deferred. Check .build after toolchain exit.')}
 busy=false
 }
}
module.exports={compile,validate}

const os=require('node:os'),path=require('node:path'),fs=require('node:fs')
const {generateSketch}=require('../firmware')
const {compile,describeCompilerInvocation,toolchainStatus}=require('../compiler')
const target=process.env.CIRCUITMIND_FQBN||'arduino:avr:uno'
const circuit={board:'Arduino Uno',ports:[2,3],loads:[]}
const generated=generateSketch(circuit)
const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-compiler-acceptance-')),sketch=path.join(root,'CircuitMind'),out=path.join(root,'out'),cache=path.join(root,'cache.json')
fs.mkdirSync(sketch)
const invocation=describeCompilerInvocation({target,sketchDir:sketch,buildPath:out})
;(async()=>{const run=code=>compile({target,code,dependencies:generated.libraries,cachePath:cache,cacheTtlMs:1});const success=await run(generated.code);const intentionalSourceError=generated.code.replace('void setup()','void setup(');const failed=await run(intentionalSourceError);const approvedCorrection=intentionalSourceError.replace('void setup(','void setup()');const repaired=await run(approvedCorrection);console.log(JSON.stringify({mode:'application-compiler-interface',toolchain:toolchainStatus(),invocation:{executable:invocation.executable,args:invocation.args,cwd:invocation.cwd,dataPath:invocation.dataPath,librariesPath:invocation.librariesPath,environmentKeys:Object.keys(invocation.environment).sort()},generated:{target:generated.target,libraries:generated.libraries},workflow:{successfulGeneratedCompile:{ok:success.ok,log:success.log,diagnostics:success.diagnostics},intentionalCompilerError:{ok:failed.ok,log:failed.log,diagnostics:failed.diagnostics,compilerCorrections:failed.compilerCorrections},approvedCorrection:{changed:approvedCorrection!==intentionalSourceError,ok:repaired.ok,log:repaired.log,diagnostics:repaired.diagnostics}},cacheOutsideRepo:cache},null,2));try{fs.rmSync(root,{recursive:true,force:true})}catch{}})().catch(error=>{console.error(error);process.exitCode=1})

const os=require('node:os'),path=require('node:path'),fs=require('node:fs')
const {generateSketch}=require('../firmware')
const {compile,describeCompilerInvocation,toolchainStatus}=require('../compiler')
const target=process.env.CIRCUITMIND_FQBN||'arduino:avr:uno'
const circuit={board:'Arduino Uno',ports:[2,3],loads:[]}
const generated=generateSketch(circuit)
const root=fs.mkdtempSync(path.join(os.tmpdir(),'circuitmind-compiler-acceptance-')),sketch=path.join(root,'CircuitMind'),out=path.join(root,'out'),cache=path.join(root,'cache.json')
fs.mkdirSync(sketch)
const invocation=describeCompilerInvocation({target,sketchDir:sketch,buildPath:out})
;(async()=>{const result=await compile({target,code:generated.code,dependencies:generated.libraries,cachePath:cache,cacheTtlMs:1});console.log(JSON.stringify({mode:'application-compiler-interface',toolchain:toolchainStatus(),invocation:{executable:invocation.executable,args:invocation.args,cwd:invocation.cwd,dataPath:invocation.dataPath,librariesPath:invocation.librariesPath,environmentKeys:Object.keys(invocation.environment).sort()},generated:{target:generated.target,libraries:generated.libraries},result:{ok:result.ok,error:result.error||null,log:result.log,diagnostics:result.diagnostics,compilerCorrections:result.compilerCorrections}},null,2));try{fs.rmSync(root,{recursive:true,force:true})}catch{}})().catch(error=>{console.error(error);process.exitCode=1})

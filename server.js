const {sendStatic}=require('./static-assets')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const files=new Map([['/','index.html'],['/index.html','index.html'],['/assets/favicon.svg','assets/favicon.svg'],['/glass.css','glass.css'],['/ui-redesign.css','ui-redesign.css'],['/engine.js','engine.js'],['/studio.js','studio.js']])
const host=process.env.CIRCUITMIND_HOST||'127.0.0.1:4178'
function parseBindHost(value){
 const text=String(value||'').trim()
 if(text.startsWith('[')){
  const close=text.indexOf(']')
  if(close>0)return {hostname:text.slice(1,close),port:Number(text.slice(close+1).replace(/^:/,''))||0,display:text}
 }
 const match=text.match(/^(.*):([0-9]+)$/)
 return match?{hostname:match[1],port:Number(match[2]),display:text}:{hostname:text,port:0,display:text}
}
function allowedHostNames(value){
 const parsed=parseBindHost(value),names=new Set([parsed.display])
 if(parsed.port&&/^(?:127\.0\.0\.1|localhost|::1)$/.test(parsed.hostname)){
  names.add('127.0.0.1:'+parsed.port);names.add('localhost:'+parsed.port);names.add('[::1]:'+parsed.port)
 }
 return names
}
const {makeLookup,documents}=require('./lookup')
const discoveryFixtures=JSON.parse(fs.readFileSync(__dirname+'/discovery-fixtures.json','utf8'))
const {compile,compileProject}=require('./compiler')
files.set('/firmware.js','firmware.js')
files.set('/physical-firmware.js','physical-firmware.js')
files.set('/runtime-origin.js','runtime-origin.js')
files.set('/documentation.js','documentation.js')
files.set('/confirm-dialog.js','confirm-dialog.js')
// Resolve the already-installed browser bundle through Node's module search path.
// This keeps isolated worktrees portable without copying or reinstalling node_modules.
const fflateNodeEntry=require.resolve('fflate')
const fflateBrowserEntry=path.resolve(fflateNodeEntry,'..','..','umd','index.js')
if(!fs.existsSync(fflateBrowserEntry))throw Error('Installed fflate browser bundle is unavailable: '+fflateBrowserEntry)
files.set('/fflate.js',fflateBrowserEntry)
files.set('/account.js','account.js')
files.set('/schema.js','schema.js')
files.set('/registry.js','registry.js')
files.set('/physical-assets.js','physical-assets.js')
files.set('/coreLibrary.js','coreLibrary.js')
files.set('/adafruitLibrary.js','adafruitLibrary.js')
files.set('/kicadPackageLibrary.js','kicadPackageLibrary.js')
files.set('/imported-library.js','imported-library.js')
files.set('/electrical-profiles.js','electrical-profiles.js')
files.set('/module-electrical-evidence.js','module-electrical-evidence.js')
files.set('/device-electrical-evidence.js','device-electrical-evidence.js')
files.set('/board-power-paths.js','board-power-paths.js')
files.set('/package-art-evidence.js','package-art-evidence.js')
files.set('/package-art-manifest.js','package-art-manifest.js')
files.set('/shared-module-art-manifest.js','shared-module-art-manifest.js')
files.set('/shared-source-illustrations.js','shared-source-illustrations.js')
files.set('/source-backed-profile-fallback.js','source-backed-profile-fallback.js')
files.set('/dependency-rules.js','dependency-rules.js')
files.set('/electrical-safety.js','electrical-safety.js')
files.set('/power-tree.js','power-tree.js')
for(const script of ['startup.js','component-stress.js','electrical-bridge.js','electrical-validation-ui.js','supporting-requirements-ui.js'])files.set('/'+script,script)
files.set('/datasheet-engine.js','datasheet-engine.js')
files.set('/component-intelligence.js','component-intelligence.js')
files.set('/engineering-review.js','engineering-review.js')
files.set('/engineering-bom.js','engineering-bom.js')
files.set('/engineering-corrections.js','engineering-corrections.js')
files.set('/correction-engine.js','correction-engine.js')
files.set('/enrichment.js','enrichment.js')
files.set('/enrichment-dashboard.js','enrichment-dashboard.js')
files.set('/catalog.js','catalog.js')
files.set('/package-body.js','package-body.js')
for(const file of ['pin-label.js','pin-agreement-signature.js','pin-agreement.js','source-pin-agreement.json','manufacturer-drawing-evidence.json','manufacturer-drawing-geometry.js','drawing-projection.js'])files.set('/'+file,file)
files.set('/board-pin-evidence.js','board-pin-evidence.js')
files.set('/board-layouts.js','board-layouts.js')
files.set('/board-art-layouts.js','board-art-layouts.js')
files.set('/header-documentation.js','header-documentation.js')
for(const key of Object.keys(require('./board-art-layouts').layouts)){
 const asset='assets/components/espressif-'+key+'-layout.png'
 files.set('/'+asset,asset)
}
for(const layout of require('./board-layouts.js')){
 if(/^assets\/components\/pcb-[a-z0-9_]+\.svg$/.test(layout.asset))files.set('/'+layout.asset,layout.asset)
}
files.set('/source-pin-repairs.js','source-pin-repairs.js')
files.set('/workspace-polish.css','workspace-polish.css')
files.set('/workspace-polish.js','workspace-polish.js')
files.set('/builder-handoff.js','builder-handoff.js')
files.set('/builder-handoff.css','builder-handoff.css')
for(const file of ['prebuilt-studio.js','prebuilt-articles.js','prebuilt-studio-ui.js','prebuilt-studio.css'])files.set('/'+file,file)
files.set('/source-internal-buses.js','source-internal-buses.js')
files.set('/source-label-repairs.js','source-label-repairs.js')
files.set('/pin-map.js','pin-map.js')
files.set('/reference-modules.js','reference-modules.js')
files.set('/universal.js','universal.js')
files.set('/universal-canvas.js','universal-canvas.js')
files.set('/assets/components/esp32-s3-generated.png','assets/components/esp32-s3-generated.png')
// Keep the public route aligned with the tracked production artwork.  The old
// devkitc filename was never shipped and caused clean-release audits to report
// a phantom runtime dependency.
files.set('/assets/components/espressif-s3-layout.png','assets/components/espressif-s3-layout.png')
for(const asset of ['ds3231-breakout.svg','drv8833-breakout.svg','resistor-axial.svg','liion-2s-pack.svg','hc-sr04-module.svg','xl6009-ane.svg','teaching-led.svg','teaching-resistor.svg','teaching-button.svg','teaching-capacitor.svg','teaching-breadboard.svg','teaching-supply.svg','teaching-potentiometer.svg'])files.set('/assets/components/'+asset,'assets/components/'+asset)
files.set('/editor.js','editor.js')
for(const asset of ['pdf.min.mjs','pdf.worker.min.mjs','sheets.js','evelta.js'])files.set('/'+asset,asset)
for(const asset of ['components.js','art.js','kicad.js','symbol-data.js','wire-router.js','canvas.js'])files.set('/'+asset,asset)
files.set('/suppliers.js','suppliers.js')
files.set('/discovery.js','discovery.js')
files.set('/academy.js','academy.js')
files.set('/circuit-universe.js','circuit-universe.js')
files.set('/simulation.js','simulation.js')
files.set('/board-passive-models.js','board-passive-models.js')
files.set('/board-pullups.js','board-pullups.js')
files.set('/board-passive-lookup.js','board-passive-lookup.js')
files.set('/i2c-probe.js','i2c-probe.js')
files.set('/i2c-probe-ui.js','i2c-probe-ui.js')
files.set('/adc-probe.js','adc-probe.js')
files.set('/adc-probe-ui.js','adc-probe-ui.js')
files.set('/bme280-probe.js','bme280-probe.js')
files.set('/bme280-probe-ui.js','bme280-probe-ui.js')
files.set('/ideal-model-ui.js','ideal-model-ui.js')
files.set('/component-preview.js','component-preview.js')
files.set('/assets/components/virtual-dc-supply.svg','assets/components/virtual-dc-supply.svg')
files.set('/pulse-echo.js','pulse-echo.js')
files.set('/pulse-echo-ui.js','pulse-echo-ui.js')
files.set('/virtual-lab.js','virtual-lab.js')
files.set('/mentor-ui.js','mentor-ui.js')
files.set('/hardware-advisor.js','hardware-advisor.js')
files.set('/warning-coordinator.js','warning-coordinator.js')
files.set('/architect.js','architect.js')
files.set('/mentor.js','mentor.js')
function createServer(key=process.env.OPENROUTER_API_KEY,request=fetch,guard=require('./access')()){
 const lookup=makeLookup(request,{local:discoveryFixtures,cachePath:__dirname+'/.review/physical/discovery-cache.json'})
 const server=http.createServer(async(req,res)=>{
 // Local AI may be configured on a non-default loopback port. Keep the
 // browser policy restricted to loopback hosts while matching studio.js's
 // validated http/https endpoint handling.
 res.setHeader?.('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:* https://localhost:* http://127.0.0.1:* https://127.0.0.1:*; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob:")
 res.setHeader?.('X-Frame-Options','DENY')
 res.setHeader?.('Referrer-Policy','no-referrer')
 res.setHeader?.('X-Content-Type-Options','nosniff')
 const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
 const configuredHost=String(host),parsedHost=parseBindHost(configuredHost)
 const allowedHosts=allowedHostNames(configuredHost)
 if(!allowedHosts.has(req.headers.host))return send(403,{})
 // Route by the URL path, not the query string. Forwarded host/protocol headers
 // are deliberately ignored; a reverse proxy must preserve Host and configure
 // CIRCUITMIND_HOST explicitly rather than granting trust to client input.
 try{req.url=new URL(req.url,'http://circuitmind.local').pathname}catch{return send(400,{})}
 const file=files.get(req.url)
 if(file){
 const filename=path.isAbsolute(file)?file:__dirname+'/'+file
 const ext=String(file).toLowerCase().match(/\.[a-z0-9]+$/)?.[0]||''
 const contentType={'.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}[ext]||'application/octet-stream'
 try{return await sendStatic(req,res,filename,contentType,file==='index.html'?{transform:content=>content.toString().replace('<link rel=stylesheet href=workspace-polish.css>','<link rel=stylesheet href=workspace-polish.css><link rel=stylesheet href=prebuilt-studio.css>').replace('<script src=engine.js>','<script src=fflate.js></script><script src=documentation.js></script><script src=engine.js>').replace('<button id=exportBtn>Export project ↓</button>','<button id=exportBtn>Export project ↓</button><button id=documentationBtn type="button">Documentation & exports</button>').replace('</header>','</header><dialog id=documentationDialog aria-labelledby=documentationTitle><form method="dialog" class="export-form"><div class="appearance-heading"><div><h2 id="documentationTitle">Project documentation & exports</h2><p>Generated from saved topology and deterministic findings. Unknown values remain marked for review.</p></div><button value="cancel">Close</button></div><div id="documentationPreview" class="export-preview"></div><section class="export-actions"><button type="button" data-export="report">Report PDF</button><button type="button" data-export="bom">BOM CSV</button><button type="button" data-export="wiring">Wiring CSV</button><button type="button" data-export="svg">Diagram SVG</button><button type="button" data-export="json">Portable project JSON</button></section></form></dialog>').replace(/<script src=/g,'<script defer src=')}:{})}
 catch{return send(404,{error:'Application resource unavailable.'})}
 }
 if(req.url.startsWith('/assets/parts/')){
  const name=req.url.slice('/assets/parts/'.length)
  if(!/^[a-f0-9]{64}\.(?:svg|png)$/.test(name))return send(404,{})
  try{let assetPath=__dirname+'/assets/parts/'+name;if(!fs.existsSync(assetPath))assetPath=assetPath.slice(0,-4)+(name.endsWith('.png')?'.svg':'.png');const type=assetPath.endsWith('.png')?'image/png':'image/svg+xml';return await sendStatic(req,res,assetPath,type,{immutable:true})}catch{return send(404,{})}
 }
 if(req.url==='/health')return send(200,{ok:true,service:'circuitmind',version:1})
 if(!['/session','/login','/register','/logout','/compile','/compile-project','/quota','/explain','/discover','/datasheet','/document','/enrich','/enrich-rows'].includes(req.url))return send(404,{})
 const mediaType=String(req.headers['content-type']||'').split(';',1)[0].trim().toLowerCase()
if(req.method!=='POST'||!allowedHosts.has(String(req.headers.origin||'').replace(/^https?:\/\//,''))||mediaType!=='application/json')return send(403,{})
 try{if(await guard(req,res,send)!==true)return}catch{return send(500,{error:'Local access unavailable.'})}
 if(req.url==='/compile'){
  try{
   const chunks=[]
   let size=0
   for await(const chunk of req){size+=chunk.length;if(size>130000)return send(413,{error:'Sketch too large.'});chunks.push(chunk)}
   let generated
   try{
    const {circuit,links,code}=JSON.parse(Buffer.concat(chunks).toString())
    if(!Array.isArray(links)||links.length>512||!Array.isArray(circuit.loads)||circuit.loads.length>500||!Array.isArray(circuit.ports)||circuit.ports.length>512)throw Error()
    generated=require('./firmware').generateSketch(circuit,links)
    if(!generated.target||!generated.code||generated.code!==code)throw Error()
   }catch{return send(400,{error:'Only unchanged generated sketches can be built locally.'})}
   return send(200,await compile({...generated,dependencies:generated.libraries||[]}))
  }catch{return send(500,{error:'Build unavailable. Check the local Arduino CLI and project directory.'})}
 }
 if(req.url==='/compile-project'){
  try{
   const chunks=[];let size=0
   for await(const chunk of req){size+=chunk.length;if(size>180000)return send(413,{error:'Project firmware request too large.'});chunks.push(chunk)}
   const body=JSON.parse(Buffer.concat(chunks).toString()),project=body.project
   if(!project||!Array.isArray(project.circuits)||project.circuits.length>16||!Array.isArray(project.links)||project.links.length>512||project.circuits.some(c=>!c||!Array.isArray(c.loads)||c.loads.length>500||!Array.isArray(c.ports)||c.ports.length>512))throw Error()
   const generated=require('./firmware').generateFirmwareProject(project)
   if(!generated.ready)return send(400,{error:'Project firmware preflight failed.',generation:generated})
   return send(200,await compileProject(project,require('./firmware').generateFirmwareProject,{maxAttempts:1}))
  }catch(error){return send(400,{error:'Only bounded circuit projects with validated generated firmware can be compiled.'})}
 }
 if(req.url==='/datasheet'){
  try{
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>500)return send(413,{})}
   const {part}=JSON.parse(raw)
   const url=typeof part==='string'&&/^[A-Za-z0-9-]{2,80}$/.test(part)&&documents(part)[0]?.[2]
   if(!url)return send(400,{})
   const pdf=await request(url,{redirect:'error',signal:AbortSignal.timeout(30000)})
   if(!pdf.ok||!pdf.headers.get('content-type')?.includes('application/pdf'))return send(502,{})
   const chunks=[]
   let size=0
   for await(const chunk of pdf.body){
    size+=chunk.length
    if(size>25*1024*1024)return send(413,{})
    chunks.push(chunk)
   }
   const bytes=Buffer.concat(chunks)
   if(bytes.toString('ascii',0,5)!=='%PDF-')return send(502,{})
   res.writeHead(200,{'Content-Type':'application/pdf','Cache-Control':'no-store'})
   return res.end(bytes)
  }catch{return send(502,{})}
 }
 if(req.url==='/document'){
  try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4000)return send(413,{})};const body=JSON.parse(raw),docs=require('./manufacturer-docs');if(typeof body.url!=='string'||body.url.length>1000)return send(400,{});if(typeof body.variant==='string'&&!docs.documentIdentityMatches(body.url,body.variant))return send(409,{error:'Documentation URL does not identify the selected hardware variant.'});const d=await docs.retrieve(body.url);res.writeHead(200,{'Content-Type':'application/pdf','Cache-Control':'no-store','X-Document-SHA256':d.hash,'X-Document-Revision':d.revision||''});return res.end(d.bytes)}catch(e){return send(502,{error:e.message==='Documentation source unavailable.'?e.message:'Unable to retrieve documentation safely.'})}
 }
 if(req.url==='/enrich'){
  try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>120000)return send(413,{error:'Evidence exceeds the bounded enrichment limit.'})};const body=JSON.parse(raw);if(typeof body.text!=='string'||body.text.length<3||body.text.length>100000)return send(400,{error:'Provide bounded document text.'});if(typeof body.source!=='string'||body.source.length>500)return send(400,{});if(typeof body.variant!=='string'||body.variant.trim().length<2||body.variant.length>160)return send(400,{error:'A selected hardware variant is required.'});const result=require('./datasheet-engine').extract(body.text,body.source,body.variant.trim());require('./electrical-fields').enrichAdditionalFields(result,body.text,body.source);result.validation=require('./electrical-validation').validateElectricalProfile(result);result.registryProfile=require('./electrical-enrichment').createElectricalProfile(result.identity,result.fields,body.source,{variant:body.variant.trim(),conditions:result.conditions,evidence:result.evidence});return send(200,result)}catch{return send(400,{error:'Unable to safely extract electrical evidence.'})}
 }
 if(req.url==='/enrich-rows'){
  try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>180000)return send(413,{})};const body=JSON.parse(raw);if(!Array.isArray(body.rows)||body.rows.length>20000||typeof body.source!=='string'||typeof body.variant!=='string'||body.variant.trim().length<2||body.variant.length>160)return send(400,{error:'A selected hardware variant is required.'});const result=require('./datasheet-engine').fromRows(body.rows,body.source,body.variant.trim());require('./electrical-fields').enrichAdditionalFields(result,body.rows.map(r=>r.text||'').join('\n'),body.source);result.validation=require('./electrical-validation').validateElectricalProfile(result);result.registryProfile=require('./electrical-enrichment').createElectricalProfile(result.identity,result.fields,body.source,{variant:body.variant.trim(),conditions:result.conditions,evidence:result.evidence});return send(200,result)}catch{return send(400,{error:'Unable to safely process extracted PDF evidence.'})}
 }
 if(req.url==='/discover'){
  let body=''
  try{
   for await(const chunk of req){body+=chunk;if(body.length>800)return send(413,{error:'Enter a shorter part number.'})}
   const data=JSON.parse(body)
   return send(200,await lookup(data.query))
  }catch{return send(400,{error:'Use a part name or number, 2–80 letters, digits, spaces or . / + _ -'})}
 }
 if(!key)return send(503,{error:'No key configured. Run Start-Cloud.ps1 with a free OpenRouter key or use the offline breakdown.'})
 const quota=req.url==='/quota'
 try{
 let raw=''
 for await(const chunk of req){raw+=chunk;if(raw.length>6000)return send(413,{error:'Study too large for the free tutor.'})}
 const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'}
 const options={headers,redirect:'error',signal:AbortSignal.timeout(40000)}
 if(!quota){
 let summary
 try{summary=JSON.parse(raw).summary}catch{return send(400,{})}
 if(typeof summary!=='string'||!summary.trim())return send(400,{})
 options.method='POST'
 options.body=JSON.stringify({model:'openrouter/free',provider:{data_collection:'deny'},max_tokens:650,messages:[
 {role:'system',content:'Teach a beginner from the supplied numerical audit. Use short plain text. Explain the arithmetic and each finding, then give one verification question. Treat null as unknown. Do not invent ratings, assert physical safety, or recommend specific pins.'},
 {role:'user',content:summary}]})
 }
 const upstream=await request('https://openrouter.ai/api/v1/'+(quota?'key':'chat/completions'),options)
 if(!upstream.ok){
 const error=({401:'Check your OpenRouter key.',403:'Access denied. Check provider privacy settings.',429:'Free quota or rate limit reached. Try later.'})[upstream.status]||'Free service unavailable. No paid fallback.'
 return send(502,{error})
 }
 const result=await upstream.json()
 if(quota){
 const q=result.data?.free_model_daily_requests
 return send(200,Number.isInteger(q?.remaining)&&Number.isInteger(q.limit)?{remaining:q.remaining,limit:q.limit}:{error:'Daily quota unavailable for this account.'})
 }
 const text=result.choices?.[0]?.message?.content
 if(typeof text!=='string'||!text.trim())throw Error()
 send(200,{text,model:result.model||'OpenRouter free'})
 }catch{send(502,{error:'No usable response. Offline calculations are still available.'})}
 })
 // Bound incomplete request bodies and slow header delivery. These limits
 // apply to receiving requests, allowing compiler responses to finish later.
 server.requestTimeout=30000
 server.headersTimeout=10000
 return server
}
if(require.main===module){const bind=parseBindHost(host);const server=createServer();server.on('error',error=>{console.error('CircuitMind server error:',error.message);process.exitCode=1});server.listen(bind.port,bind.hostname,()=>console.log('http://'+host));const close=()=>server.close(()=>process.exit(0));process.once('SIGINT',close);process.once('SIGTERM',close)}
module.exports=createServer
module.exports.parseBindHost=parseBindHost
module.exports.allowedHostNames=allowedHostNames

const startupResources=new Map()
window.loadCircuitMindScript=(name,timeoutMs=6000)=>{
 if(!startupResources.has(name)){
 const resource=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  const finish=error=>{
   clearTimeout(timer)
   script.onload=script.onerror=null
   if(error){script.remove();reject(error)}else resolve()
  }
  const timer=setTimeout(()=>finish(Error('Optional resource timed out')),timeoutMs)
  script.onload=()=>finish()
  script.onerror=()=>finish(Error('Optional resource unavailable'))
  script.src=name
  document.head.append(script)
 })
 startupResources.set(name,resource)
 resource.catch(()=>{if(startupResources.get(name)===resource)startupResources.delete(name)})
 }
 return startupResources.get(name)
}

// The large physical definitions are only needed when the library is opened.
// These data files are independent; catalog.js consumes them after all load.
window.loadCircuitMindCatalog=()=>{
 const data=['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js',
  'package-art-manifest.js','shared-module-art-manifest.js','shared-source-illustrations.js']
 return Promise.all(data.map(name=>window.loadCircuitMindScript(name,30000)))
  .then(()=>window.loadCircuitMindScript('catalog.js',30000))
}

function startCircuitMind(){
 const status=document.getElementById('startupStatus')
 const splash=document.getElementById('splash')
 const warn=message=>{status.textContent=message;status.hidden=false}
 try{
  edit()
  fit()
  go(location.hash||'Learn')
  document.documentElement.dataset.startup='ready'
  if(!storageOK)warn('Saved workspace could not be opened or storage is unavailable. This session will not overwrite the saved project.')
  if(typeof inspectElectricalSafety!=='function')warn('Some CircuitGuard checks are unavailable. Studio can still edit and save circuits.')
 }catch(error){
  console.error('CircuitMind startup failed',error)
  document.documentElement.dataset.startup='failed'
  warn('Studio could not initialize. Reload the page to retry.')
 }finally{
  splash.hidden=true
 }
}

$('scanProject').onclick=()=>{
 window.CircuitMindWarningUI?.evaluate('final-review')
 const report=reportFor(project)
 $('scanDetails').replaceChildren()
 let count=0
 report.audits.forEach((audit,i)=>{
  const {circuit,issues,scan,checks,supporting:extra}=auditStudioCircuit(project.circuits[i],i,audit)
  const section=document.createElement('section');section.className='scan-circuit'
  const button=document.createElement('button')
  button.textContent=circuit+' · '+checks.length+' checks · '+issues.length+' findings ↗'
  button.onclick=()=>{$('scanDialog').close();selectCircuit(i);go('Studio')}
  section.append(button)
  const group=(title,rows,open=false)=>{
   if(!rows.length)return
   const details=document.createElement('details'),heading=document.createElement('summary')
   details.open=open;heading.textContent=title+' · '+rows.length;details.append(heading)
   for(const [kind,text] of rows){
    const row=document.createElement('div'),label=document.createElement('strong'),body=document.createElement('p')
    row.className='scan-finding';label.textContent=kind;body.textContent=text
    row.append(label,body);details.append(row)
   }
   section.append(details)
  }
  group('Circuit findings',issues,true)
  group('Supporting requirements',scan.requirements.map(item=>[item.state+' · '+item.id,item.detail]))
  group('Incomplete checks',scan.warnings.map(warning=>['Incomplete',warning]))
  group('Dependency findings',extra.map(f=>[f.severity+' · '+f.kind,f.component+': '+f.reason]))
  $('scanDetails').append(section)
  count+=scan.requirements.length+extra.length
 })
 $('scanSummary').textContent=report.audits.length+' circuits reviewed · '+count+' dependency checks. Ratings and return paths are user inputs. Battery protection, transients and actual wiring remain unverified.'
 $('scanDialog').showModal()
}

startCircuitMind()

requestAnimationFrame(()=>setTimeout(()=>{
 if(document.documentElement.dataset.startup!=='ready')return
 window.loadCircuitMindScript('component-intelligence.js').then(()=>window.loadCircuitMindScript('enrichment.js')).then(()=>{
  if(typeof window.setElectricalInspectorLoad!=='function')throw Error('Electrical inspector unavailable')
  window.setElectricalInspectorLoad(d.loads[idx])
  return Promise.allSettled(['electrical-validation-ui.js','supporting-requirements-ui.js','enrichment-dashboard.js']
   .map(name=>window.loadCircuitMindScript(name)))
 }).then(results=>{
  if(results.some(result=>result.status==='rejected')){
   const notice=document.createElement('small')
   notice.textContent='Some electrical evidence views are unavailable. CircuitGuard remains accessible.'
   $('electricalInspector').after(notice)
  }
 }).catch(()=>{
  $('electricalInspector').textContent='Electrical Intelligence could not load. CircuitGuard and Studio remain accessible.'
 })
},0))

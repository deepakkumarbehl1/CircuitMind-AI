// Contextual Mentor presentation adapter. Mentor remains the primary intelligence layer;
// the Smart Hardware Advisor contributes deterministic purchasing and compatibility evidence.
const mentorTabs=['recommendations','architecture','compatibility','bom','troubleshooting','corrections']
let mentorAdapter=null,mentorSnapshot={},mentorActive='recommendations',mentorRenderPending=false
let lastPurchaseReport=null
const mentorList=value=>Array.isArray(value)?value:(value==null?[]:[value])
function mentorText(value){return typeof value==='string'?value:value?.message||value?.title||JSON.stringify(value)}
function mentorSourceUrl(value){
 const candidate=typeof value?.source==='string'?value.source:(value?.source?.url||value?.url||value?.productUrl)
 if(!candidate||typeof URL!=='function')return null
 try{const url=new URL(candidate);return url.protocol==='https:'?url.href:null}catch{return null}
}
function advisorFor(context){
 const api=window.CircuitMindHardwareAdvisor
 if(!api?.createHardwareAdvisor)return null
 try{return api.createHardwareAdvisor({inspectElectricalSafety:window.inspectElectricalSafety,analyzePowerTree:window.analyzePowerTree,resolveDependencies:window.resolveDependencies,registry:context?.registry||window.CircuitMindPhysicalLibrary,profiles:window.CircuitMindElectricalProfiles,planVoltageDivider:window.CircuitMindCorrections?.planVoltageDivider})}catch(error){return {error}}
}
const purchaseNormalize=value=>String(value??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'')
const purchaseTokens=(value,max=32)=>String(value??'').split(/[\n,;]+/).map(item=>item.trim()).filter(Boolean).slice(0,max)
const purchaseNumber=id=>{const value=Number(document.getElementById(id)?.value);return Number.isFinite(value)&&value>=0?value:null}
function resolvePurchaseItem(label,context,index=0){
 const name=String(label||'').trim(), normalized=purchaseNormalize(name), registry=context?.registry||window.CircuitMindPhysicalLibrary
 let matches=[]
 try{matches=typeof registry?.search==='function'?registry.search(name,{limit:8}):[]}catch{}
 const exact=Array.isArray(matches)?matches.find(item=>purchaseNormalize(item?.name)===normalized||purchaseNormalize(item?.variant)===normalized||mentorList(item?.aliases).some(alias=>purchaseNormalize(alias)===normalized)):null
 const candidate=exact||matches?.[0]||null
 const profiles=context?.profiles||window.CircuitMindElectricalProfiles||{}
 const profile= candidate&&typeof profiles==='object'?Object.values(profiles).find(item=>purchaseNormalize(item?.variant)===purchaseNormalize(candidate.variant)||purchaseNormalize(item?.variant)===normalized):null
 if(candidate)return {...candidate,...(profile||{}),resolution:exact?'exact':'search-candidate'}
 return {id:'proposal:'+purchaseNormalize(name||('component-'+index)),name:name||('Component '+(index+1)),variant:name||null,resolution:'unknown',evidenceKind:'unknown'}
}
function purchaseInputFromForm(context){
 const components=purchaseTokens(document.getElementById('prePurchaseComponents')?.value).map((name,index)=>resolvePurchaseItem(name,context,index))
 const controllerName=String(document.getElementById('prePurchaseController')?.value||'').trim()
 const type=String(document.getElementById('prePurchasePowerType')?.value||'').trim()
 const voltage=purchaseNumber('prePurchaseVoltage'),currentCapacity=purchaseNumber('prePurchaseCurrent')
 const powerSource=(type||voltage!==null||currentCapacity!==null)?{type,voltage,currentCapacity}:null
 return {proposedComponents:components,intendedFunctionality:String(document.getElementById('prePurchaseIntent')?.value||'').trim(),controller:controllerName?resolvePurchaseItem(controllerName,context):null,powerSource,availableInventory:purchaseTokens(document.getElementById('prePurchaseInventory')?.value).map((name,index)=>resolvePurchaseItem(name,context,index))}
}
function purchaseMessages(items){return mentorList(items).map(item=>typeof item==='string'?{message:item}:({...item,message:item?.message||item?.reason||item?.specification||item?.name||'Requirement requires review.'}))}
function renderPurchaseReport(report){
 const host=document.getElementById('prePurchaseResults'),status=document.getElementById('prePurchaseStatus');if(!host)return report
 host.replaceChildren()
 const findings=mentorList(report?.prePurchaseFindings),requirements=mentorList(report?.requirements),gaps=mentorList(report?.inventoryGaps)
 const critical=findings.filter(item=>item?.severity==='Critical').length,unknown=findings.filter(item=>item?.verification==='unknown'||item?.severity==='Unknown').length
 if(status)status.textContent=`${critical} critical finding${critical===1?'':'s'} · ${unknown} unknown · ${requirements.length} supporting requirement${requirements.length===1?'':'s'} · ${gaps.length} inventory gap${gaps.length===1?'':'s'}`
 const summary=document.createElement('p');summary.className='pre-purchase-summary';summary.textContent='Pre-purchase analysis is deterministic and source-aware. Unknown specifications remain unresolved; supplier price and stock are never inferred.';host.append(summary)
 const addSection=(title,items)=>{if(!items.length)return;const heading=document.createElement('strong');heading.textContent=title;host.append(heading);items.forEach(item=>{const row=document.createElement('div');const severity=String(item?.severity||item?.class||item?.verification||'Review').toLowerCase();row.className='pre-purchase-row '+(severity.includes('critical')?'critical':severity.includes('unknown')?'unknown':'');row.textContent=[item?.severity||item?.class||item?.verification,item?.component,item?.message||item?.reason||item?.specification||item?.name].filter(Boolean).join(' · ');const source=mentorSourceUrl(item);if(source){const link=document.createElement('a');link.href=source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open verified source';row.append(' ',link)}host.append(row)})}
 addSection('Compatibility findings',findings);addSection('Supporting requirements',requirements);addSection('Inventory gaps',gaps);return report
}
function analyzePurchaseFromForm(){
 const context=mentorSnapshot||{},advisor=advisorFor(context),status=document.getElementById('prePurchaseStatus')
 if(!advisor||advisor.error||typeof advisor.analyzePurchase!=='function'){if(status)status.textContent='Pre-purchase analysis is unavailable. Existing Mentor guidance remains active.';return null}
 try{const input=purchaseInputFromForm(context),report=advisor.analyzePurchase(input);lastPurchaseReport=report;mentorSnapshot={...mentorSnapshot,prePurchaseReport:report};renderPurchaseReport(report);renderMentor();window.dispatchEvent(new CustomEvent('circuitmind:pre-purchase',{detail:{input,report}}));return report}catch(error){if(status)status.textContent='Pre-purchase analysis could not run safely: '+error.message;return null}
}
function setupPurchaseForm(){
 const form=document.getElementById('prePurchaseForm');if(!form)return
 form.onsubmit=event=>{event.preventDefault();analyzePurchaseFromForm()}
 document.getElementById('prePurchaseClear')?.addEventListener('click',()=>{form.reset();const host=document.getElementById('prePurchaseResults');host?.replaceChildren();const status=document.getElementById('prePurchaseStatus');if(status)status.textContent='';delete mentorSnapshot.prePurchaseReport;renderMentor()})
}
function localMentorAdapter(){
 const engine=window.CircuitMindMentor
 if(!engine)return null
 const response=context=>engine.buildMentorResponse({prompt:context?.brief||[context?.project?.name,context?.circuit?.name,context?.circuit?.board].filter(Boolean).join(' '),circuit:context?.circuit||{},registry:context?.registry||null,audit:context?.audit||{},simulation:context?.simulation||null,correctionPlan:context?.correctionPlan||null})
 return {get(tab,context){
 const result=response(context),advanced=result.advanced||{},advisor=advisorFor(context),report=advisor&&!advisor.error?(()=>{try{return advisor.analyze({circuit:context?.circuit||{},profiles:context?.profiles||{}})}catch{return null}})():null,purchase=context?.prePurchaseReport,warningReport=context?.warningReport
  const purchaseFindings=purchaseMessages(purchase?.prePurchaseFindings),purchaseRequirements=purchaseMessages(purchase?.requirements)
  const warningFindings=purchaseMessages(warningReport?.warnings?.map(item=>({...item,message:item.explanation,component:item.affected?.components?.join(', '),severity:item.severity})))
  if(tab==='recommendations')return [{message:result.beginner}].concat(mentorList(advanced.recommendations),report?report.bom:[],purchaseRequirements,result.actions.map(message=>({message})))
  if(tab==='architecture')return [advanced.architecture||{message:'No architecture proposal is available yet.'}]
  if(tab==='compatibility')return mentorList(advanced.findings).concat(report?.compatibility||[]).concat(purchaseFindings).concat(warningFindings).concat(mentorList(advanced.pinPlan?.recommendations)).concat(advanced.pinPlan?.conflicts||[])
  if(tab==='bom')return mentorList(advanced.artifacts?.bom).concat(report?.bom||[]).concat(purchase?.bom||[]).concat(advanced.artifacts?.assembly||[]).map(item=>typeof item==='string'?{message:item}:item)
  if(tab==='troubleshooting')return mentorList(advanced.findings).concat(report?.findings||[]).concat(purchaseFindings).concat(warningFindings).concat([{message:advanced.simulation?.message||'No simulation reading has been run.'}])
  if(tab==='corrections')return mentorList(advanced.proposals).concat(report?.corrections||[]).concat([{message:'Approval is required before any correction changes the circuit.'}])
  return [{message:result.beginner}]
 }}
}
function renderMentor(){const host=document.getElementById('mentorContent'),state=document.getElementById('mentorState');if(!host)return;document.querySelectorAll('[data-mentor-tab]').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.mentorTab===mentorActive)));let items=[];try{items=mentorAdapter?.get?.(mentorActive,mentorSnapshot)||[]}catch(error){items=[{message:'Mentor adapter unavailable: '+error.message}]};if(!Array.isArray(items))items=[items];host.replaceChildren();if(!items.length){host.textContent=mentorAdapter?'No '+mentorActive+' guidance is available for this context.':'Ready for the autonomous Mentor adapter.'}else items.forEach(item=>{const row=document.createElement('div');row.className='mentor-item';row.textContent=mentorText(item);const source=mentorSourceUrl(item);if(source){const link=document.createElement('a');link.href=source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open verified source';row.append(' ',link)}else if(mentorActive==='bom'&&item?.missing===true){const note=document.createElement('small');note.textContent='No verified supplier link is available offline.';row.append(' ',note)}if(item?.requiresApproval===true||item?.approved===true){const button=document.createElement('button');button.className='mentor-action';button.textContent='Preview correction';button.onclick=()=>window.dispatchEvent(new CustomEvent('mentor:correction-preview',{detail:item}));row.append(' ',button)}host.append(row)});if(state)state.textContent=mentorAdapter?'connected · contextual':'integration point'}
function registerMentorAdapter(adapter){if(!adapter||typeof adapter.get!=='function')throw Error('Mentor adapter must expose get(tab, context).');mentorAdapter=adapter;renderMentor();return {registered:true,tabs:mentorTabs.slice()}}
function scheduleMentorRender(){
 if(mentorRenderPending)return
 mentorRenderPending=true
 const run=()=>{mentorRenderPending=false;renderMentor()}
 if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:250})
 else if(typeof setTimeout==='function')setTimeout(run,0)
 else run()
}
function updateMentorContext(snapshot){const previousPurchase=mentorSnapshot?.prePurchaseReport,previousWarnings=mentorSnapshot?.warningReport;mentorSnapshot=snapshot&&typeof snapshot==='object'?{...snapshot}:{};if(!mentorSnapshot.prePurchaseReport&&previousPurchase)mentorSnapshot.prePurchaseReport=previousPurchase;if(!mentorSnapshot.warningReport&&previousWarnings)mentorSnapshot.warningReport=previousWarnings;scheduleMentorRender()}
window.CircuitMindHardwareAdvisorUI={analyzePurchase:analyzePurchaseFromForm,renderPurchaseReport,purchaseInputFromForm,getLastReport:()=>lastPurchaseReport}
window.CircuitMindMentorUI={registerMentorAdapter,updateMentorContext,renderMentor,tabs:mentorTabs,analyzePurchase:analyzePurchaseFromForm}
window.addEventListener('load',()=>{registerMentorAdapter(localMentorAdapter()||{get:()=>[]});document.querySelectorAll('[data-mentor-tab]').forEach(button=>{button.onclick=()=>{mentorActive=button.dataset.mentorTab;renderMentor()}});setupPurchaseForm();renderMentor();window.dispatchEvent(new CustomEvent('mentor:ready'))})

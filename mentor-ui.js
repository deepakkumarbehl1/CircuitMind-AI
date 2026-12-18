// Contextual Mentor presentation adapter. Mentor remains the primary intelligence layer;
// the Smart Hardware Advisor contributes deterministic purchasing and compatibility evidence.
const mentorTabs=['recommendations','architecture','compatibility','bom','troubleshooting','corrections']
let mentorAdapter=null,mentorSnapshot={},mentorActive='recommendations',mentorRenderPending=false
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
function localMentorAdapter(){
 const engine=window.CircuitMindMentor
 if(!engine)return null
 const response=context=>engine.buildMentorResponse({prompt:context?.brief||[context?.project?.name,context?.circuit?.name,context?.circuit?.board].filter(Boolean).join(' '),circuit:context?.circuit||{},registry:context?.registry||null,audit:context?.audit||{},simulation:context?.simulation||null,correctionPlan:context?.correctionPlan||null})
 return {get(tab,context){
  const result=response(context),advanced=result.advanced||{},advisor=advisorFor(context),report=advisor&&!advisor.error?(()=>{try{return advisor.analyze({circuit:context?.circuit||{},profiles:context?.profiles||{}})}catch{return null}})():null
  if(tab==='recommendations')return [{message:result.beginner}].concat(mentorList(advanced.recommendations),report?report.bom:[],result.actions.map(message=>({message})))
  if(tab==='architecture')return [advanced.architecture||{message:'No architecture proposal is available yet.'}]
  if(tab==='compatibility')return mentorList(advanced.findings).concat(report?.compatibility||[]).concat(mentorList(advanced.pinPlan?.recommendations)).concat(advanced.pinPlan?.conflicts||[])
  if(tab==='bom')return mentorList(advanced.artifacts?.bom).concat(report?.bom||[]).concat(advanced.artifacts?.assembly||[]).map(item=>typeof item==='string'?{message:item}:item)
  if(tab==='troubleshooting')return mentorList(advanced.findings).concat(report?.findings||[]).concat([{message:advanced.simulation?.message||'No simulation reading has been run.'}])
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
function updateMentorContext(snapshot){mentorSnapshot=snapshot&&typeof snapshot==='object'?snapshot:{};scheduleMentorRender()}
window.CircuitMindMentorUI={registerMentorAdapter,updateMentorContext,renderMentor,tabs:mentorTabs}
window.addEventListener('load',()=>{registerMentorAdapter(localMentorAdapter()||{get:()=>[]});document.querySelectorAll('[data-mentor-tab]').forEach(button=>{button.onclick=()=>{mentorActive=button.dataset.mentorTab;renderMentor()}});renderMentor();window.dispatchEvent(new CustomEvent('mentor:ready'))})

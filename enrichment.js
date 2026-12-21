(function(){
 'use strict'
 const textValue=value=>Array.isArray(value)?value.join(', '):typeof value==='object'&&value!==null?JSON.stringify(value):String(value??'Unknown')
 const selectedName=load=>String(load?.name||load?.profile||'unknown')
 const registerProfile=result=>{const profiles=window.CircuitMindElectricalProfiles;if(!profiles||typeof profiles!=='object'||Array.isArray(profiles))return;const identity=String(result?.identity||result?.variant||'unknown').trim();if(identity&&identity!=='unknown')profiles['dynamic:'+identity]=(result.registryProfile||result)}
 async function save(load,result){
  const before=window.CircuitMindStudio?.getAudit?.()||null
  try{
   if(window.CircuitMindComponentIntelligence?.attachElectricalProfile)window.CircuitMindComponentIntelligence.attachElectricalProfile(load,result)
   else load.electricalEvidence=result
  }catch(error){
   const host=document.getElementById('electricalInspector'),notice=document.createElement('p')
   notice.setAttribute('role','alert');notice.textContent='Evidence rejected: '+(error.message||'the document does not match the selected variant.');host?.append(notice)
   return {ok:false,error}
  }
  registerProfile(result)
  if(typeof edit==='function')edit()
  const after=window.CircuitMindStudio?.reassess?.()||window.CircuitMindStudio?.getAudit?.()||null
  result.reassessment=window.CircuitMindComponentIntelligence?.reassessment?.(before,after)||null
  if(typeof edit==='function')edit()
  try{const key=selectedName(load).toLowerCase(),all=JSON.parse(localStorage.cmElectricalProfiles||'{}');all[key]=result;localStorage.cmElectricalProfiles=JSON.stringify(all)}catch{}
  render();window.dispatchEvent(new CustomEvent('datasheet-profile-attached',{detail:{component:load,profile:result,reassessment:result.reassessment}}))
  return {ok:true,result}
 }
 function render(){
  const host=document.getElementById('electricalInspector');if(!host)return
  const load=window.__circuitmindSelectedLoad
  if(!load){host.innerHTML='<small>Select a placed component to inspect electrical intelligence.</small>';return}
  const evidence=load.electricalEvidence
  host.replaceChildren()
  const heading=document.createElement('h3');heading.textContent='Electrical intelligence';host.append(heading)
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent=evidence?'Status: '+(evidence.status||'unknown')+' · '+(evidence.source||evidence.sources?.[0]||'local evidence'):'No enriched profile yet · unknowns remain unresolved';host.append(status)
  if(evidence){
   const identity=document.createElement('p');identity.textContent='Selected variant: '+selectedName(load)+(evidence.identityRecord?.componentKind&&evidence.identityRecord.componentKind!=='unknown'?' · '+evidence.identityRecord.componentKind:'');host.append(identity)
   if(evidence.document?.revision||evidence.documentRevision){const p=document.createElement('p');p.textContent='Document revision: '+(evidence.document?.revision||evidence.documentRevision);host.append(p)}
   if(/^https:\/\//i.test(evidence.sourceUrl||evidence.source||'')){const p=document.createElement('p'),a=document.createElement('a');a.href=evidence.sourceUrl||evidence.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Source document ↗';p.append(a);host.append(p)}
   for(const[k,v]of Object.entries(evidence.fields||{})){
    if(k==='pinFunctions'&&v?.value&&typeof v.value==='object'){
     const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Documented terminal functions';details.append(summary)
     for(const pad of (load.definition?.pads||[])){if(!v.value[pad.id])continue;const row=document.createElement('p');row.textContent=pad.label+' · '+v.value[pad.id];details.append(row)}host.append(details);continue
    }
    const p=document.createElement('p');p.textContent=k+': '+textValue(v?.value??v)+' · '+(v?.confidence||v?.status||(v?.source?'source-backed':'unknown'))+(v?.source?' · '+v.source:'');host.append(p)
   }
   if(evidence.conditions?.length){const p=document.createElement('p');p.textContent='Conditions: '+evidence.conditions.join(' · ');host.append(p)}
   if(evidence.conflicts?.length){const p=document.createElement('p');p.textContent='Conflicting evidence: '+evidence.conflicts.map(x=>x.field||'unknown field').join(', ');host.append(p)}
   if(evidence.validation?.findings?.length){const p=document.createElement('p');p.textContent='Validation requires review: '+evidence.validation.findings.map(x=>x.detail||x.kind).join(' · ');host.append(p)}
   if(evidence.unknownFields?.length){const p=document.createElement('p');p.textContent='Unknown fields: '+evidence.unknownFields.join(', ');host.append(p)}
   if(evidence.evidence?.length){const p=document.createElement('p');p.textContent='Evidence pages: '+[...new Set(evidence.evidence.map(x=>x.page).filter(Boolean))].join(', ');host.append(p)}
   if(evidence.unsupported){const p=document.createElement('p');p.textContent=evidence.unsupported;host.append(p)}
   if(evidence.registryProfile?.version){const p=document.createElement('p');p.textContent='Registry profile: v'+evidence.registryProfile.version+' · source-backed fields remain separate from unknowns';host.append(p)}
  }
  const autoLabel=document.createElement('label'),auto=document.createElement('input');auto.type='checkbox';try{auto.checked=localStorage.cmAutoDatasheet==='true'}catch{}autoLabel.append(auto,' Automatically find manufacturer documents');auto.onchange=()=>{try{localStorage.cmAutoDatasheet=String(auto.checked)}catch{}if(auto.checked&&!evidence)discover.click()};host.append(autoLabel)
  const discover=document.createElement('button');discover.type='button';discover.textContent='Find manufacturer datasheet';discover.onclick=async()=>{status.textContent='Searching authoritative manufacturer sources…';try{const response=await fetch('/discover',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:selectedName(load)})});const data=await response.json();if(!response.ok||!data.results?.length){status.textContent='No verified manufacturer document found. Upload one or provide an official link.';return}const wanted=selectedName(load).toLowerCase().replace(/[^a-z0-9]/g,''),candidates=data.results.filter(x=>/Manufacturer PDF/i.test(x.kind)&&x.url),pick=candidates.find(x=>{const got=String(x.name||'').toLowerCase().replace(/[^a-z0-9]/g,'');return got===wanted||got.includes(wanted)||wanted.includes(got)});if(!pick){status.textContent='Documents found, but no exact variant match was verified. Review a candidate before attaching it.';for(const candidate of candidates.slice(0,5)){const row=document.createElement('p'),link=document.createElement('a'),use=document.createElement('button');link.href=candidate.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=(candidate.name||'Candidate')+' ↗';use.type='button';use.textContent='Review PDF';use.onclick=()=>readSheet(candidate);row.append(link,' ',use);host.append(row)}return}status.textContent='Found exact variant '+pick.name+' · downloading and analysing…';readSheet(pick)}catch{status.textContent='Documentation discovery unavailable. Upload one or provide an official link.'}};host.append(discover)
  const linkForm=document.createElement('form');linkForm.setAttribute('aria-label','Analyze official documentation link');const linkLabel=document.createElement('label'),linkInput=document.createElement('input'),linkButton=document.createElement('button');linkInput.type='url';linkInput.required=true;linkInput.maxLength=1500;linkInput.placeholder='https://manufacturer.example/datasheet.pdf';linkInput.setAttribute('aria-label','Official datasheet URL');linkLabel.append('Official PDF link ',linkInput);linkButton.type='submit';linkButton.textContent='Analyze link';linkForm.append(linkLabel,linkButton);linkForm.onsubmit=event=>{event.preventDefault();try{const url=new URL(linkInput.value.trim());if(url.protocol!=='https:'||url.username||url.password)throw Error('Use a credential-free HTTPS URL.');status.textContent='Retrieving official documentation…';readSheet({name:selectedName(load),url:url.href})}catch(error){status.textContent=error.message}};host.append(linkForm)
  const upload=document.createElement('input');upload.type='file';upload.accept='.pdf,application/pdf';upload.setAttribute('aria-label','Upload datasheet PDF');upload.onchange=event=>{const file=event.target.files[0];if(file&&typeof readSheet==='function')readSheet(file);upload.value=''};host.append(upload)
  const form=document.createElement('form');form.innerHTML='<textarea name=text maxlength="100000" rows="3" placeholder="Paste datasheet text"></textarea><input name=source maxlength="500" placeholder="Source reference"><button>Enrich and rescan</button>';form.onsubmit=async event=>{event.preventDefault();const data=new FormData(form),text=String(data.get('text')||'');if(!text){status.textContent='Provide evidence text, an official PDF link or upload a PDF.';return}try{const response=await fetch('/enrich',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,source:String(data.get('source')||'local-document'),variant:selectedName(load)})});if(!response.ok)throw Error();await save(load,await response.json())}catch{status.textContent='Enrichment failed safely; circuit data unchanged.'}};host.append(form)
  if(auto.checked&&!evidence)setTimeout(()=>discover.click(),0)
 }
 window.addEventListener('datasheet-extracted',async event=>{const load=window.__circuitmindSelectedLoad;if(!load)return;const source=event.detail.source||{};if(event.detail.cached&&source.hash&&load.electricalEvidence?.documentHash===source.hash&&load.electricalEvidence?.identity===selectedName(load)){render();return}try{const response=await fetch('/enrich-rows',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rows:event.detail.rows,source:source.file||'uploaded.pdf',variant:selectedName(load)})});if(response.ok){const result=await response.json();result.sourceUrl=source.url||null;result.documentRevision=source.revision||null;result.documentHash=source.hash||null;await save(load,result)}else{const message=document.getElementById('sheetStatus');if(message)message.textContent=response.status===401?'Sign in to attach electrical evidence.':'Electrical evidence could not be processed; the circuit was unchanged.'}}catch{const message=document.getElementById('sheetStatus');if(message)message.textContent='Electrical evidence could not be processed; the circuit was unchanged.'}})
 window.refreshElectricalInspector=render
 window.setElectricalInspectorLoad=load=>{window.__circuitmindSelectedLoad=load;try{if(!load.electricalEvidence){const all=JSON.parse(localStorage.cmElectricalProfiles||'{}');load.electricalEvidence=all[selectedName(load).toLowerCase()]||null}if(load.electricalEvidence)registerProfile(load.electricalEvidence)}catch{}render()}
 window.addEventListener('load',()=>{if(window.__circuitmindPendingLoad)window.setElectricalInspectorLoad(window.__circuitmindPendingLoad);else render()})
 // Keep the existing compact range, supporting-requirement and validation
 // adapters independent of the base inspector rendering.
 const refreshExtras=()=>{const host=document.getElementById('electricalInspector'),load=window.__circuitmindSelectedLoad,e=load?.electricalEvidence;if(!host||!e)return;const previous=host.querySelector('[data-electrical-ranges]');if(previous?.electricalEvidence===e)return;previous?.remove();const rows=Object.entries(e.fields||{}).filter(([,v])=>v?.normalized&&(v.normalized.minimum!==null||v.normalized.typical!==null||v.normalized.maximum!==null));if(!rows.length)return;const details=document.createElement('details');details.dataset.electricalRanges='true';details.electricalEvidence=e;const summary=document.createElement('summary');summary.textContent='Normalized engineering values';details.append(summary);for(const[k,v]of rows){const p=document.createElement('p'),n=v.normalized;p.textContent=k+': min '+(n.minimum??'—')+' · typical '+(n.typical??'—')+' · max '+(n.maximum??'—')+' '+(n.unit||'')+(v.ratingType?' · '+v.ratingType:'');details.append(p)}if(e.conditions?.length){const p=document.createElement('p');p.textContent='Conditions: '+e.conditions.join(' · ');details.append(p)}host.append(details)}
 new MutationObserver(refreshExtras).observe(document.documentElement,{subtree:true,childList:true});window.addEventListener('datasheet-extracted',()=>setTimeout(refreshExtras,0));setInterval(refreshExtras,500)
 window.addEventListener('datasheet-profile-attached',event=>{const host=document.getElementById('electricalInspector'),reassessment=event.detail?.reassessment;if(!host||!reassessment)return;host.querySelector('[data-reassessment]')?.remove();const p=document.createElement('p');p.dataset.reassessment='true';p.textContent='CircuitGuard reassessment: '+reassessment.beforeCount+' → '+reassessment.afterCount+' findings. '+reassessment.summary;host.append(p)})
}())

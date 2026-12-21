// Deterministic supporting-component rules driven by documented profiles and actual nets.
function hasDocumentedI2cPullups(profile){
 const evidence=profile.onboardPullups
 if(!evidence||!/^https:\/\//i.test(evidence.source||'')||!Array.isArray(evidence.connections))return false
 const valid=evidence.connections.filter(r=>['SDA','SCL'].includes(r.role)&&r.railPin&&r.signalPin&&
  r.resistor&&Number.isFinite(r.resistanceOhm)&&r.resistanceOhm>0)
 return valid.some(a=>a.role==='SDA'&&valid.some(b=>b.role==='SCL'&&a.railPin===b.railPin&&a.resistor!==b.resistor&&a.signalPin!==b.signalPin))
}
function resolveDependencies(component,netlist=[],profiles={},context){
 const p=profiles[component.profile||component.id]||component.electrical||{},out=[],has=k=>netlist.some(n=>n.kind===k||n.category===k||n.label===k),requirements=component.supportingRequirements||p.supportingRequirements||[]
 for(const r of requirements){
  if(r.classification==='optional'||r.scope==='internal')continue
  const candidates=netlist.filter(n=>n&&(n.kind===r.kind||n.category===r.kind||
   (!context&&String(n.label||'').toLowerCase().includes(String(r.kind).replaceAll('-',' ')))))
  const finding=(reason,severity,missing)=>out.push({
   kind:r.kind,reason,severity,missing,specification:r.value||'Unknown',source:r.source,page:r.page,requirement:r
  })
  if(r.verification==='conflicting'||r.status==='conflicting'){
   finding('Conflicting documentation prevents a safe supporting-component decision.','Review',false)
  }else if(!candidates.length){
   const mandatory=r.classification==='mandatory'&&r.source&&r.source!=='unknown'
   finding('Documented '+r.classification+' requirement: '+(r.specification||r.kind),mandatory?'Critical':'Review',context?Boolean(mandatory):undefined)
  }else if(context){
   const pads=r.requiredPads
   const expected=Array.isArray(pads)&&pads.length===2?pads.map(pin=>context.netAt(context.instance,pin)):[]
   const usable=expected.length===2&&expected[0]&&expected[1]&&expected[0]!==expected[1]
   const evaluated=candidates.map(part=>{
    if(!usable||!part.source||!Array.isArray(part.pins)||part.pins.length!==2)return 'unknown'
    const actual=part.pins.map(pin=>context.netAt(part.instance,pin))
    if(!actual.every(Boolean))return 'unknown'
    const wired=actual.every((net,index)=>net===expected[index])||
     (r.nonpolar===true&&actual[0]===expected[1]&&actual[1]===expected[0])
    if(!wired)return 'elsewhere'
    return !r.value||String(part.rating).trim()===String(r.value).trim()?'matched':'rating'
   })
   if(!evaluated.includes('matched')){
    if(evaluated.every(state=>state==='elsewhere')&&r.classification==='mandatory'&&r.source&&r.source!=='unknown'){
     finding('Documented supporting component is missing from the required wire nets.','Critical',true)
    }else finding('Supporting component is present, but its required connections or documented value could not be verified.','Review',false)
   }
  }else if(candidates.every(n=>n.connected===false||r.value&&n.rating&&!String(n.rating).includes(String(r.value)))){
   finding('Supporting component is present but connection or documented rating is unsuitable.','Review',false)
  }
 }
 if(p.logicVoltage?.value==='Echo is 5V logic'&&!has('level-shifter')&&!has('voltage-divider'))out.push({kind:'voltage-divider',reason:'5V Echo must be reduced before a 3.3V GPIO',severity:'Critical'})
 const declaredInterfaces=p.interfaces||p.fields?.interfaces?.value
 const interfaces=Array.isArray(declaredInterfaces)?declaredInterfaces:[]
 if(interfaces.includes('I2C')&&!hasDocumentedI2cPullups(p)&&!has('pull-up')&&!requirements.some(r=>r.kind==='pull-up-resistor'))out.push({kind:'pull-up',reason:'I2C requires documented pull-up resistors unless already present',severity:'Review'})
 if(p.interfaces?.includes('PWM')&&!has('motor-decoupling'))out.push({kind:'motor-decoupling',reason:'Motor supply needs local bulk/ceramic decoupling',severity:'Warning'})
 if(p.current?.value&&/4A|1\.5A/.test(String(p.current.value))&&!has('power-supply'))out.push({kind:'power-supply',reason:'High-current load requires a documented supply and return path',severity:'Critical'})
 if(!has('common-ground')&&p.interfaces?.length)out.push({kind:'common-ground',reason:'Signal interfaces require a verified common ground',severity:'Review'})
 return out
}
if(typeof module!=='undefined')module.exports={resolveDependencies,hasDocumentedI2cPullups};else window.resolveDependencies=resolveDependencies

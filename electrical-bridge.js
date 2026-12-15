(function(){
 'use strict'
 // This bridge copies only source-backed limits into the existing audit
 // contracts. Documented ratings never become measured operating inputs.
 function evidenceNumber(v){
  const n=v?.normalized||v
  if(n&&Number.isFinite(n.typical))return n.typical
  if(n&&Number.isFinite(n.maximum)&&n.minimum===null)return n.maximum
  const m=String(v?.value??v??'').replace(/−/g,'-').match(/[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/)
  return m?Number(m[0]):NaN
 }
 function sourceField(fields,key,options={}){
  const field=fields?.[key]
  if(!field||field.status==='unknown'||field.conflict===true||field.confidence==='conflicting'||(options.requireSource!==false&&!field.source))return null
  const value=evidenceNumber(field)
  return Number.isFinite(value)?{value,source:field.source,condition:field.condition}:null
 }
 function setRating(target,key,field){
  if(!field)return
  if(!target[key]||target[key].source===undefined)target[key]=field
 }
 function mapStressRatings(load,fields){
  const target=load?.stressRatings
  const kind=target?.kind
  if(!target||!kind)return
  const copy=(from,to=from)=>setRating(target,to,sourceField(fields,from))
  if(kind==='resistor'){
   copy('resistanceOhms','resistanceOhms');copy('resistance','resistanceOhms')
   const tolerance=sourceField(fields,'toleranceFraction')||sourceField(fields,'tolerance')
   if(tolerance){const raw=String(fields.toleranceFraction?.value||fields.tolerance?.value||'');setRating(target,'toleranceFraction',{...tolerance,value:/%/.test(raw)?tolerance.value/100:tolerance.value})}
   copy('powerWatts','powerWatts');copy('powerRating','powerWatts')
  }else if(kind==='capacitor'){
   copy('capacitanceF','capacitanceF');copy('capacitance','capacitanceF');copy('voltageMax','voltageMax')
  }else if(kind==='diode'){
   copy('forwardCurrentMaxA');copy('reverseVoltageMax');copy('surgeCurrentMaxA','surgeCurrentMaxA')
  }else if(kind==='mosfet'){
   copy('drainVoltageMax');copy('drainCurrentMaxA');copy('onResistanceOhms');copy('powerWatts');copy('junctionMaximumC')
  }else if(kind==='motor'){
   copy('motorOperatingVoltageMax');copy('continuousCurrentMaxA');copy('peakCurrentMaxA')
  }else if(kind==='motor-driver'){
   copy('continuousCurrentMaxA');copy('peakCurrentMaxA')
  }else if(kind==='battery'||kind==='charger'){
   copy('chargeVoltageMax');copy('chargeCurrentMaxA')
  }else if(kind==='fuse'){
   copy('continuousCurrentMaxA');copy('voltageMax');copy('interruptCurrentMaxA')
  }
 }
 function applyElectricalEvidence(load){
  const e=load?.electricalEvidence
  if(!e)return load
  const fields=e.fields||{}
  load.electricalProfile={identity:e.identity||'unknown',variant:e.variant||e.identity||'unknown',identityRecord:e.identityRecord||null,fields,conditions:e.conditions||[],source:e.source||e.sources?.[0]||null,sources:e.sources||[],conflicts:e.conflicts||[],validation:e.validation||null,evidence:e.evidence||[],unknownFields:e.unknownFields||[],document:e.document||null,registryProfile:e.registryProfile||null,status:e.status||'unknown'}
  // `limit` is an explicit receiver input bound used by the legacy GPIO audit;
  // the actual signal voltage remains untouched.
  if(!Number.isFinite(load.limit)){
   const input=sourceField(fields,'inputLimits',{requireSource:false})
   if(input)load.limit=input.value
  }
  mapStressRatings(load,fields)
  return load
 }
 if(typeof module!=='undefined')module.exports={evidenceNumber,sourceField,mapStressRatings,applyElectricalEvidence}
 else window.CircuitMindElectricalBridge={evidenceNumber,sourceField,mapStressRatings,applyElectricalEvidence}
})()

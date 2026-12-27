// Conservative catalog evidence for exact records that carry an authoritative
// datasheet URL but do not yet have field-level electrical extraction.
// This is intentionally partial: a document link proves traceable identity
// evidence, not operating limits, pin behaviour or safety.
(function(root){
 'use strict'
 const unsupported=[
  'operatingVoltage','logicVoltage','inputVoltageLimits','outputVoltageLimits',
  'currentRequirements','absoluteMaximumRatings','gpioCapabilities',
  'communicationInterfaces','supportingCircuitry','protectionRequirements',
  'thermalLimits','simulationModel'
 ]
 function forProfile(profile){
  if(!profile||!/^https:\/\//i.test(String(profile.datasheet||'')))return null
  if(!String(profile.name||'').trim()||!String(profile.variant||'').trim())return null
  const source=String(profile.datasheet)
  const revision=String(profile.revision||'').trim()||null
  const revisionSource=/^https:\/\//i.test(String(profile.source||''))?String(profile.source):null
  return {
   schemaVersion:1,
   status:'partial',
   identity:profile.name,
   variant:profile.variant,
   revision,
   source,
   sources:[source],
   confidence:'source-backed',
   fields:{
    identity:{value:profile.name,source,ratingType:'datasheet-identity'},
    datasheetReference:{value:source,source,ratingType:'datasheet-reference'},
    ...(revision?{registryRevision:{value:revision,source:revisionSource||source,ratingType:'registry-source-revision'}}:{})
   },
   unknownFields:unsupported.slice(),
   conditions:['A traceable datasheet reference is available. Electrical values require field-level extraction and review.'],
   evidence:[{type:'datasheet-reference',source,fields:['identity','datasheetReference']},...(revision?[{type:'registry-revision',source:revisionSource||source,fields:['registryRevision']}]:[])]
  }
 }
 const api={for:forProfile,unsupportedFields:unsupported.slice()}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindSourceBackedProfileEvidence=api
})(typeof window!=='undefined'?window:globalThis)

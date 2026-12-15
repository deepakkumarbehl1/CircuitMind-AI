// Shared contract for variant-safe datasheet attachment and electrical reassessment.
// This module does not invent artwork, terminals, dimensions or electrical values.
(function(root){
 'use strict'
 const VERSION=2
 const clean=value=>String(value??'').normalize('NFKC').trim()
 const key=value=>clean(value).toLowerCase().replace(/[^a-z0-9]+/g,'')
 function identityRecord(input={}){
  const source=input.identity&&typeof input.identity==='object'?input.identity:input
  const kind=clean(source.componentKind||source.kind||'unknown').toLowerCase()||'unknown'
  return {manufacturer:clean(source.manufacturer)||null,partNumber:clean(source.partNumber||source.part||'')||null,family:clean(source.family)||null,variant:clean(source.variant||source.name||'')||null,revision:clean(source.revision||source.hardwareRevision||'')||null,componentKind:kind}
 }
 function identityKey(identity){const i=identityRecord(identity);return [i.manufacturer,i.partNumber,i.variant,i.revision,i.componentKind].map(key).join('|')}
 function compareIdentity(selected,candidate){
  const a=identityRecord(selected),b=identityRecord(candidate),fields=['manufacturer','partNumber','variant','revision']
  const mismatches=fields.filter(field=>a[field]&&b[field]&&key(a[field])!==key(b[field]))
  if(mismatches.length)return {status:'mismatch',mismatches,selected:a,candidate:b}
  if(a.componentKind!=='unknown'&&b.componentKind!=='unknown'&&a.componentKind!==b.componentKind)
   return {status:'mismatch',mismatches:['componentKind'],selected:a,candidate:b}
  if(!a.variant||!b.variant)return {status:'ambiguous',mismatches:[],selected:a,candidate:b}
  if(key(a.variant)!==key(b.variant))return {status:'mismatch',mismatches:['variant'],selected:a,candidate:b}
  return {status:'exact',mismatches:[],selected:a,candidate:b}
 }
 function createUnknownComponent(input={}){
  const identity=identityRecord(input)
  return {schemaVersion:VERSION,status:'unverified',identity,physical:{asset:null,thumbnail:null,width:null,height:null,terminals:[]},electricalProfile:null,evidence:{status:'unknown',sources:[],pages:[],license:null},placementEligible:false,unresolved:['physical artwork','documented terminals','physical dimensions']}
 }
 function attachElectricalProfile(component,profile){
  if(!component||typeof component!=='object')throw Error('A component instance is required.')
  if(!profile||typeof profile!=='object')throw Error('A validated electrical profile is required.')
  const selected=identityRecord(component),provided=identityRecord({variant:profile.identity||profile.variant,manufacturer:profile.manufacturer,partNumber:profile.partNumber,revision:profile.documentRevision,componentKind:profile.componentKind})
  const match=compareIdentity(selected,provided)
  if(match.status!=='exact')throw Error('Electrical evidence does not match the selected hardware variant.')
  component.electricalEvidence=profile
  component.electricalProfile={identity:profile.identity||selected.variant,variant:selected.variant,identityRecord:profile.identityRecord||provided,fields:profile.fields||{},conditions:profile.conditions||[],sources:profile.sources||[profile.source].filter(Boolean),conflicts:profile.conflicts||[],validation:profile.validation||null,evidence:profile.evidence||[],unknownFields:profile.unknownFields||[],document:profile.document||null,registryProfile:profile.registryProfile||null,status:profile.status||'unknown'}
  component.registryElectricalProfile=profile.registryProfile||null
  return component
 }
 function findingKey(finding){return [finding?.rule,finding?.kind,finding?.message,finding?.component,finding?.requirement?.id].filter(Boolean).join('|')}
 function reassessment(before,after){
  const beforeFindings=Array.isArray(before?.issues)?before.issues.map(item=>Array.isArray(item)?{severity:item[0],message:item[1]}:item):Array.isArray(before?.findings)?before.findings:[]
  const afterFindings=Array.isArray(after?.issues)?after.issues.map(item=>Array.isArray(item)?{severity:item[0],message:item[1]}:item):Array.isArray(after?.findings)?after.findings:[]
  const beforeKeys=new Set(beforeFindings.map(findingKey)),afterKeys=new Set(afterFindings.map(findingKey))
  const resolved=beforeFindings.filter(f=>!afterKeys.has(findingKey(f))),introduced=afterFindings.filter(f=>!beforeKeys.has(findingKey(f)))
  return {version:VERSION,beforeCount:beforeFindings.length,afterCount:afterFindings.length,resolved,introduced,changed:resolved.length>0||introduced.length>0,summary:resolved.length||introduced.length?`${resolved.length} finding(s) resolved; ${introduced.length} new or changed finding(s) require review.`:'No CircuitGuard conclusion changed.'}
 }
 const api={VERSION,identityRecord,identityKey,compareIdentity,createUnknownComponent,attachElectricalProfile,reassessment}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindComponentIntelligence=api
})(typeof window!=='undefined'?window:globalThis)

(function(){
 const node=typeof module!=='undefined'
 const profiles=node?require('./electrical-profiles'):window.CircuitMindElectricalProfiles||{}
 const resolve=node?require('./dependency-rules').resolveDependencies:window.resolveDependencies
 function bindSupportingPads(component,requirements,pads){
  const evidence=component.electricalEvidence
  const identity=component.name||component.profile
  if(!identity||evidence?.identity!==identity||!evidence.source||evidence.conflicts?.length||
     !Array.isArray(evidence.evidence)||!Array.isArray(pads)||!Array.isArray(requirements))return requirements
  const rows=evidence.evidence.filter(row=>Number.isInteger(row?.page)&&row.page>0&&typeof row.text==='string')
  const model=rows.filter(row=>/^part number\s*:/i.test(row.text.trim()))
  if(!model.length||model.some(row=>row.text.slice(row.text.indexOf(':')+1).trim()!==identity))return requirements
  const normalize=value=>String(value||'').trim().toLowerCase()
  const findPad=token=>{
   const matches=pads.filter(pad=>[pad.id,pad.label,pad.number].some(value=>normalize(value)===normalize(token)))
   return matches.length===1?matches[0].id:undefined
  }
  const pairs=rows.flatMap(row=>{
   const match=row.text.trim().match(/^connect\s+(?:a |an |the )?(.{1,120}?)\s+between\s+(?:pins?\s+)?([\w+/-]+)\s+and\s+(?:pins?\s+)?([\w+/-]+)\.?$/i)
   if(!match)return []
   return [{description:normalize(match[1]),first:findPad(match[2]),second:findPad(match[3]),page:row.page}]
  })
  return requirements.map(requirement=>{
   if(requirement.requiredPads||requirement.scope==='internal'||!requirement.kind)return requirement
   const label=normalize(requirement.kind).replaceAll('-',' ')
   const eligible=pairs.filter(pair=>requirement.value
    ?pair.description===normalize(requirement.value)+' '+label
    :pair.description===label)
   if(!eligible.length||eligible.some(pair=>!pair.first||!pair.second||pair.first===pair.second))return requirement
   const first=eligible[0]
   if(eligible.some(pair=>pair.first!==first.first||pair.second!==first.second))return requirement
   return {...requirement,requiredPads:[first.first,first.second],padPairSource:evidence.source+' · p. '+first.page}
  })
 }
 function reviewCircuit(circuit,limit=4,topology,activeProfiles=profiles,resolvePads){
  const findings=[]
  const stack=(circuit.loads||[]).map((component,index)=>({component,index,depth:0,ancestors:new Set()}))
  let remaining=512
  while(stack.length&&remaining-->0){
   const {component,index,depth,ancestors}=stack.pop()
   const id=component.profile||component.id
   if(depth>limit||id&&ancestors.has(id))continue
   const attached=component.electricalEvidence
   const profile=attached?.fields?attached:activeProfiles[id]||component.electrical||{}
   const requirements=bindSupportingPads(component,component.supportingRequirements||profile.supportingRequirements,resolvePads?.(component))
   if(!resolve)continue
   const instance=index===undefined?undefined:'instance:'+index
   const candidates=(circuit.loads||[]).flatMap((part,partIndex)=>{
    if(index===undefined||partIndex===index)return []
    const support=part.supportingRole
    return support?.kind?[{...support,instance:'instance:'+partIndex}]:[]
   })
   const netAt=(owner,pin)=>topology?.nets?.find(net=>net.terminals?.some(t=>t.component===owner&&t.pin===pin))
   const context={instance,netAt}
   for(const finding of resolve({profile:id,supportingRequirements:requirements,electrical:profile},candidates,activeProfiles,context)){
    const requirement=finding.requirement
    const scope=instance||[...ancestors,id].join('/')
    findings.push({...finding,component:component.name||id,
     requirement:requirement?{...requirement,id:JSON.stringify([scope,requirement.id||requirement.kind])}:undefined})
    const childId=requirement?.componentProfile||finding.kind
    if(finding.missing!==false&&childId&&Object.hasOwn(activeProfiles,childId)){
     stack.push({component:{id:childId,name:'Required '+childId},depth:depth+1,ancestors:new Set([...ancestors,id].filter(Boolean))})
    }
   }
  }
  if(stack.length)findings.push({kind:'dependency review',severity:'Unknown',reason:'Dependency traversal reached its inspection limit.',missing:false})
  return findings
 }
 if(node)module.exports={reviewCircuit,bindSupportingPads};else Object.assign(window,{reviewCircuit,bindSupportingPads})
}())

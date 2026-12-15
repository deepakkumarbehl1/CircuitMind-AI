(function(){
 const node=typeof module!=='undefined'
 const profiles=node?require('./electrical-profiles'):window.CircuitMindElectricalProfiles||{}
 const resolve=node?require('./dependency-rules').resolveDependencies:window.resolveDependencies
 function reviewCircuit(circuit,limit=4,topology,activeProfiles=profiles){
  const findings=[]
  const stack=(circuit.loads||[]).map((component,index)=>({component,index,depth:0,ancestors:new Set()}))
  let remaining=512
  while(stack.length&&remaining-->0){
   const {component,index,depth,ancestors}=stack.pop()
   const id=component.profile||component.id
   if(depth>limit||id&&ancestors.has(id))continue
   const attached=component.electricalEvidence
   const profile=attached?.fields?attached:activeProfiles[id]||component.electrical||{}
   const requirements=component.supportingRequirements||profile.supportingRequirements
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
 if(node)module.exports={reviewCircuit};else window.reviewCircuit=reviewCircuit
}())

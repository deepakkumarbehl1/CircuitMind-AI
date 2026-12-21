// Shared binding for the inspector and simulation. Never match by family name.
(function(root){
 const models=typeof module!=='undefined'?require('./board-passive-models'):root.CircuitMindBoardPassives||[]
 function find(definition){
  const proof=definition?.boardPinEvidence
  if(!proof||!Array.isArray(definition.pads))return null
  const model=models.find(m=>m.name===definition.name&&m.variant===definition.variant&&m.source===proof.source&&m.revision===proof.revision)
  if(!model||model.pins.length!==definition.pads.length)return null
  const g=model.geometry
  if(!g||definition.asset!==g.asset||definition.w!==g.w||definition.h!==g.h)return null
  const pins=new Map(definition.pads.map(p=>[p.id,p]))
  if(pins.size!==g.pads.length||!g.pads.every(([id,label,x,y])=>{
   const p=pins.get(id);return p&&p.label===label&&p.x===x&&p.y===y
  }))return null
  return model.pins.every(p=>pins.get(p.id)?.label===p.label)?model:null
 }
 if(typeof module!=='undefined')module.exports={find}
 else root.CircuitMindBoardPassiveLookup={find}
})(typeof window!=='undefined'?window:globalThis)

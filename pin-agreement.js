// Load the source comparison index only when the inspector needs it.
(function(root){
 let pending
 function load(){
  if(!pending)pending=fetch('/source-pin-agreement.json').then(r=>{
   if(!r.ok)throw Error('Source comparison unavailable')
   return r.json()
  }).then(async data=>{
   let drawings=null
   try{const r=await fetch('/manufacturer-drawing-evidence.json');if(r.ok)drawings=await r.json()}catch{}
   return ({
   sources:new Map(data.sources.map(s=>[s.file,s.sha256])),
   records:new Map(data.records.map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r])),
   manufacturerDrawings:new Map((drawings?.records||[]).map(r=>[r.variant+'|'+r.artwork,r]))
  })}).catch(error=>{pending=null;throw error})
  return pending
 }
 function match(index,part,registry=root.CircuitMindPhysicalLibrary){
  if(!part||!['source-backed-physical-artwork','source-shared-illustration','generated-package'].includes(part.assetStatus))return null
  // Saved projects may contain edited or older snapshots. Verify geometry
  // against the current definition even if the snapshot carries a signature.
  const current=registry?.get(part.id,part.variant)
  if(current!==part){
   if(!current||current.variant!==part.variant||current.asset!==part.asset||
      current.w!==part.w||current.h!==part.h||current.pads.length!==part.pads?.length)return null
   const pins=new Map(current.pads.map(p=>[p.id,p]))
   if(!part.pads.every(p=>{const q=pins.get(p.id);return q&&q.label===p.label&&q.x===p.x&&q.y===p.y&&q.number===p.number&&q.electricalType===p.electricalType}))return null
   if(part.sourcePinSignature&&part.sourcePinSignature!==current.sourcePinSignature)return null
  }
  const signature=current?.sourcePinSignature
  if(!signature)return null
  const artwork=part.asset?.match(/^\/assets\/parts\/([a-f0-9]{64})\.svg$/)?.[1]
  if(!artwork)return null
  const id=(part.legacyId||part.id).replace(/^physical:/,'')
  // Conflicting source variants get a display suffix in the registry. Match
  // the original source variant only with the same ID, artwork and pin signature.
  const variants=[part.variant,...(part.identityConflict?(part.aliases||[]):[])]
  const record=variants.map(v=>index.records.get(id+'|'+v+'|'+artwork))
   .find(r=>r?.signature===signature)
  if(part.assetStatus==='generated-package'&&record?.scope!=='kicad-symbol-footprint')return null
  if(part.assetStatus!=='generated-package'&&record?.scope==='kicad-symbol-footprint')return null
  return record?{...record,sha256:index.sources.get(record.source),
   sharedIllustration:part.assetStatus==='source-shared-illustration'}:null
 }
 function manufacturerDrawingMatch(index,part,registry=root.CircuitMindPhysicalLibrary){
  if(!part||part.assetStatus!=='source-backed-physical-artwork'||part.sourceReview)return null
  // Reuse the same snapshot and geometry checks as the source comparison.
  const artwork=part.asset?.match(/^\/assets\/parts\/([a-f0-9]{64})\.svg$/)?.[1]
  const id=String(part.legacyId||part.id||'').replace(/^physical:/,'')
  const variants=[part.variant,...(part.identityConflict?(part.aliases||[]):[])]
  const record=variants.map(v=>index.manufacturerDrawings?.get(v+'|'+artwork)).find(Boolean)
  if(!record)return null
  const current=registry?.get(part.id,part.variant)
  const check=match({records:new Map([[id+'|'+record.variant+'|'+artwork,{...record,signature:current?.sourcePinSignature,source:'manufacturer-drawing'}]]),sources:new Map()},part,registry)
  const projection=root.CircuitMindDrawingProjection||(typeof require==='function'?require('./drawing-projection'):null)
  const geometry=projection?.find(part.variant,part.name,artwork,index.drawingGeometry||root.CircuitMindDrawingGeometry)
  const projected=geometry&&projection.project(geometry,part.pads,part.w,part.h)
  if(geometry&&!projected)return null
  const pins=new Map((part.pads||[]).map(p=>[p.id,p]))
  const positionsMatch=projected?projected.every(p=>Math.abs(p.x-pins.get(p.id).x)<0.002&&Math.abs(p.y-pins.get(p.id).y)<0.002):Array.isArray(record.pins)&&part.w>0&&part.h>0&&record.pins.every(([id,label,x,y])=>{
   const p=pins.get(id);return p&&p.label===label&&Math.abs(p.x/part.w-x)<0.0001&&Math.abs(p.y/part.h-y)<0.0001
  })
  return check&&positionsMatch&&record.title===part.name&&record.terminalCount===part.pads?.length?record:null
 }
 function describe(record){
  if(record?.sharedIllustration)return 'Pin names and positions match the pinned Fritzing drawing. The artwork is shared with other identities and does not establish the exact physical board.'
  if(record?.scope==='kicad-symbol-footprint')return 'Pin numbers, names, electrical types and positions match the pinned KiCad symbol and footprint ('+record.source+', SHA-256 '+record.sha256?.slice(0,12)+'). This is a package projection; operating limits and assembled-board wiring remain unverified.'
  return record?'All displayed pin names and positions match the pinned Fritzing drawing within source rounding ('+record.source+', SHA-256 '+record.sha256?.slice(0,12)+'). This does not certify the physical hardware.':
   'No matching source comparison is available for this displayed variant. Verify the physical pinout before wiring.'
 }
 // Illustration reviews compare relative positions in an annotated source
 // image. They never establish measured PCB geometry or electrical limits.
 function illustrationMatch(part,registry=root.CircuitMindPhysicalLibrary){
  const current=part&&registry?.get(part.id,part.variant),e=current?.illustrationEvidence
  if(!e||e.scope!=='annotated-image-relative-position'||current.asset!==e.asset||
     part.asset!==e.asset||part.w!==current.w||part.h!==current.h||
     !Array.isArray(e.pins)||part.pads?.length!==e.pins.length||current.pads?.length!==e.pins.length)return null
  const matches=pins=>e.pins.every(([id,label,x,y])=>pins.some(p=>p.id===id&&p.label===label&&p.x===x&&p.y===y))
  return matches(part.pads)&&matches(current.pads)?e:null
 }
 function unmatchedReason(index,part){
  if(part.sourceReview)return 'source-mapping-review-required'
  if(part.assetStatus==='ambiguous-source-artwork')return 'ambiguous-artwork-quarantined'
  if(!['source-backed-physical-artwork','generated-package'].includes(part.assetStatus))return part.assetStatus||'no-source-artwork'
  const artwork=part.asset?.match(/^\/assets\/parts\/([a-f0-9]{64})\.svg$/)?.[1]
  const id=String(part.legacyId||part.id||'').replace(/^physical:/,'')
  if(!artwork||!index.records.has(id+'|'+part.variant+'|'+artwork))return 'no-pinned-comparison'
  return 'registry-identity-or-pin-geometry-differs'
 }
 root.CircuitMindPinAgreement={load,match,describe,unmatchedReason,illustrationMatch,manufacturerDrawingMatch}
 if(typeof module!=='undefined')module.exports={match,describe,illustrationMatch,manufacturerDrawingMatch}
})(typeof window!=='undefined'?window:globalThis)

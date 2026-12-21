// Structural source-quality flags. These do not certify manufactured hardware.
function reviewDefinition(p) {
 const flags={},pins=p.pads||[],positions=new Map(),ids=new Set(),duplicateIds=[]
 const generic=[],unknownRoles=[],untyped=[]
 for(const pin of pins){
  if(ids.has(pin.id))duplicateIds.push(pin.id)
  ids.add(pin.id)
  if(/^(?:(?:pin|pad|connector)\s*)?\d+$/i.test(String(pin.label||'')))generic.push(pin.id)
  if(!pin.kind||pin.kind==='unknown')unknownRoles.push(pin.id)
  if(!pin.electricalType)untyped.push(pin.id)
  const position=pin.x+','+pin.y,group=positions.get(position)||[]
  group.push(pin.id);positions.set(position,group)
 }
 if(generic.length)flags.numberOnlyPins=generic
 if(unknownRoles.length)flags.unknownRoles=unknownRoles
 if(untyped.length)flags.missingElectricalTypes=untyped
 if(duplicateIds.length)flags.duplicatePinIds=duplicateIds
 const coincident=[...positions].filter(([,group])=>group.length>1).map(([position,pinIds])=>({position,pinIds}))
 if(coincident.length)flags.coincidentPositions=coincident
 if(p.assetStatus==='ambiguous-source-artwork'||!p.asset)flags.artworkNeedsReview=true
 if(p.assetStatus==='source-shared-module-artwork')flags.sharedModuleArtwork=true
 if(p.assetStatus==='source-package-adapter')flags.sharedPackageGeometry=p.packageArtwork?.package||true
 if(p.assetStatus==='generated-package')flags.generatedPackageView=true
 if(p.identityConflict)flags.identityConflict=true
 if(p.sourceReview)flags.sourceReview=p.sourceReview
 if(p.profileKind==='footprint-template')flags.footprintTemplate=true
 const invalid=pins.filter(pin=>!Number.isFinite(pin.x)||!Number.isFinite(pin.y)||pin.x<0||pin.y<0||pin.x>p.w||pin.y>p.h).map(pin=>pin.id)
 if(invalid.length)flags.invalidCoordinates=invalid
 return Object.keys(flags).length?{id:p.id,name:p.name,variant:p.variant,kind:p.profileKind,source:p.source,flags}:null
}
module.exports={reviewDefinition}

// Recognize source-shared generic adapter drawings without claiming that
// they depict a particular chip or that their electrical functions are verified.
(function(){
 'use strict'
 function packagePinCount(name){
  const straight=String(name||'').match(/^(?:SO(?:IC|P)?|SSOP|TSSOP|QFN|DFN|QFP|LQFP|TQFP|DIP|BGA)[-_ ]?0*(\d+)$/i)
  const sot=String(name||'').match(/^SOT[- ]?\d+[-_](\d+)$/i)
  const n=Number(straight?.[1]||sot?.[1])
  return n>=2&&n<=256?n:null
 }
 function packageArtwork(profiles,manifest={}){
  const candidates=new Map(),ambiguous=new Set(),result=new Map()
  for(const p of profiles){
   const count=packagePinCount(p.name)
   const hash=p.asset?.match(/\/([a-f0-9]{64})\.svg$/)?.[1]
   if(!count||!hash||manifest[hash]!==p.name||p.sourceReview||p.assetStatus!=='source-backed-physical-artwork'||p.pads.length!==count)continue
   const numbers=p.pads.map(pin=>Number(pin.label))
   if(new Set(numbers).size!==count||numbers.some(n=>!Number.isInteger(n)||n<1||n>count))continue
   const map=new Map(p.pads.map(pin=>[pin.id,pin]))
   if(candidates.has(p.asset)){
    const prior=candidates.get(p.asset)
    if(prior.name!==p.name)ambiguous.add(p.asset)
   }else candidates.set(p.asset,{name:p.name,count,map})
  }
  for(const p of profiles){
   const ref=candidates.get(p.asset)
   if(!ref||ambiguous.has(p.asset)||p.sourceReview||p.pads.length!==ref.count||
      ['complete-module','controller','module-package','footprint-template'].includes(p.profileKind))continue
   const aligned=p.pads.every(pin=>{
    const original=ref.map.get(pin.id)
    return original&&Math.abs(original.x-pin.x)<0.15&&Math.abs(original.y-pin.y)<0.15
   })
   if(aligned)result.set(p,{package:ref.name,source:p.source,verification:'source-package-adapter'})
  }
  return result
 }
 const api={packagePinCount,packageArtwork}
 if(typeof module!=='undefined')module.exports=api
 else window.CircuitMindPackageArt=api
})()

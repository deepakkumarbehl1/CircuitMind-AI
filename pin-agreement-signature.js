// Drift detection for source comparisons, not a cryptographic attestation.
// Include ordering-independent IDs, labels and source-space coordinates.
(function(root){
 function signature(pads,functions){
  if(!Array.isArray(pads)||!pads.every(Array.isArray))return null
  const compare=(a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0
  const pins=pads.map(([id,label,x,y])=>[String(id),String(label),Number(x),Number(y)]).sort(compare)
  const roles=functions?Object.entries(functions).map(([id,f])=>[id,String(f.number??''),String(f.electrical??'')]).sort(compare):null
  const text=JSON.stringify(roles?[pins,roles]:pins)
  let a=2166136261,b=2246822507
  for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,3266489909)}
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
 }
 if(typeof module!=='undefined')module.exports=signature
 else root.CircuitMindPinSignature=signature
})(typeof window!=='undefined'?window:globalThis)

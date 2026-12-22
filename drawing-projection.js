(function(root){
 // The canvas fits SVG artwork inside the component bounds without stretching.
 // Project source terminals through that same contain transform.
 function project(record,pads,width,height){
  if(!record||!(record.aspect>0&&width>0&&height>0)||record.pins?.length!==pads.length)return null
  const byId=new Map(record.pins.map(p=>[p[0],p]))
  if(!pads.every(p=>byId.get(p.id)?.[1]===p.label))return null
  const artWidth=Math.min(width,height*record.aspect),artHeight=artWidth/record.aspect
  const left=(width-artWidth)/2,top=(height-artHeight)/2
  return pads.map(p=>{const [, ,x,y]=byId.get(p.id);return {...p,x:+(left+x*artWidth).toFixed(3),y:+(top+y*artHeight).toFixed(3)}})
 }
 function find(variant,name,hash,records=root.CircuitMindDrawingGeometry){
  return (records||[]).find(r=>r.variant===variant&&r.name===name&&r.artwork===hash)||null
 }
 const api={project,find}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindDrawingProjection=api
})(typeof window!=='undefined'?window:globalThis)

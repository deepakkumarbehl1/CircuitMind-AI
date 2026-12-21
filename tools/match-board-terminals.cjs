// Suggest header matches from a pinned Eagle board and a physical definition.
// Net aliases must be supplied explicitly when board net names differ.
function matchBoardTerminals(board,pads,{aliases={},toleranceMm=0.1}={}){
 if(!Array.isArray(pads)||pads.length<2||!Number.isFinite(toleranceMm)||toleranceMm<=0||
    pads.some(p=>!p.id||typeof p.label!=='string'||!Number.isFinite(p.x)||!Number.isFinite(p.y))||
    new Set(pads.map(p=>p.id)).size!==pads.length)throw Error('Invalid physical terminals')
 const normalize=s=>String(s||'').trim().toUpperCase()
 const aliasMap=new Map(Object.entries(aliases).map(([key,value])=>[normalize(key),value]))
 const expected=p=>{
  const alias=aliasMap.get(normalize(p.label))
  return new Set((Array.isArray(alias)?alias:[alias||p.label]).map(normalize).filter(Boolean))
 }
 const options=pads.map(p=>expected(p))
 // Prefer two distinctive labels to bound the number of transforms.
 const order=pads.map((p,i)=>({i,count:options.filter(s=>[...s].some(n=>options[i].has(n))).length}))
  .sort((a,b)=>a.count-b.count)
 const [ai,bi]=order.map(x=>x.i),a=pads[ai],b=pads[bi],dx=b.x-a.x,dy=b.y-a.y
 if(Math.hypot(dx,dy)<1e-9)return []
 const matches=[]
 for(const element of board.elements||[]){
  if(element.pads.length<pads.length)continue
  const candidates=options.map(names=>element.pads.filter(p=>names.has(normalize(p.net))))
  if(candidates.some(p=>!p.length))continue
  for(const x of candidates[ai])for(const y of candidates[bi])for(const mirror of [1,-1]){
   if(x.id===y.id)continue
   const ux=y.x-x.x,uy=(y.y-x.y)*mirror,den=ux*ux+uy*uy
   if(den<1e-9)continue
   // Similarity transform from board mm to drawing coordinates.
   const cos=(dx*ux+dy*uy)/den,sin=(dy*ux-dx*uy)/den,scale=Math.hypot(cos,sin)
   if(!Number.isFinite(scale)||scale<1e-9)continue
   const result=[]
   for(let i=0;i<pads.length;i++){
    const p=pads[i]
    const close=candidates[i].map(q=>{
     const qx=q.x-x.x,qy=(q.y-x.y)*mirror
     const px=a.x+cos*qx-sin*qy,py=a.y+sin*qx+cos*qy
     return {q,error:Math.hypot(px-p.x,py-p.y)/scale}
    }).filter(v=>v.error<=toleranceMm)
    if(close.length!==1)break
    result.push({id:p.id,label:p.label,boardPad:element.name+':'+close[0].q.id,
     net:close[0].q.net,errorMm:+close[0].error.toFixed(5)})
   }
   if(result.length!==pads.length||new Set(result.map(p=>p.boardPad)).size!==pads.length)continue
   const signature=result.map(p=>p.boardPad).join('|')
   if(!matches.some(m=>m.signature===signature))matches.push({element:element.name,signature,pins:result,
    maximumErrorMm:Math.max(...result.map(p=>p.errorMm))})
  }
 }
 return matches.map(({signature,...match})=>match)
}
module.exports={matchBoardTerminals}

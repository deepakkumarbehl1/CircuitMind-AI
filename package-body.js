// Project the closed F.Fab outline in our generated KiCad artwork. This is a
// package illustration, never a substitute for an assembled board image.
(function(root){
 const number='[-+]?(?:\\d*\\.\\d+|\\d+\\.?\\d*)(?:[eE][-+]?\\d+)?'
 const attr=(tag,key)=>tag.match(new RegExp('(?:^|\\s)'+key+'="([^"]*)"'))?.[1]
 function outline(svg){
  if(typeof svg!=='string'||svg.length>2000000)return null
  const view=svg.match(new RegExp('viewBox="(0 0 '+number+' '+number+')"'))
  const transform=svg.match(new RegExp('<g transform="scale\\(('+number+')\\) translate\\(('+number+') ('+number+')\\)"'))
  if(!view||!transform)return null
  const [scale,tx,ty]=transform.slice(1).map(Number),bounds=view[1].split(' ').map(Number)
  if(!(scale>0&&bounds[2]>0&&bounds[3]>0))return null
  const candidates=[],edges=[]
  const point=(x,y)=>[Number(x),Number(y)]
  const area=ps=>Math.abs(ps.reduce((sum,p,i)=>{const q=ps[(i+1)%ps.length];return sum+p[0]*q[1]-q[0]*p[1]},0))/2
  for(const m of svg.matchAll(/<(line|rect|polygon)\b[^>]*>/g)){
   const tag=m[0];if(attr(tag,'stroke')!=='#708293')continue
   if(m[1]==='line')edges.push([point(attr(tag,'x1'),attr(tag,'y1')),point(attr(tag,'x2'),attr(tag,'y2'))])
   else if(m[1]==='rect'){
    const x=Number(attr(tag,'x')),y=Number(attr(tag,'y')),w=Number(attr(tag,'width')),h=Number(attr(tag,'height'))
    candidates.push([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])
   }else{
    const ps=String(attr(tag,'points')||'').trim().split(/\s+/).map(pair=>pair.split(',').map(Number))
    if(ps.length>=3&&ps.every(p=>p.length===2))candidates.push(ps)
   }
  }
  // Only accept closed, unbranched line chains. Loose silk or lead marks are
  // deliberately excluded. KiCad coordinates can differ by rounding noise.
  const graph=new Map(),coords=new Map(),buckets=new Map(),tolerance=.02
  function key(p){
   const bx=Math.floor(p[0]/tolerance),by=Math.floor(p[1]/tolerance)
   for(let x=bx-1;x<=bx+1;x++)for(let y=by-1;y<=by+1;y++)for(const id of buckets.get(x+','+y)||[]){
    const q=coords.get(id);if(Math.hypot(p[0]-q[0],p[1]-q[1])<=tolerance)return id
   }
   const id=String(coords.size),bucket=bx+','+by
   coords.set(id,p);if(!buckets.has(bucket))buckets.set(bucket,[]);buckets.get(bucket).push(id);return id
  }
  for(const [a,b] of edges){
   if(![...a,...b].every(Number.isFinite)||key(a)===key(b))continue
   for(const [p,q] of [[a,b],[b,a]]){const k=key(p);if(!graph.has(k))graph.set(k,[]);graph.get(k).push(key(q))}
  }
  const visited=new Set()
  for(const start of graph.keys()){
   if(visited.has(start))continue
   const chain=[];let current=start,previous=null,closed=false
   while(!visited.has(current)){
    visited.add(current);chain.push(coords.get(current));const next=graph.get(current)
    if(next?.length!==2)break
    const following=next[0]===previous?next[1]:next[0];previous=current;current=following
    if(current===start){closed=true;break}
   }
   if(closed&&chain.length>=3)candidates.push(chain)
  }
  const shapes=candidates.filter(ps=>ps.every(p=>p.every(Number.isFinite))&&area(ps)>0.5).sort((a,b)=>area(b)-area(a))
  for(const ps of shapes){
   const projected=ps.map(([x,y])=>[(x+tx)*scale,(y+ty)*scale])
   const xs=projected.map(p=>p[0]),ys=projected.map(p=>p[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
   // A package body must surround the image centre and fit the source view.
   if(left<0||top<0||right>bounds[2]||bottom>bounds[3]||left>bounds[2]/2||right<bounds[2]/2||top>bounds[3]/2||bottom<bounds[3]/2)continue
   return {viewBox:view[1],points:projected,center:[(left+right)/2,(top+bottom)/2],width:right-left,height:bottom-top}
  }
  return null
 }
 const api={outline}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindPackageBody=api
})(typeof window!=='undefined'?window:globalThis)

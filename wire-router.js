// Rectilinear canvas routing. Coordinates are canvas units, never electrical nets.
(function(root){
 'use strict'
 const inside=(p,r)=>p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom
 function clear(a,b,rects){
  if(a.x!==b.x&&a.y!==b.y)return false
  return !rects.some(r=>a.x===b.x
   ?a.x>r.left&&a.x<r.right&&Math.max(a.y,b.y)>r.top&&Math.min(a.y,b.y)<r.bottom
   :a.y>r.top&&a.y<r.bottom&&Math.max(a.x,b.x)>r.left&&Math.min(a.x,b.x)<r.right)
 }
 function simplify(points){
  const out=[]
  for(const p of points){
   const a=out.at(-2),b=out.at(-1)
   if(b&&b.x===p.x&&b.y===p.y)continue
   if(a&&((a.x===b.x&&b.x===p.x)||(a.y===b.y&&b.y===p.y)))out.pop()
   out.push(p)
  }
  return out
 }
 function escape(p,box,padding){
  if(!box)return p
  const choices=[{d:Math.abs(p.x-box.left),x:box.left-padding,y:p.y},
   {d:Math.abs(box.right-p.x),x:box.right+padding,y:p.y},
   {d:Math.abs(p.y-box.top),x:p.x,y:box.top-padding},
   {d:Math.abs(box.bottom-p.y),x:p.x,y:box.bottom+padding}]
  return choices.sort((a,b)=>a.d-b.d)[0]
 }
 function route(from,to,boxes,fromId,toId,padding=10,occupied=[]){
  const rects=boxes.map(b=>({id:b.id,left:b.left-padding,right:b.right+padding,top:b.top-padding,bottom:b.bottom+padding}))
  const start=escape(from,boxes.find(b=>b.id===fromId),padding),end=escape(to,boxes.find(b=>b.id===toId),padding)
  if(!clear(from,start,rects.filter(r=>r.id!==fromId))||!clear(end,to,rects.filter(r=>r.id!==toId)))return null
  const segments=occupied.slice(-24).flatMap(path=>path.slice(1).map((b,i)=>[path[i],b]))
  // Provide adjacent tracks for parallel wires instead of stacking them.
  const lanes=segments.slice(0,80),spacing=8
  const xs=[...new Set([start.x,end.x,...rects.flatMap(r=>[r.left,r.right]),...lanes.filter(([a,b])=>a.x===b.x).flatMap(([a])=>[a.x-spacing,a.x+spacing])])].sort((a,b)=>a-b)
  const ys=[...new Set([start.y,end.y,...rects.flatMap(r=>[r.top,r.bottom]),...lanes.filter(([a,b])=>a.y===b.y).flatMap(([a])=>[a.y-spacing,a.y+spacing])])].sort((a,b)=>a-b)
  function overlapCost(a,b){
   let cost=0
   for(const [c,d] of segments){
    if(a.x===b.x&&c.x===d.x&&a.x===c.x)cost+=Math.max(0,Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y))-Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y)))*12
    if(a.y===b.y&&c.y===d.y&&a.y===c.y)cost+=Math.max(0,Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))-Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x)))*12
   }
   return cost
  }
  // Bound work for very large canvases; use perimeter candidates first.
  if(xs.length*ys.length>10000)return null
  const key=(x,y,d)=>x+','+y+','+d,heap=[]
  function push(v){let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p].cost<=v.cost)break;heap[i]=heap[p];i=p}heap[i]=v}
  function pop(){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].cost<heap[c].cost)c++;if(heap[c].cost>=last.cost)break;heap[i]=heap[c];i=c}heap[i]=last}return first}
  const sx=xs.indexOf(start.x),sy=ys.indexOf(start.y),ex=xs.indexOf(end.x),ey=ys.indexOf(end.y)
  const best=new Map(),prev=new Map()
  push({x:sx,y:sy,d:0,cost:0});best.set(key(sx,sy,0),0)
  let finish=null
  while(heap.length){
   const v=pop(),id=key(v.x,v.y,v.d)
   if(v.cost!==best.get(id))continue
   if(v.x===ex&&v.y===ey){finish=id;break}
   for(const [dx,dy,d] of [[1,0,1],[-1,0,1],[0,1,2],[0,-1,2]]){
    const x=v.x+dx,y=v.y+dy
    if(x<0||y<0||x>=xs.length||y>=ys.length)continue
    const a={x:xs[v.x],y:ys[v.y]},b={x:xs[x],y:ys[y]}
    if(rects.some(r=>inside(b,r))||!clear(a,b,rects))continue
    const cost=v.cost+Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+(v.d&&v.d!==d?padding:0)+overlapCost(a,b),next=key(x,y,d)
    if(cost>=(best.get(next)??Infinity))continue
    best.set(next,cost);prev.set(next,id);push({x,y,d,cost})
   }
  }
  if(!finish)return null
  const path=[]
  for(let id=finish;id;id=prev.get(id)){const [x,y]=id.split(',').map(Number);path.push({x:xs[x],y:ys[y]})}
  return simplify([from,...path.reverse(),to])
 }
 const api={route,clear,simplify}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindWireRouter=api
})(typeof window!=='undefined'?window:globalThis)

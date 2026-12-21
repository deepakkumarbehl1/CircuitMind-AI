// Bounded KiCad s-expression reader and physical footprint projection.
const {sanitizeSvg}=require('../physical-assets')
function sexpr(text){
 if(typeof text!=='string'||text.length>2e6)throw Error('Invalid KiCad input')
 const stack=[],roots=[];let i=0,tokens=0
 while(i<text.length){
  const c=text[i]
  if(/\s/.test(c)){i++;continue}
  if(c===';'){while(i<text.length&&text[i]!=='\n')i++;continue}
  if(++tokens>300000)throw Error('KiCad token limit')
  if(c==='('){if(stack.length>=128)throw Error('KiCad nesting limit');const a=[];(stack.at(-1)||roots).push(a);stack.push(a);i++;continue}
  if(c===')'){if(!stack.length)throw Error('Unbalanced KiCad input');stack.pop();i++;continue}
  if(!stack.length)throw Error('Unexpected KiCad token')
  let value=''
  if(c==='"'){
   i++;let closed=false
   while(i<text.length){let ch=text[i++];if(ch==='"'){closed=true;break}if(ch==='\\'&&i<text.length){ch=text[i++];ch=({n:'\n',r:'\r',t:'\t'})[ch]||ch}value+=ch}
   if(!closed)throw Error('Unclosed KiCad string')
  }else{while(i<text.length&&!/[\s()]/.test(text[i]))value+=text[i++]}
  stack.at(-1).push(value)
 }
 if(stack.length||roots.length!==1)throw Error('Unbalanced KiCad input')
 return roots[0]
}
const children=(a,k)=>(a||[]).filter(x=>Array.isArray(x)&&x[0]===k)
const child=(a,k)=>children(a,k)[0]
const props=a=>Object.fromEntries(children(a,'property').map(p=>[p[1],p[2]||'']))
function symbols(text){
 const root=sexpr(text)
 if(root[0]!=='kicad_symbol_lib')throw Error('Not a symbol library')
 const defs=new Map(children(root,'symbol').map(s=>[s[1],s]))
 function resolve(name,seen=new Set()){
  if(seen.has(name)||seen.size>32)throw Error('Cyclic symbol inheritance')
  const s=defs.get(name);if(!s)throw Error('Missing inherited symbol')
  seen.add(name)
  const base=child(s,'extends'),parent=base?resolve(base[1],seen):null
  const pins=children(s,'symbol').flatMap(unit=>children(unit,'pin').map(p=>({
   number:child(p,'number')?.[1],name:child(p,'name')?.[1]||'~',electrical:p[1]||'unknown',unit:unit[1]
  })))
  return {name,properties:{...parent?.properties,...props(s)},pins:pins.length?pins:parent?.pins||[]}
 }
 const result=[],rejected=[]
 for(const name of defs.keys())try{result.push(resolve(name))}catch(e){rejected.push({name,reason:e.message})}
 return {symbols:result,rejected}
}
function footprint(text){
 const root=sexpr(text)
 if(!['footprint','module'].includes(root[0]))throw Error('Not a footprint')
 const n=(a,i)=>{const v=Number(a?.[i]);if(!Number.isFinite(v)||Math.abs(v)>10000)throw Error('Invalid coordinate');return v}
 const pads=[],counts=new Map(),points=[],art=[]
 const esc=s=>String(s).replace(/[<>&"']/g,'')
 const include=(x,y)=>points.push([x,y])
 for(const p of children(root,'pad')){
  if(!p[1]||!['smd','thru_hole','connect'].includes(p[2]))continue
  const at=child(p,'at'),size=child(p,'size'),x=n(at,1),y=n(at,2),w=n(size,1),h=n(size,2),angle=Number(at?.[3]||0)
  if(!(w>0&&h>0&&Number.isFinite(angle)))throw Error('Invalid pad size')
  const num=p[1],count=counts.get(num)||0;counts.set(num,count+1)
  const id=count?num+'#'+(count+1):num
  const rad=angle*Math.PI/180,dx=(Math.abs(w*Math.cos(rad))+Math.abs(h*Math.sin(rad)))/2,dy=(Math.abs(w*Math.sin(rad))+Math.abs(h*Math.cos(rad)))/2
  include(x-dx,y-dy);include(x+dx,y+dy)
  pads.push({id,number:num,x,y})
  const shape=p[3],round=shape==='circle'||shape==='oval'?Math.min(w,h)/2:shape==='roundrect'?Math.min(w,h)*.2:0
  art.push('<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+round+'" fill="#cba65d" transform="rotate('+(-angle)+' '+x+' '+y+')"><title>Pad '+esc(num)+'</title></rect>')
  const drill=Number(child(p,'drill')?.[1])
  if(drill>0&&drill<=Math.min(w,h))art.push('<circle cx="'+x+'" cy="'+y+'" r="'+drill/2+'" fill="#263746"/>')
 }
 for(const kind of ['fp_line','fp_rect','fp_circle','fp_poly']){
  for(const s of children(root,kind)){
   const layer=child(s,'layer')?.[1]
   if(!['F.SilkS','F.Silk','F.Fab'].includes(layer))continue
   const color=layer==='F.Fab'?'#708293':'#d7e3e8'
   const a=child(s,'start'),b=child(s,'end')
   if(kind==='fp_line'||kind==='fp_rect'){
    if(!a||!b)continue
    const x=n(a,1),y=n(a,2),u=n(b,1),v=n(b,2);include(x,y);include(u,v)
    art.push(kind==='fp_line'?'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width=".15"/>':
     '<rect x="'+Math.min(x,u)+'" y="'+Math.min(y,v)+'" width="'+Math.abs(u-x)+'" height="'+Math.abs(v-y)+'" fill="none" stroke="'+color+'" stroke-width=".15"/>')
   }else if(kind==='fp_circle'){
    const c=child(s,'center');if(!c||!b)continue
    const x=n(c,1),y=n(c,2),r=Math.hypot(n(b,1)-x,n(b,2)-y);include(x-r,y-r);include(x+r,y+r)
    art.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width=".15"/>')
   }else{
    const ps=children(child(s,'pts'),'xy').map(p=>[n(p,1),n(p,2)])
    if(ps.length<3)continue
    for(const p of ps)include(...p)
    art.push('<polygon points="'+ps.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width=".15"/>')
   }
  }
 }
 if(!pads.length||!points.length||pads.length>512)throw Error('No usable physical pads')
 const minX=Math.min(...points.map(p=>p[0]))-.5,minY=Math.min(...points.map(p=>p[1]))-.5,maxX=Math.max(...points.map(p=>p[0]))+.5,maxY=Math.max(...points.map(p=>p[1]))+.5
 const w=maxX-minX,h=maxY-minY,scale=18
 if(!(w>0&&h>0&&w/h<100&&h/w<100&&w<1000&&h<1000))throw Error('Invalid footprint bounds')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w*scale+' '+h*scale+'"><g transform="scale('+scale+') translate('+(-minX)+' '+(-minY)+')">'+art.join('')+'</g></svg>'
 const safe=sanitizeSvg(svg)
 return {name:root[1],w:w*scale,h:h*scale,widthMM:w,heightMM:h,pads:pads.map(p=>({...p,x:(p.x-minX)*scale,y:(p.y-minY)*scale})),svg:safe.content,hash:safe.hash}
}
function mapIdentity(symbol,physical){
 const byNumber=new Map()
 for(const p of symbol.pins){if(!p.number||p.number==='~')throw Error('Unnumbered symbol pin');const old=byNumber.get(p.number);if(old&&old.name!==p.name)throw Error('Conflicting pin names');byNumber.set(p.number,p)}
 if(!byNumber.size)throw Error('No electrical pins')
 const physicalNumbers=new Set(physical.pads.map(p=>p.number))
 if([...byNumber.keys()].some(n=>!physicalNumbers.has(n))||[...physicalNumbers].some(n=>!byNumber.has(n)))throw Error('Symbol and footprint pin numbers differ')
 return physical.pads.map(p=>({...p,label:byNumber.get(p.number).name,electrical:byNumber.get(p.number).electrical}))
}
module.exports={sexpr,symbols,footprint,mapIdentity}

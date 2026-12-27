// Reviewed build inputs and local file imports use the same inert SVG subset.
;(function(){
 // Bundlers may expose a `module` identifier in browser builds without a
 // usable CommonJS loader. Treat this as Node only when the export contract
 // and require function are both present.
 const node=typeof module==='object'&&module!==null&&module.exports&&typeof require==='function'
 const {DOMParser,XMLSerializer}=node?require('@xmldom/xmldom'):window
 function parse(source,root){
  if(typeof source!=='string'||source.length>2000000||/<!ENTITY|<!DOCTYPE[^>]*\[|<\?xml-stylesheet/i.test(source))throw Error('Unsupported XML')
  const doc=new DOMParser(node?{onError(level,msg){if(level!=='warning')throw Error(msg)}}:undefined)
    .parseFromString(source.replace(/<!DOCTYPE[^>]*>/gi,''),'application/xml')
  if(!doc||doc.documentElement.localName!==root||doc.getElementsByTagName('parsererror').length)throw Error('Malformed '+root)
  return doc.documentElement
 }
 const elements=new Set('svg g defs path rect line polyline polygon circle ellipse text tspan title desc linearGradient radialGradient stop clipPath pattern'.split(' '))
 const attrs=new Set('id viewBox width height x y x1 y1 x2 y2 cx cy fx fy rx ry r d points transform offset gradientUnits gradientTransform patternUnits patternContentUnits patternTransform spreadMethod fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray opacity font-family font-weight font-size text-anchor letter-spacing stop-color stop-opacity clip-path clip-rule'.split(' '))
 function sanitizeSvg(source){
  const root=parse(source,'svg')
  const dest=parse('<svg xmlns="http://www.w3.org/2000/svg"/>','svg')
  let count=0
  function clean(el,out,depth){
   if(++count>28000||depth>48)throw Error('Complex graphic')
   const put=(key,value)=>{
    if(!attrs.has(key)||/[\\<>&\u0000-\u001f]|@|:|\/\*/.test(value))return
    if(/[()]/.test(value)&&!/^url\(#[\w.-]+\)$|^rgb\([\d.,% ]+\)$|^(?:(?:matrix|scale|translate|rotate|skew[XY])\([0-9 .+eE,\-]+\)\s*)+$/.test(value))return
    out.setAttribute(key,value)
   }
   for(const a of Array.from(el.attributes))put(a.name,a.value.trim())
   for(const decl of (el.getAttribute('style')||'').split(';')){
    const [key,value]=decl.split(':')
    if(value&&/^(?:fill|stroke|font|stop|opacity|text-anchor)/.test(key.trim()))put(key.trim(),value.trim())
   }
   for(const child of Array.from(el.childNodes)){
    if(child.nodeType===3&&['text','tspan','title','desc'].includes(el.localName))out.appendChild(dest.ownerDocument.createTextNode(child.data))
    if(child.nodeType!==1||!elements.has(child.localName)||child.localName==='svg')continue
    const copy=dest.ownerDocument.createElementNS(dest.namespaceURI,child.localName)
    clean(child,copy,depth+1);out.appendChild(copy)
   }
  }
  clean(root,dest,0)
  const content=new XMLSerializer().serializeToString(dest)
  return {content,hash:node?require('node:crypto').createHash('sha256').update(content).digest('hex'):null,mimeType:'image/svg+xml'}
 }
 function center(el,root){
  // Fritzing parts frequently identify a connector group rather than the
  // primitive carrying its terminal geometry. Resolve the first supported
  // descendant while retaining the group in the transform chain below.
  const primitive=new Set(['rect','circle','ellipse','line','polyline','polygon','path'])
  if(!primitive.has(el.localName)){
   const nested=Array.from(el.getElementsByTagName('*')).find(child=>primitive.has(child.localName))
   if(!nested)throw Error('Unsupported terminal geometry')
   el=nested
  }
  const n=k=>Number(el.getAttribute(k)||0)
  let x,y
  if(el.localName==='rect'){x=n('x')+n('width')/2;y=n('y')+n('height')/2}
  else if(['circle','ellipse'].includes(el.localName)){x=n('cx');y=n('cy')}
  else if(el.localName==='line'){x=(n('x1')+n('x2'))/2;y=(n('y1')+n('y2'))/2}
  else if(['polyline','polygon'].includes(el.localName)){
   const values=el.getAttribute('points').trim().split(/[\s,]+/).map(Number)
   if(values.length>5000||values.length%2)throw Error('Invalid polygon')
   const mid=vs=>(Math.min(...vs)+Math.max(...vs))/2
   x=mid(values.filter((_,i)=>i%2===0));y=mid(values.filter((_,i)=>i%2))
  }
  else if(el.localName==='path'&&node){
   const d=el.getAttribute('d')
   if(!/^[a-zA-Z0-9, .+\-]+$/.test(d))throw Error('Invalid path')
   const box=new (require('@resvg/resvg-js').Resvg)('<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096"><path d="'+d+'"/></svg>',{font:{loadSystemFonts:false}}).getBBox()
   x=box.x+box.width/2;y=box.y+box.height/2
  }else throw Error('Unsupported terminal geometry')
  for(;el!==root;el=el.parentNode){
   const transform=el.getAttribute('transform')||''
   const pattern=/(matrix|translate|scale|rotate)\(([^()]*)\)/g
   if(transform.replace(pattern,'').trim())throw Error('Unsupported connector transform')
   for(const [,kind,values] of [...transform.matchAll(pattern)].reverse()){
    const [a,b,c,d,e,f]=values.trim().split(/[ ,]+/).map(Number)
    if(kind==='matrix')[x,y]=[a*x+c*y+e,b*x+d*y+f]
    if(kind==='translate'){x+=a;y+=b??0}
    if(kind==='scale'){x*=a;y*=b??a}
    if(kind==='rotate'){
     const r=a*Math.PI/180,u=b??0,v=c??0
     ;[x,y]=[u+(x-u)*Math.cos(r)-(y-v)*Math.sin(r),v+(x-u)*Math.sin(r)+(y-v)*Math.cos(r)]
    }
   }
  }
  return {x,y}
 }
 function fritzing(fzp,svg){
  const part=parse(fzp,'module'),asset=sanitizeSvg(svg),root=parse(asset.content,'svg')
  let [left,top,w,h]=(root.getAttribute('viewBox')||'').trim().split(/[ ,]+/).map(Number)
  if(!(w>0&&h>0)){
   const dimension=value=>Number(String(root.getAttribute(value)||'').match(/[\d.]+/)?.[0]||0)
   left=0;top=0;w=dimension('width');h=dimension('height')
  }
  if(!(w>0&&h>0&&w/h<30&&h/w<30&&w<100000&&h<100000))throw Error('Missing or invalid SVG viewBox')
  const ids=new Map()
  for(const el of Array.from(root.getElementsByTagName('*'))){
   const id=el.getAttribute('id')
   if(id)ids.set(id,ids.has(id)?null:el)
  }
  const first=(el,k)=>el?.getElementsByTagName(k)[0],value=k=>first(part,k)?.textContent?.trim().slice(0,120)
  const pins=new Set(),pads=Array.from(part.getElementsByTagName('connector')).map(c=>{
   const id=c.getAttribute('id'),label=c.getAttribute('name')||id
   const mapping=first(first(c,'breadboardView'),'p')
   const terminal=mapping?.getAttribute('terminalId'),pin=mapping?.getAttribute('svgId')
   const el=ids.get(terminal)||ids.get(pin)
   if(!el||!id||!/^[-\w.]{1,72}$/.test(id)||pins.has(id)||pins.size>=512)throw Error('Missing or ambiguous breadboard terminal '+id)
   pins.add(id)
   const p=center(el,root),x=p.x-left,y=p.y-top
   if(!(x>=-w*.01&&x<=w*1.01&&y>=-h*.01&&y<=h*1.01))throw Error('Terminal outside artwork '+id)
   return {id,label:label.slice(0,52),x:Math.max(0,Math.min(w,x)),y:Math.max(0,Math.min(h,y)),terminal:el.getAttribute('id'),kind:'unknown'}
  })
  if(!pads.length||!value('title'))throw Error('Missing part metadata')
  const internal=Array.from(part.getElementsByTagName('bus')).map(b=>Array.from(b.getElementsByTagName('nodeMember')).map(n=>n.getAttribute('connectorId')))
  if(internal.flat().some(k=>!pins.has(k)))throw Error('Invalid bus')
  const mm=k=>{
   const m=root.getAttribute(k)?.match(/^([\d.]+)(in|mm)$/)
   return m?+m[1]*(m[2]==='in'?25.4:1):null
  }
  return {name:value('title'),author:value('author'),revision:value('version'),moduleId:part.getAttribute('moduleId'),w,h,widthMM:mm('width'),heightMM:mm('height'),pads,internal,asset}
 }
 const order=['physical-svg','manufacturer-cad','open-hardware','pcb','photo','pin-layout','provisional']
 const ALLOWED=new Set(['image/svg+xml','image/png','image/jpeg','image/webp'])
 function assetRecord(path,options={}){
  const ext=String(path).toLowerCase().match(/\.[a-z0-9]+$/)?.[0]||''
  const inferred={'.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}[ext]
  const mimeType=options.mimeType||inferred||'application/octet-stream'
  if(!ALLOWED.has(mimeType))throw new TypeError('Unsupported physical asset type.')
  return Object.freeze({path,mimeType,hash:options.hash||null,license:options.license||null,attribution:options.attribution||null,status:options.status||'unknown'})
 }
 const manifest=Object.freeze([
  assetRecord('/assets/components/esp32-s3-generated.png',{mimeType:'image/png',status:'illustrative-generated'}),
  assetRecord('/assets/components/ds3231-breakout.svg',{status:'provisional-asset'}),
  assetRecord('/assets/components/drv8833-breakout.svg',{status:'provisional-asset'}),
  assetRecord('/assets/components/resistor-axial.svg',{status:'provisional-asset'}),
  assetRecord('/assets/components/liion-2s-pack.svg',{status:'provisional-asset'}),
  assetRecord('/assets/components/hc-sr04-module.svg',{status:'provisional-asset'})
 ])
 function selectAsset(variant,assets){
  return order.map(format=>assets.find(a=>a.variant===variant&&a.format===format&&a.license&&a.source&&a.path)).find(Boolean)||null
 }
 const api={manifest,sanitizeSvg,assetRecord,fritzing,selectAsset}
 if(node)module.exports=api
 else window.CircuitMindAssets=api
})()

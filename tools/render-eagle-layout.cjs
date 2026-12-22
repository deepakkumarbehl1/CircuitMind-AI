// Render a top-side PCB layout from the manufacturer's Eagle geometry.
// This is a layout view, not a photograph or a fabrication model.
const {DOMParser}=require('@xmldom/xmldom')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {readBoard}=require('./eagle-board-pins.cjs')
const dir=path.join(__dirname,'../competition/verification/visual-usability/board-sources')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
const children=n=>Array.from(n.childNodes||[]).filter(x=>x.nodeType===1)
const attr=(n,k)=>n.getAttribute(k)
function num(n,k,otherwise=0){const s=attr(n,k);if(!s)return otherwise;const v=Number(s);if(!Number.isFinite(v)||Math.abs(v)>1e5)throw Error('Invalid '+k);return v}
function wire(n,reverse=false){
 const x=num(n,reverse?'x2':'x1'),y=num(n,reverse?'y2':'y1'),
  u=num(n,reverse?'x1':'x2'),v=num(n,reverse?'y1':'y2'),angle=num(n,'curve')*(reverse?-1:1)
 if(!angle)return 'M'+x+' '+y+' L'+u+' '+v
 const r=Math.hypot(u-x,v-y)/(2*Math.sin(Math.abs(angle)*Math.PI/360))
 if(!Number.isFinite(r)||r<=0||Math.abs(angle)>=360)throw Error('Invalid arc')
 return 'M'+x+' '+y+' A'+r+' '+r+' 0 '+(Math.abs(angle)>180?1:0)+' '+(angle>0?1:0)+' '+u+' '+v
}
function render(bytes,credit){
 const input=String(bytes)
 if(Buffer.byteLength(input)>20*1024*1024||/<!ENTITY/i.test(input))throw Error('Unsafe board')
 const doc=new DOMParser({onError:(level,msg)=>{if(level!=='warning')throw Error(msg)}}).parseFromString(input,'text/xml')
 const all=(n,t)=>Array.from(n.getElementsByTagName(t))
 const board=all(doc,'board')[0],plain=all(board,'plain')[0]
 if(!plain)throw Error('Missing board')
 const outline=children(plain).filter(n=>n.tagName==='wire'&&attr(n,'layer')==='20')
 // Eagle does not require outline segments to be stored in traversal order.
 // Reconnect endpoints without changing the source geometry or arc direction.
 if(!outline.length)throw Error('Missing outline')
 const point=(n,end)=>[num(n,end?'x2':'x1'),num(n,end?'y2':'y1')]
 const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=.0001
 const pending=outline.slice(1),perimeter=[outline[0]],origin=point(outline[0],false)
 let d=wire(outline[0]),last=point(outline[0],true)
 while(pending.length&&!near(last,origin)){
  const matches=pending.flatMap((n,i)=>[false,true].filter(reverse=>near(last,point(n,reverse))).map(reverse=>({i,reverse})))
  if(matches.length!==1)throw Error('Open or ambiguous outline')
  const {i,reverse}=matches[0],n=pending.splice(i,1)[0]
  perimeter.push(n)
  d+=wire(n,reverse).replace(/^M[^AAL]+/,' ')
  last=point(n,!reverse)
 }
 if(!near(last,origin))throw Error('Open outline')
 const xs=perimeter.flatMap(n=>[num(n,'x1'),num(n,'x2')]),ys=perimeter.flatMap(n=>[num(n,'y1'),num(n,'y2')])
 const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys)
 const width=right-left,height=top-bottom
 if(width<=0||height<=0)throw Error('Invalid board bounds')
 // Internal milling guides may be open. Preserve their actual strokes
 // without inventing a closing edge or treating them as the board perimeter.
 if(pending.some(n=>[point(n,false),point(n,true)].some(([x,y])=>x<left||x>right||y<bottom||y>top)))
  throw Error('Outline outside perimeter')
 const internalGuides=pending.map(n=>'<path d="'+wire(n)+'" stroke="#18251f" stroke-width=".15" fill="none"/>').join('')
 const packages=new Map()
 for(const lib of all(board,'library'))for(const pkg of all(lib,'package'))packages.set(attr(lib,'name')+':'+attr(pkg,'name'),pkg)
 const silk='#e2eee0',copper='#a6ba85',gold='#d9b66c'
 function mark(n,layer){
  const tag=n.tagName,x=num(n,'x'),y=num(n,'y'),rot=attr(n,'rot')||'R0'
  if(!/^S?R-?\d+(?:\.\d+)?$/.test(rot))return ''
  if(tag==='wire'&&attr(n,'layer')===layer)return '<path d="'+wire(n)+'" fill="none" stroke="'+silk+'" stroke-width="'+Math.max(.08,num(n,'width'))+'" stroke-linecap="round"/>'
  if(tag==='circle'&&attr(n,'layer')===layer)return '<circle cx="'+x+'" cy="'+y+'" r="'+num(n,'radius')+'" fill="none" stroke="'+silk+'" stroke-width="'+Math.max(.08,num(n,'width'))+'"/>'
  if(tag==='rectangle'&&attr(n,'layer')===layer&&!attr(n,'rot'))return '<rect x="'+num(n,'x1')+'" y="'+num(n,'y1')+'" width="'+Math.abs(num(n,'x2')-num(n,'x1'))+'" height="'+Math.abs(num(n,'y2')-num(n,'y1'))+'" fill="'+silk+'"/>'
  if(tag==='text'&&attr(n,'layer')===layer){
   const angle=Number(rot.replace(/^S?R/,'')),size=num(n,'size')
   const text=n.textContent.trim()
   // The canvas supplies verified terminal labels. Keep only the board's
   // identity on the artwork to avoid duplicate, overlapping pin captions.
   const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
   if(!size||!Number.isFinite(angle)||!text||text.length>12||text.startsWith('>')||
      !normalize(credit.name).includes(normalize(text)))return ''
   const flipped=((angle%360)+360)%360>90&&((angle%360)+360)%360<270
   const upright=flipped?angle+180:angle
   return '<text transform="translate('+x+' '+y+') rotate('+upright+') scale(1 -1)" text-anchor="'+(flipped?'end':'start')+'" font-family="sans-serif" font-size="'+size+'" fill="'+silk+'">'+esc(text)+'</text>'
  }
  return ''
 }
 function pad(n){
  const x=num(n,'x'),y=num(n,'y'),tag=n.tagName,rot=attr(n,'rot')||'R0'
  if(!/^R-?\d+(?:\.\d+)?$/.test(rot))return ''
  const angle=Number(rot.slice(1))
  if(tag==='smd'){
   if(attr(n,'layer')!=='1')return ''
   const dx=num(n,'dx'),dy=num(n,'dy')
   return dx>0&&dy>0?'<rect transform="translate('+x+' '+y+') rotate('+angle+')" x="'+(-dx/2)+'" y="'+(-dy/2)+'" width="'+dx+'" height="'+dy+'" rx=".06" fill="'+gold+'"/>':''
  }
  const drill=num(n,'drill'),diameter=num(n,'diameter')
  if(drill<=0)return ''
  // Eagle may leave the annular diameter to design rules. Show the drill
  // only in that case rather than inventing copper geometry.
  const rim=diameter>drill?(attr(n,'shape')==='square'?'<rect x="'+(-diameter/2)+'" y="'+(-diameter/2)+'" width="'+diameter+'" height="'+diameter+'" fill="'+gold+'"/>':'<circle r="'+diameter/2+'" fill="'+gold+'"/>'):''
  return '<g transform="translate('+x+' '+y+') rotate('+angle+')">'+rim+'<circle r="'+drill/2+'" fill="#18251f"/></g>'
 }
 let traces='',bodies='',pads='',labels=''
 for(const signal of all(board,'signal'))for(const n of children(signal)){
  if(n.tagName==='wire'&&attr(n,'layer')==='1')traces+='<path d="'+wire(n)+'" stroke="'+copper+'" stroke-width="'+num(n,'width')+'" opacity=".35" fill="none" stroke-linecap="round"/>'
  if(n.tagName==='via')pads+='<circle cx="'+num(n,'x')+'" cy="'+num(n,'y')+'" r="'+Math.max(0,num(n,'diameter')/2)+'" fill="'+gold+'"/><circle cx="'+num(n,'x')+'" cy="'+num(n,'y')+'" r="'+num(n,'drill')/2+'" fill="#18251f"/>'
 }
 for(const el of all(board,'element')){
  const pkg=packages.get(attr(el,'library')+':'+attr(el,'package')),rot=attr(el,'rot')||'R0'
  if(!pkg||!/^S?M?R-?\d+(?:\.\d+)?$/.test(rot))continue
  const mirrored=rot.includes('M')
  const tr='translate('+num(el,'x')+' '+num(el,'y')+') rotate('+Number(rot.replace(/^S?M?R/,''))+')'+(mirrored?' scale(-1 1)':'')
  const items=children(pkg)
  // Closed rectangular package outlines provide source-derived body silhouettes.
  // Do not infer bodies from open silk marks or from pin bounding boxes.
  const edges=items.filter(n=>n.tagName==='wire'&&attr(n,'layer')==='21'&&!num(n,'curve'))
  if(!mirrored&&/^[U RCLDQF]\d+$/i.test(attr(el,'name'))&&edges.length===4){
   const points=edges.flatMap(n=>[[num(n,'x1'),num(n,'y1')],[num(n,'x2'),num(n,'y2')]]),counts=new Map()
   for(const point of points){const key=point.join(',');counts.set(key,(counts.get(key)||0)+1)}
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
   if(counts.size===4&&[...counts.values()].every(n=>n===2)&&w>0&&h>0&&points.every(([a,b])=>(a===x||a===x+w)&&(b===y||b===y+h)))
    bodies+='<g transform="'+tr+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx=".08" fill="#29332f" stroke="#65736a" stroke-width=".07"/></g>'
  }
  pads+='<g transform="'+tr+'">'+items.filter(n=>n.tagName==='pad'||(!mirrored&&n.tagName==='smd')).map(pad).join('')+'</g>'
  if(!mirrored)labels+='<g transform="'+tr+'">'+items.map(n=>mark(n,'21')).join('')+'</g>'
 }
 for(const n of children(plain)){
  labels+=mark(n,'21')
  if(n.tagName==='hole')pads+='<circle cx="'+num(n,'x')+'" cy="'+num(n,'y')+'" r="'+num(n,'drill')/2+'" fill="#18251f"/>'
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'"><title>'+esc(credit.name)+' — PCB layout view</title><desc>'+esc(credit.attribution+' '+credit.license+' '+credit.source+' Revision '+credit.revision)+'</desc><g transform="translate('+(-left)+' '+top+') scale(1 -1)"><path d="'+d+' Z" fill="#235342" stroke="#9dbca8" stroke-width=".12"/>'+internalGuides+traces+bodies+pads+labels+'</g></svg>'
 return {svg,bounds:{left,top,width,height}}
}
function generate(){
 const evidence=require('../board-pin-evidence.js'),layouts=[]
 for(const board of evidence){
  const config=fs.readdirSync(dir).filter(f=>f.endsWith('-map.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))).find(c=>c.variant===board.variant)
  if(!config)continue
  if(board.pins.some(p=>!['board-position-matched','port-net-matched-location-unverified'].includes(p.status)))continue
  const bytes=fs.readFileSync(path.join(dir,config.boardFile))
  if(crypto.createHash('sha256').update(bytes).digest('hex')!==config.boardSha256)throw Error('Board hash mismatch')
  const physical=readBoard(bytes),positioned=board.pins.map(pin=>{
   const [element,pad]=pin.boardPad.split(':'),actual=physical.elements.find(e=>e.name===element)?.pads.find(p=>p.id===pad)
   if(!actual||actual.net!==pin.net||Math.hypot(actual.x-pin.boardMm.x,actual.y-pin.boardMm.y)>.001)
    throw Error('PCB pad evidence mismatch '+pin.boardPad)
   return {...pin,boardMm:{x:actual.x,y:actual.y},positionBasis:'pcb-pad'}
  })
  if(!positioned.length)continue
  const {svg,bounds:b}=render(bytes,config)
  const asset='assets/components/pcb-'+config.variant+'.svg'
  const pins=positioned.map(p=>({...p,x:(p.boardMm.x-b.left)/b.width,y:(b.top-p.boardMm.y)/b.height}))
  if(pins.some(p=>p.x<0||p.x>1||p.y<0||p.y>1))throw Error('Pin outside board')
  fs.writeFileSync(path.join(__dirname,'..',asset),svg)
  const assembledUnverifiedPinIds=board.pins.filter(p=>p.status!=='board-position-matched').map(p=>p.id)
  layouts.push({variant:board.variant,libraryRow:board.libraryRow,asset,width:b.width,height:b.height,pins:pins.map(({id,label,x,y,positionBasis})=>({id,label,x,y,positionBasis})),
   ...(assembledUnverifiedPinIds.length?{assembledUnverifiedPinIds}:{}),source:config.source,revision:config.revision,license:config.license,sha256:config.boardSha256})
 }
 fs.writeFileSync(path.join(__dirname,'../board-layouts.js'),"// Generated from pinned manufacturer PCB sources; see tools/render-eagle-layout.cjs.\n(function(){const layouts="+JSON.stringify(layouts,null,1)+";if(typeof module!=='undefined')module.exports=layouts;else window.CircuitMindBoardLayouts=layouts})()\n")
 return layouts
}
if(require.main===module)console.log('Generated',generate().length,'source PCB layouts')
module.exports={render,generate}

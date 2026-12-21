// Original vector artwork. Geometry illustrates connector order, not fabrication dimensions.
const HardwareArt=(()=>{
 const box=(x,y,w,h,color,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
 const localAsset=value=>typeof value==='string'&&/^(?:\/)?assets\/[a-zA-Z0-9_./-]+\.(?:png|svg|jpe?g|webp)$/i.test(value)&&!value.split('/').includes('..')?value:null
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const txt=(x,y,s,size=10,color='#f8fcff')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+color+'">'+esc(s)+'</text>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const chip=(x,y,w,h,n)=>repeat(n,i=>box(x-5,y+3+i*(h-6)/n,w+10,3,'#cfb89a',0))+box(x,y,w,h,'#191d28')+box(x+2,y+2,w-4,h-4,'#303441')+circle(x+6,y+6,2,'#111521')
 const defs='<defs><linearGradient id="steel" x2="1" y2=".3"><stop stop-color="#839399"/><stop offset=".33" stop-color="#f2f3eb"/><stop offset=".7" stop-color="#b1bdc3"/><stop offset="1" stop-color="#78848a"/></linearGradient></defs>'
 const metal='url(#steel)'
 // SVG image errors do not bubble. Reveal the labelled fallback only when
 // loading actually fails, so transparent artwork never shows a card behind it.
 if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('error',event=>{
  const image=event.target
  if(image?.localName==='image'&&image.hasAttribute('data-artwork-image')){
   image.style.display='none'
   const fallback=image.previousElementSibling
   if(fallback?.classList.contains('asset-fallback'))fallback.removeAttribute('display')
  }
 },true)
 function art(p){
  const placeholder=()=>'<g class="asset-fallback" data-artwork-status="'+esc(p.assetStatus||'missing-artwork')+'" pointer-events="none">'+box(0,0,p.w,p.h,'#263746',3)+txt(p.w/2,p.h*.48,'ARTWORK UNAVAILABLE',Math.min(12,p.w/13,p.h/4),'#f0c674')+txt(p.w/2,p.h*.75,String(p.name||'Component').slice(0,28),Math.min(11,p.w/20,p.h/4))+'</g>'
  if(p.art==='physical'&&(!localAsset(p.asset)||p.assetStatus==='ambiguous-source-artwork'))return placeholder()
  // Imported physical artwork already contains the documented body and
  // markings. Keep it on its own visual layer so the generic renderer does
  // not add an unrelated card/rectangle or duplicate component label.
  if(localAsset(p.asset)){
   // Keep a clearly labelled fallback when an asset is unavailable. A failed
   // request must never turn a valid placed component into an empty, invisible
   // record; the fallback is intentionally distinct from source-backed art.
   const fallback='<g class="asset-fallback" display="none" data-artwork-status="missing-artwork" pointer-events="none" opacity=".9">'+box(0,0,p.w,p.h,'#263746',8)+box(12,12,Math.max(20,p.w-24),Math.max(20,p.h-40),'#17232f',5)+txt(p.w/2,Math.max(24,p.h-12),String(p.name||'physical component').slice(0,28),Math.min(13,Math.max(8,p.w/16)),'#d9e3ea')+'</g>'
   const packageLabel=p.profileKind==='bare-ic'&&p.assetStatus==='generated-package'?' data-package-label="'+esc(p.name)+'"':''
   return fallback+'<image data-artwork-image="true"'+packageLabel+' href="'+esc(p.asset)+'" x="0" y="0" width="'+p.w+'" height="'+p.h+'" preserveAspectRatio="xMidYMid meet" pointer-events="none"/>'
  }
  let body=box(0,0,p.w,p.h,p.type==='board'?'#142d32':p.art==='rtc'?'#165d87':'#4b327d',10)
  const hole=(x,y)=>circle(x,y,10,'#e4ba79')+circle(x,y,7,'#151d2b')
  if(p.art==='symbol'||p.art==='generic'){
   body+=box(3,3,p.w-6,p.h-6,p.art==='generic'?'#173637':'#213b50',8)
   if(p.art==='generic'){body+=chip(36,55,86,98,12)+txt(78,108,'MCU',16)+box(51,p.h-36,57,38,metal)}
  }else if(p.art==='p4'){
   body+=box(4,4,47,421,'#0c1923')+chip(148,133,90,92,20)+txt(193,183,'ESP32-P4',14)+txt(181,267,'FUNCTION EV',15)+txt(181,285,'v1.5.2')
   body+=box(112,8,92,71,metal)+box(223,15,82,53,'#272830')+box(325,110,23,125,'#eee8db')+box(270,182,24,120,'#d9d3ca')
   body+=repeat(3,i=>box(87+i*69,386,46,46,metal)+box(90+i*69,421,40,8,'#16212b'))+repeat(12,i=>box(107+i*13,320,7,16,metal)+box(107+i*13,323,7,10,'#ba8966'))
  }else if(p.art==='c3'||p.art==='c6'){
   body+=box(52,-6,102,150,'#141922')+repeat(7,i=>box(60+i*12,2,4,19,'#c89448')+box(60+i*12,i%2?18:2,14,3,'#c89448'))
   body+=repeat(11,i=>box(48,34+i*10,110,5,'#dab685'))+box(53,28,100,114,metal)+txt(103,84,'ESP32-'+p.sku,15,'#173547')+txt(103,104,p.art==='c3'?'MINI-1':'WROOM-1',11,'#173547')+chip(83,178,40,48,7)+txt(103,206,'UART')+box(139,172,12,12,'#90eee5')
   for(const x of [70,136])body+=box(x-12,246,24,24,metal)+circle(x,258,8,'#141721')
   for(const x of p.art==='c3'?[103]:[70,136])body+=box(x-22,p.h-35,44,38,metal)+box(x-17,p.h-7,34,7,'#141721')
  }else if(p.type==='board'){
   body+=box(48,-8,110,209,'#101e23')+repeat(8,i=>box(55+i*12,2,3,22,'#b4915d')+box(55+i*12,i%2?21:2,14,3,'#b4915d'))
   body+=repeat(14,i=>box(45,40+i*11,116,5,'#c6a47a'))+box(51,34,104,157,metal,6)+txt(103,94,'ESP32-S3',16,'#303e48')+txt(103,112,'WROOM-1',12,'#303e48')+txt(103,133,p.sku,13,'#303e48')
   body+=repeat(8,i=>box(60+i*11,217,6,13,'#c9cbbe')+box(60+i*11,220,6,7,i%2?'#131820':'#ba8d64'))
   body+=chip(80,261,46,48,8)+txt(103,289,'UART')+box(56,249,14,14,'#f8f8ed')+circle(63,256,5,'#53ceb9')+box(137,251,7,12,'#e56262')
   body+=txt(103,338,'DevKitC-1',14)+txt(103,354,'v1.1',11)
   for(const x of [70,136])body+=box(x-13,378,26,25,metal)+circle(x,390,9,'#17181e')+txt(x,371,x===70?'RST':'BOOT')+txt(x,430,x===70?'UART':'USB')+box(x-21,439,42,40,metal)+box(x-17,469,34,8,'#151d22')+box(x-12,471,24,3,'#bfbbb0')
  }else if(p.art==='rtc'){
   body+=hole(20,19)+hole(224,19)+txt(122,24,'PRECISION RTC',14)+chip(86,38,72,72,8)+txt(122,78,'DS3231',14)
   body+=repeat(4,i=>box(35+i*10,62,6,19,'#d5cabc')+box(35+i*10,66,6,11,'#26222d'))+box(180,55,22,38,metal)+box(183,60,16,28,'#263749')
  }else{
   body+=box(48,0,70,36,'#2481ab')+chip(64,84,38,60,8)+txt(83,162,'DRV8833',12)+txt(83,180,'DUAL H',10)+hole(83,218)
   body+=repeat(4,i=>box(58+i*14,49,7,16,metal)+box(58+i*14,52,7,10,'#c59269'))
  }
  return body
 }
 const terminalSizes=new WeakMap()
 function terminalSize(p,a){
  let sizes=terminalSizes.get(p)
  if(!sizes){
   sizes=new Map()
   for(const pin of p.pads){
    let nearest=Infinity
    for(const other of p.pads)if(pin!==other)nearest=Math.min(nearest,Math.hypot(pin.x-other.x,pin.y-other.y))
    sizes.set(pin.id,Math.max(.6,Math.min(p.art==='symbol'?4.5:5.5,nearest*.32)))
   }
   terminalSizes.set(p,sizes)
  }
  return sizes.get(a.id)||3
 }
 function socket(p,a,attr,connected=false,hitRadius=16,labelInfo={visible:true,fontSize:10}){
  const board=p.type==='board',rtc=p.art==='rtc',top=a.id.startsWith('J1.')&&!board
  const x=a.x,y=a.y,color=a.locked?'#746b70':a.kind==='power'?'#ff747c':a.kind==='ground'?'#c2c8d4':a.label==='SCL'?'#ffd06c':'#58ead2'
  const formatted=globalThis.CircuitMindPinLabel?.format(a.label)
  const label=labelInfo.text||(board&&a.kind==='gpio'&&/^\d+$/.test(String(a.label))?'IO'+a.label:formatted?.text||a.label)
  const desc=esc((label||'Name unknown')+(formatted?.activeLow?' · active low':'')+' · source ID '+a.id+' · '+(a.detail||a.kind))
  const radius=terminalSize(p,a)
  const icon=p.assetStatus==='source-package-adapter'?'<circle cx="'+x+'" cy="'+y+'" r="'+(radius*.62)+'" fill="none" stroke="'+(connected?color:'#e5b774')+'" stroke-width="'+Math.max(.35,radius*.15)+'"/>':top?circle(x,y,radius,metal)+box(x-radius*.8,y-radius*.16,radius*1.6,radius*.32,'#383940'):circle(x,y,radius,'#e5b774')+circle(x,y,radius*.62,connected?color:'#121723')
  const lx=labelInfo.x??(p.art==='p4'?(x===15?-13:67):rtc||top?x:x+(x<p.w/2?1:-1)*(p.art==='symbol'?54:24)),ly=labelInfo.y??(y+(rtc?-15:top?24:4)),anchor=labelInfo.anchor||'middle'
  const leader=labelInfo.leader?'<path class="terminal-leader" d="M'+x+' '+y+' L'+lx+' '+(ly-(labelInfo.fontSize||10)*.3)+'" fill="none" stroke="#879cad" stroke-width="0.8" opacity=".7"/>':''
  const font=labelInfo.fontSize||10,angle=labelInfo.angle||0
  const width=String(p.art==='symbol'?(a.number+' '+label):label).length*font*.68
  const cx=anchor==='end'?lx-width/2:anchor==='middle'?lx:lx+width/2,cy=ly-font*.3
  const textTransform=angle?' transform="rotate('+(-angle)+' '+cx+' '+cy+')"':''
  const labelMarkup=labelInfo.visible===false?'':leader+'<text class="terminal-label" x="'+(angle?cx:lx)+'" y="'+ly+'"'+textTransform+(formatted?.activeLow?' text-decoration="overline"':'')+' font-size="'+font+'" text-anchor="'+(angle?'middle':anchor)+'" fill="'+(a.locked?'#bd9e9f':'#fff')+'">'+esc(p.art==='symbol'?(a.number+' '+label):label)+'</text>'
  return '<g class="terminal-indicator" pointer-events="none">'+icon+labelMarkup+'</g>'+
  '<circle class="contact-hit" tabindex="0" role="button" aria-label="'+desc+'" cx="'+x+'" cy="'+y+'" r="'+hitRadius+'" '+attr+'><title>'+desc+'</title></circle>'
 }
 const imageChecks=new Map()
 const packageOutlines=new Map()
 function bindPackage(image,url){
  if(!image.hasAttribute('data-package-label')||!globalThis.CircuitMindPackageBody||typeof fetch==='undefined'||image.dataset.packageBound)return
  image.dataset.packageBound='true'
  let result=packageOutlines.get(url)
  if(!result){
   result=fetch(url).then(r=>r.ok?r.text():null).then(svg=>globalThis.CircuitMindPackageBody.outline(svg)).catch(()=>null)
   packageOutlines.set(url,result)
   if(packageOutlines.size>512)packageOutlines.delete(packageOutlines.keys().next().value)
  }
  result.then(shape=>{
   if(!shape||!image.isConnected)return
   const ns='http://www.w3.org/2000/svg',doc=image.ownerDocument,make=(tag,attrs)=>{
    const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el
   }
   const layer=make('svg',{x:0,y:0,width:image.getAttribute('width'),height:image.getAttribute('height'),viewBox:shape.viewBox,
    preserveAspectRatio:'xMidYMid meet','pointer-events':'none','data-generated-package-body':'true'})
   const defs=make('defs',{}),gradient=make('linearGradient',{id:'circuitmind-mould',x2:'1',y2:'1'})
   gradient.append(make('stop',{offset:'0','stop-color':'#414b56'}),make('stop',{offset:'1','stop-color':'#222a33'}));defs.append(gradient);layer.append(defs)
   layer.append(make('polygon',{points:shape.points.map(p=>p.join(',')).join(' '),fill:'url(#circuitmind-mould)',stroke:'#536171','stroke-width':'.6'}))
   const [cx,cy]=shape.center,label=String(image.getAttribute('data-package-label')||'').slice(0,24),vertical=shape.height>shape.width*1.3
   const length=vertical?shape.height:shape.width,cross=vertical?shape.width:shape.height,size=Math.min(cross*.24,length/Math.max(1,label.length*.64),12)
   if(label&&size>=2){
    const text=make('text',{x:cx,y:cy,'text-anchor':'middle','dominant-baseline':'central','font-size':size,fill:'#d3dbe1',
     ...(vertical?{transform:'rotate(-90 '+cx+' '+cy+')'}:{})});text.textContent=label;layer.append(text)
   }
   image.parentNode.insertBefore(layer,image)
  })
 }
 function bind(root){
  if(!root?.querySelectorAll||typeof Image==='undefined')return
  for(const svgImage of root.querySelectorAll('image[data-artwork-image]')){
   const url=svgImage.getAttribute('href')
   if(!url)continue
   bindPackage(svgImage,url)
   let check=imageChecks.get(url)
   if(!check){
    check=new Promise(resolve=>{
     const probe=new Image()
     probe.onload=()=>resolve(true)
     probe.onerror=()=>resolve(false)
     probe.src=url
    })
    imageChecks.set(url,check)
    if(imageChecks.size>1024)imageChecks.delete(imageChecks.keys().next().value)
   }
   check.then(ok=>{
    svgImage.dataset.artworkLoaded=String(ok)
    if(ok)return
    svgImage.style.display='none'
    const fallback=svgImage.previousElementSibling
    if(fallback?.classList.contains('asset-fallback'))fallback.removeAttribute('display')
   })
  }
 }
 return {art,defs,socket,esc,bind}
})()

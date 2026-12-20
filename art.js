// Original vector artwork. Geometry illustrates connector order, not fabrication dimensions.
const HardwareArt=(()=>{
 const box=(x,y,w,h,color,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const txt=(x,y,s,size=10,color='#f8fcff')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+color+'">'+s+'</text>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const chip=(x,y,w,h,n)=>repeat(n,i=>box(x-5,y+3+i*(h-6)/n,w+10,3,'#cfb89a',0))+box(x,y,w,h,'#191d28')+box(x+2,y+2,w-4,h-4,'#303441')+circle(x+6,y+6,2,'#111521')
 const defs='<defs><linearGradient id="steel" x2="1" y2=".3"><stop stop-color="#839399"/><stop offset=".33" stop-color="#f2f3eb"/><stop offset=".7" stop-color="#b1bdc3"/><stop offset="1" stop-color="#78848a"/></linearGradient></defs>'
 const metal='url(#steel)'
 function art(p){
  const placeholder=()=>'<g class="asset-fallback" data-artwork-status="'+esc(p.assetStatus||'missing-artwork')+'" pointer-events="none" opacity=".95">'+box(0,0,p.w,p.h,'#263746',8)+box(12,12,Math.max(20,p.w-24),Math.max(20,p.h-40),'#17232f',5)+txt(p.w/2,Math.max(24,p.h-28),'ARTWORK UNAVAILABLE',Math.min(12,Math.max(8,p.w/18)),'#f0c674')+txt(p.w/2,Math.max(38,p.h-10),String(p.name||'physical component').slice(0,30),Math.min(12,Math.max(8,p.w/18)),'#d9e3ea')+'</g>'
  if(p.art==='physical'&&(!p.asset||p.assetStatus==='ambiguous-source-artwork'))return placeholder()
  // Imported physical artwork already contains the documented body and
  // markings. Keep it on its own visual layer so the generic renderer does
  // not add an unrelated card/rectangle or duplicate component label.
  if(p.asset){
   // Keep a clearly labelled fallback when an asset is unavailable. A failed
   // request must never turn a valid placed component into an empty, invisible
   // record; the fallback is intentionally distinct from source-backed art.
   const fallback='<g class="asset-fallback" data-artwork-status="source-backed-physical-artwork" pointer-events="none" opacity=".9">'+box(0,0,p.w,p.h,'#263746',8)+box(12,12,Math.max(20,p.w-24),Math.max(20,p.h-40),'#17232f',5)+txt(p.w/2,Math.max(24,p.h-12),String(p.name||'physical component').slice(0,28),Math.min(13,Math.max(8,p.w/16)),'#d9e3ea')+'</g>'
   return fallback+'<image href="'+esc(p.asset)+'" x="0" y="0" width="'+p.w+'" height="'+p.h+'" preserveAspectRatio="xMidYMid meet" pointer-events="none" onerror="this.remove()"/>'
  }
  let body=box(0,0,p.w,p.h,p.type==='board'?'#142d32':p.art==='rtc'?'#165d87':'#4b327d',10)
  const hole=(x,y)=>circle(x,y,10,'#e4ba79')+circle(x,y,7,'#151d2b')
  if(p.art==='symbol'||p.art==='generic'){
   body+=box(3,3,p.w-6,p.h-6,p.art==='generic'?'#173637':'#213b50',8)
   if(p.art==='generic'){if(p.asset)body+='<image href="'+String(p.asset).replace(/"/g,'&quot;')+'" x="18" y="24" width="'+(p.w-36)+'" height="'+(p.h-48)+'" preserveAspectRatio="xMidYMid meet"/>';else body+=chip(36,55,86,98,12)+txt(78,108,'MCU',16)+box(51,p.h-36,57,38,metal)}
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
 function socket(p,a,attr,connected=false,hitRadius=16,labelInfo={visible:true,fontSize:10}){
  const board=p.type==='board',rtc=p.art==='rtc',top=a.id.startsWith('J1.')&&!board
  const x=a.x,y=a.y,color=a.locked?'#746b70':a.kind==='power'?'#ff747c':a.kind==='ground'?'#c2c8d4':a.label==='SCL'?'#ffd06c':'#58ead2'
  const label=board&&a.kind==='gpio'?'IO'+a.label:a.label
  const desc=esc(a.id+' · '+label+' · '+(a.detail||a.kind))
  const icon=top?circle(x,y,6,metal)+box(x-5,y-1,10,2,'#383940'):circle(x,y,p.art==='symbol'?4.5:5.5,'#e5b774')+circle(x,y,p.art==='symbol'?2.5:3.5,connected?color:'#121723')
  const lx=labelInfo.x??(p.art==='p4'?(x===15?-13:67):rtc||top?x:x+(x<p.w/2?1:-1)*(p.art==='symbol'?54:24)),ly=labelInfo.y??(y+(rtc?-15:top?24:4)),anchor=labelInfo.anchor||'middle'
  const labelMarkup=labelInfo.visible===false?'':'<text class="terminal-label" x="'+lx+'" y="'+ly+'" font-size="'+(labelInfo.fontSize||10)+'" text-anchor="'+anchor+'" fill="'+(a.locked?'#bd9e9f':'#fff')+'">'+esc(p.art==='symbol'?(a.number+' '+label).slice(0,13):label)+'</text>'
  return '<g class="terminal-indicator" pointer-events="none">'+icon+labelMarkup+'</g>'+
  '<circle class="contact-hit" tabindex="0" role="button" aria-label="'+desc+'" cx="'+x+'" cy="'+y+'" r="'+hitRadius+'" '+attr+'><title>'+desc+'</title></circle>'
 }
 return {art,defs,socket,esc}
})()

// Board illustrations and measured header centers in the 720px source previews.
// These coordinates describe the published drawings, not PCB fabrication data.
(function(root){
 const base='https://github.com/espressif/esp-dev-kits/blob/d9298299d2b666eea5f289dc397ee132b81fa8be/docs/_static/'
 const layouts={
  s3:{ids:['s3-N8@1','s3-N8R2@1','s3-N16R8@1'],guide:'https://documentation.espressif.com/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html',labels:{'J3.2':'TX','J3.3':'RX'},file:'ESP32-S3-DevKitC-1-v1.1-pinlayout.jpg',
   path:'esp32-s3-devkitc-1/ESP32-S3_DevKitC-1_pinlayout_v1.1.jpg',
   sha256:'3237fd9183a10d686a5bdd2268e40fb6f5624526a85132e717b8ada8b5cbdf7b',
   size:[1584,1080],preview:[720,491],crop:[693,169,266,667],width:206,height:517,
   columns:[320.15,429.2],rows:[83.5,95.5,108,120.5,132.5,144.5,156.5,168.5,180.5,192.5,205,217.5,229.5,241.5,253.5,265.5,277.5,289.5,302,314.5,326.5,338.5]},
  c3:{ids:['c3@1'],guide:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html',labels:{'J3.2':'TX','J3.3':'RX'},file:'ESP32-C3-DevKitM-1-v1-pinout.png',path:'esp32-c3-devkitm-1/esp32-c3-devkitm-1-v1-pinout.png',
   sha256:'fc7af279350219e235de68524038271ce9dc4cfa28c908b7315eee2676c997c7',
   size:[1600,1091],preview:[720,491],crop:[620,151,360,598],width:206,height:342,
   columns:[286.88,432.2],rows:[102,117,133,149,164,180,196,211,227,243,258,274,290,305,321]},
  c6:{ids:['c6@1'],guide:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html',labels:{'J3.2':'TX','J3.3':'RX'},file:'ESP32-C6-DevKitC-1-v12-pin-layout.png',path:'esp32-c6-devkitc-1/esp32-c6-devkitc-1-pin-layout.png',
   sha256:'fe44a432672e82328852fedde18eec76740e99935f48d237ccdd29a0af464074',
   size:[1307,1024],preview:[720,564],crop:[708,113,256,603],width:206,height:485,
   columns:[396.5,523.5],rows:[108,122,136,150,164,178.5,192.5,206.5,220.5,234.5,249,263,277,291,305,319.5]}
 }
 function apply(part){
  const [key,l]=Object.entries(layouts).find(([,v])=>v.ids.includes(part.id))||[]
  if(!l)return part
  const [left,top,w,h]=l.crop
  const point=(value,axis)=>+(((value*l.size[axis]/l.preview[axis]-l.crop[axis])/l.crop[axis+2])*(axis?l.height:l.width)).toFixed(3)
  const pads=part.pads.map(p=>{
   const m=p.id.match(/^J([13])\.(\d+)$/),row=m&&Number(m[2])-1,col=m&&m[1]==='1'?0:1
   if(!m||row<0||row>=l.rows.length)throw Error('Unexpected board header '+p.id)
   return {...p,label:l.labels?.[p.id]||p.label,x:point(l.columns[col],0),y:point(l.rows[row],1)}
  })
  return {...part,pads,w:l.width,h:l.height,source:l.guide,asset:'/assets/components/espressif-'+key+'-layout.png',
   assetStatus:'manufacturer-layout-illustration',geometryStatus:'manufacturer-illustration',
   artworkCredit:'Espressif · CC BY-SA 4.0 · pin-layout illustration',artworkSource:base+l.path}
 }
 const api={layouts,apply}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindBoardArtwork=api
})(globalThis)

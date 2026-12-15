// Pinned, public library data. Fetched only by the optional build step.
const fs=require('node:fs'),path=require('node:path')
const {unzipSync,strFromU8}=require('fflate')
const roots={
  espressif:'espressif/esp-dev-kits/d9298299d2b666eea5f289dc397ee132b81fa8be/docs/_static/',
  fritzing:'fritzing/fritzing-parts/27535f2fd02097be9bed229b75aa8e9be282a4a0/',
  adafruit:'adafruit/Fritzing-Library/177b43989c4e827ac2f1cb4581ed4ea3efc07ac6/parts/'
}
const urls=Object.fromEntries(Object.entries(roots).map(([k,v])=>[k,'https://raw.githubusercontent.com/'+v]))
const sourceManifest=Object.freeze([
 {id:'fritzing-core',name:'Fritzing core',repository:'https://github.com/fritzing/fritzing-parts',revision:'27535f2fd02097be9bed229b75aa8e9be282a4a0',license:'CC BY-SA 3.0',archive:'core.zip'},
 {id:'adafruit',name:'Adafruit Fritzing Library',repository:'https://github.com/adafruit/Fritzing-Library',revision:'177b43989c4e827ac2f1cb4581ed4ea3efc07ac6',license:'CC BY-SA 3.0',archive:'adafruit.zip'},
 {id:'sparkfun',name:'SparkFun Fritzing Library',repository:'https://github.com/sparkfun/Fritzing-Library',revision:null,license:'CC BY-SA 3.0',status:'awaiting local archive or verified revision'},
 {id:'seeed',name:'Seeed Studio Fritzing Library',repository:'https://github.com/Seeed-Studio/Fritzing-Library',revision:null,license:'CC BY-SA 3.0',status:'awaiting local archive or verified revision'},
 {id:'arduino',name:'Arduino hardware resources',repository:'https://github.com/arduino/Arduino',revision:null,license:'LGPL-2.1',status:'awaiting local archive or verified revision'},
 {id:'kicad-footprints',name:'KiCad footprints',repository:'https://github.com/KiCad/kicad-footprints',revision:null,license:'CC BY-SA 4.0 with KiCad exception',status:'awaiting local archive or verified revision'},
 {id:'kicad-symbols',name:'KiCad symbols',repository:'https://github.com/KiCad/kicad-symbols',revision:null,license:'CC BY-SA 4.0 with KiCad exception',status:'awaiting local archive or verified revision'}
])
const photos={
  s3layout:'esp32-s3-devkitc-1/ESP32-S3_DevKitC-1_pinlayout_v1.1.jpg',
  c3layout:'esp32-c3-devkitm-1/esp32-c3-devkitm-1-v1-pinout.png',
  c6layout:'esp32-c6-devkitc-1/esp32-c6-devkitc-1-pin-layout.png',
  s3:'esp32-s3-devkitc-1/ESP32-S3-DevKitC-1_v1.1-annotated-photo.png',
  c3:'esp32-c3-devkitm-1/esp32-c3-devkitm-1-v1-annotated-photo.png',
  c6:'esp32-c6-devkitc-1/esp32-c6-devkitc-1-v1.2-annotated-photo.png',
  p4:'esp32-p4-function-ev-board/esp32-p4-function-ev-board-annotated-photo-front_v1.5.2.png'
}
const parts={
  rtc:'Adaruit DS3231',drv:'Adafruit DRV8833 DC-Stepper Motor Driver',
  bme:'Adafruit BME280',buck:'Adafruit AP3429 3.3V Buck',
  uno:'core/arduino_Uno_Rev3(fix)',sonar:'core/hc-sr04_bf8299a_002',
  resistor:'obsolete/resistor_1k',battery:'core/Battery block 9V',
  bmp:'core/bmp180_breakout',bridge:'core/Motor Driver 1A Dual TB6612FNG v11',
  cells:'core/electromechanical-battery-2-aa',driver:'core/L293D'
}
const folder=path.resolve('.review','physical')
async function read(src){
  const u=new URL(src)
  if(!Object.values(urls).some(prefix=>u.href.startsWith(prefix)))throw Error('Unexpected library path')
  const file=path.join(folder,require('node:crypto').createHash('sha256').update(u.href).digest('hex'))
  if(fs.existsSync(file))return fs.readFileSync(file)
  const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(18000)})
  if(!r.ok)throw Error(u+' '+r.status)
  const chunks=[]
  let length=0
  for await(const bytes of r.body){
    if((length+=bytes.length)>8000000)throw Error('Oversize source')
    chunks.push(bytes)
  }
  const data=Buffer.concat(chunks)
  fs.mkdirSync(folder,{recursive:true})
  fs.writeFileSync(file,data)
  return data
}
async function load(id){
  const part=parts[id]
  if(photos[id]){
    const url=urls.espressif+photos[id]
    return {url,png:await read(url)}
  }
  if(!part.includes('/')){
    const url=urls.adafruit+encodeURIComponent(part)+'.fzpz'
    const files=unzipSync(await read(url),{filter:f=>f.originalSize<2500000&&/(\.fzp$|breadboard.*\.svg$)/i.test(f.name)})
    const get=re=>strFromU8(files[Object.keys(files).find(k=>re.test(k))])
    return {url,fzp:get(/\.fzp$/i),svg:get(/breadboard.*\.svg$/i)}
  }
  const url=urls.fritzing+encodeURI(part)+'.fzp',fzp=String(await read(url))
  const file=fzp.match(/<breadboardView[^>]*>[\s\S]*?image="([^"]+)"/)?.[1]
  if(!/^breadboard\/[^/]+\.svg$/i.test(file))throw Error('Missing breadboard')
  const svgURL=urls.fritzing+'svg/'+part.split('/')[0]+'/'+encodeURI(file)
  return {url,fzp,svgURL,svg:String(await read(svgURL))}
}
module.exports={load,parts,photos,roots,urls,sourceManifest}
if(require.main===module)Promise.all([...Object.keys(photos),...Object.keys(parts)].map(async id=>{
  try{
    const {png,svg,fzp}=await load(id)
    if(png){
      await require('sharp')(png).resize(720).png().toFile(path.join(folder,id+'.png'))
      const {width,height}=await require('sharp')(png).metadata()
      console.log(id,width,height)
    }else console.log(id,svg.length,svg.match(/<svg[^>]+>/)?.[0].slice(-170),fzp.match(/<author>.*?<\/author>/)?.[0],
      [...fzp.matchAll(/<connector\s+[^>]*?name="([^"]*)"/g)].map(m=>m[1]).join(','))
  }catch(err){console.log(id,err.message)}
}))

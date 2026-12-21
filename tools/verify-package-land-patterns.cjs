// Replay exact SVG pad geometry against the measured asset manifest.
// TI's example land pattern is a reference, not a manufacturing approval.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {DOMParser}=require('@xmldom/xmldom')
const {landPatterns,compareLandPattern}=require('../device-electrical-evidence')
function measure(bytes,count){
 const doc=new DOMParser().parseFromString(String(bytes),'image/svg+xml')
 const groups=Array.from(doc.getElementsByTagName('g'))
 if(groups.length!==1||!/^scale\(18\) translate\([-\d.]+ [-\d.]+\)$/.test(groups[0].getAttribute('transform')))
  throw Error('Unsupported footprint transform')
 const pads=Array.from(doc.getElementsByTagName('rect')).flatMap(r=>{
  const title=r.getElementsByTagName('title')[0]?.textContent.match(/^Pad (\d+)$/)
  if(!title)return []
  const x=Number(r.getAttribute('x')),y=Number(r.getAttribute('y')),w=Number(r.getAttribute('width')),h=Number(r.getAttribute('height'))
  if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||!/^rotate\(0 [-\d.]+ [-\d.]+\)$/.test(r.getAttribute('transform')))
   throw Error('Unsupported pad geometry')
  return [{id:Number(title[1]),x:x+w/2,y:y+h/2,w,h}]
 })
 if(count%2||pads.length!==count||new Set(pads.map(p=>p.id)).size!==count)throw Error('Incomplete pad set')
 pads.sort((a,b)=>a.id-b.id)
 if(pads.some((p,i)=>p.id!==i+1))throw Error('Missing numbered pad')
 const half=count/2,first=pads[0],last=pads[half-1],opposite=pads[count-1]
 const pitch=(last.x-first.x)/(half-1),spacing=Math.abs(first.y-opposite.y)
 const near=(a,b)=>Math.abs(a-b)<1e-5
 if(pitch<=0||spacing<=0||pads.some((p,i)=>{
  const row=i<half?0:1,col=row?count-1-i:i
  return !near(p.x,first.x+col*pitch)||!near(p.y,row?opposite.y:first.y)||!near(p.w,first.w)||!near(p.h,first.h)
 }))throw Error('Unsupported or inconsistent pad arrangement')
 const round=n=>+n.toFixed(4)
 return {pitch:round(pitch),rowSpacing:round(spacing),padAlongRow:round(first.w),padAcrossRow:round(first.h)}
}
function verify(root=path.resolve(__dirname,'..')){
 return Object.entries(landPatterns).map(([hash,pattern])=>{
  const bytes=fs.readFileSync(path.join(root,'assets','parts',hash+'.svg'))
  if(crypto.createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Asset hash mismatch')
  const actual=measure(bytes,pattern.count)
  for(const [key,value] of Object.entries(actual))if(Math.abs(value-pattern[key])>1e-5)
   throw Error(pattern.package+' '+key+' differs from recorded measurement')
  return {hash,package:pattern.package,actual,reference:pattern.reference,comparison:compareLandPattern(pattern)}
 })
}
if(require.main===module)console.log(JSON.stringify(verify(),null,2))
module.exports={measure,verify}

// Read physical pads and named nets from an Eagle board file. No source code
// or external entities are executed. Coordinates are board-space millimetres.
const {DOMParser}=require('@xmldom/xmldom')
const crypto=require('node:crypto')
function readBoard(bytes){
 const text=Buffer.isBuffer(bytes)?bytes.toString('utf8'):String(bytes)
 if(Buffer.byteLength(text)>20*1024*1024||/<!ENTITY/i.test(text))throw Error('Unsafe or oversized board file')
 const fail=message=>{throw Error(message)}
 const doc=new DOMParser({onError:(level,message)=>{if(level!=='warning')fail(message)}}).parseFromString(text,'text/xml')
 const list=(node,tag)=>Array.from(node.getElementsByTagName(tag)),a=(n,k)=>n.getAttribute(k)
 const number=(n,k)=>{const v=Number(a(n,k));if(!a(n,k)||!Number.isFinite(v))throw Error('Invalid '+k);return v}
 const packages=new Map()
 for(const lib of list(doc,'library'))for(const pkg of list(lib,'package')){
  const pads=[...list(pkg,'pad'),...list(pkg,'smd')].map(p=>({id:a(p,'name'),x:number(p,'x'),y:number(p,'y')}))
  packages.set(a(lib,'name')+':'+a(pkg,'name'),pads)
 }
 const nets=new Map()
 for(const signal of list(doc,'signal'))for(const ref of list(signal,'contactref')){
  const key=a(ref,'element')+':'+a(ref,'pad')
  if(nets.has(key)&&nets.get(key)!==a(signal,'name'))throw Error('Conflicting pad nets')
  nets.set(key,a(signal,'name'))
 }
 const elements=[]
 for(const el of list(doc,'element')){
  const name=a(el,'name'),rot=a(el,'rot')||'R0',match=rot.match(/^(S?M?R)(-?\d+(?:\.\d+)?)$/)
  if(!match)throw Error('Unsupported rotation '+rot)
  const angle=Number(match[2])*Math.PI/180,mirror=match[1].includes('M'),cos=Math.cos(angle),sin=Math.sin(angle)
  const x=number(el,'x'),y=number(el,'y'),pkg=a(el,'package')
  const pads=packages.get(a(el,'library')+':'+pkg)||[]
  elements.push({name,package:pkg,value:a(el,'value')||null,pads:pads.map(p=>{
   const px=mirror?-p.x:p.x
   return {id:p.id,x:+(x+px*cos-p.y*sin).toFixed(5),y:+(y+px*sin+p.y*cos).toFixed(5),net:nets.get(name+':'+p.id)||null}
  })})
 }
 return {sha256:crypto.createHash('sha256').update(text).digest('hex'),elements}
}
module.exports={readBoard}

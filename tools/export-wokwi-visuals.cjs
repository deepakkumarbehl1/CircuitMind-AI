// Build visual snapshots from the pinned, MIT-licensed Wokwi source in an
// isolated browser. No Wokwi code is shipped or run by the application.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {unzipSync,strFromU8}=require('fflate'),{chromium}=require('playwright')
const {sanitizeSvg}=require('../physical-assets'),{loadRows}=require('./import-collections.cjs')
const {writeLibrary}=require('./import-physical-archive.cjs')
const visualMetadata=require('./wokwi-visual-metadata.json')
const revision='34a216f66ec3b862c57e52d2232a9e39b108a4c7'
const sha='7d68890762cf9fc67fd69731713ba7b925adc248f1fdeb48c2b968df6048a3f6'
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
async function main(){
 const archive=process.argv.slice(2).find(a=>!a.startsWith('--'))
 if(!archive)throw Error('Provide the pinned Wokwi archive.')
 const bytes=fs.readFileSync(archive)
 if(hash(bytes)!==sha)throw Error('Unexpected Wokwi archive hash.')
 const root=path.resolve('.review/wokwi-export-'+sha.slice(0,12))
 const files=unzipSync(bytes,{filter:f=>f.originalSize<2000000&&/\/src\/[^\\]*\.(?:ts|svg|json)$/.test(f.name)})
 const elements=[]
 for(const [entry,data] of Object.entries(files)){
  const relative=entry.slice(entry.indexOf('/')+1)
  if(relative.split('/').some(p=>!p||p==='..'))throw Error('Unsafe archive path')
  const dest=path.join(root,relative);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data)
  if(!/\/[^/]+-element\.ts$/.test(relative))continue
  const tag=strFromU8(data).match(/@customElement\(['"]([\w-]+)['"]\)/)?.[1]
  if(tag)elements.push({tag,file:relative,dest})
 }
 const esbuild=require('esbuild')
 const bundle=await esbuild.build({
  stdin:{contents:elements.map(e=>'import '+JSON.stringify(e.dest)).join('\n'),resolveDir:root,loader:'ts'},
  bundle:true,write:false,platform:'browser',format:'iife',
  nodePaths:[path.resolve('node_modules')],
  tsconfigRaw:{compilerOptions:{experimentalDecorators:true,useDefineForClassFields:false}}
 })
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const snapshots=[],rejected=[]
 try{
  const page=await browser.newPage()
  await page.route('**/*',route=>route.abort())
  await page.setContent('<!doctype html><body></body>')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const element of elements){
   try{
    const snapshot=await page.evaluate(async tag=>{
     const host=document.createElement(tag);host.style.display='block';document.body.append(host)
     try{
      await Promise.race([host.updateComplete,new Promise((_,reject)=>setTimeout(()=>reject(Error('Render timeout')),2000))])
      const svg=host.shadowRoot?.querySelector('svg')
      if(!svg||svg.querySelector('image,foreignObject,script'))throw Error('No standalone SVG')
      const r=svg.getBoundingClientRect(),h=host.getBoundingClientRect(),vb=svg.viewBox.baseVal
      if(!(r.width>0&&r.height>0))throw Error('Empty viewport')
      const pins=Array.from(host.pinInfo||[]).map(p=>({name:p.name,x:(p.x-(r.left-h.left))/r.width*(vb.width||r.width),y:(p.y-(r.top-h.top))/r.height*(vb.height||r.height)}))
      if(!pins.length||pins.length>512||pins.some(p=>!p.name||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<-.1||p.y<-.1||p.x>(vb.width||r.width)*1.02||p.y>(vb.height||r.height)*1.02))throw Error('Invalid pin coordinates')
      const clone=svg.cloneNode(true)
      if(!vb.width||!vb.height)clone.setAttribute('viewBox','0 0 '+r.width+' '+r.height)
      return {svg:new XMLSerializer().serializeToString(clone),pins,w:vb.width||r.width,h:vb.height||r.height}
     }finally{host.remove()}
    },element.tag)
    const doc=new (require('@xmldom/xmldom').DOMParser)().parseFromString(snapshot.svg,'image/svg+xml')
    const svg=doc.documentElement,ids=new Map(Array.from(svg.getElementsByTagName('*')).filter(e=>e.hasAttribute('id')).map(e=>[e.getAttribute('id'),e]))
    for(const use of Array.from(svg.getElementsByTagName('use'))){
     const href=use.getAttribute('href')||use.getAttribute('xlink:href'),target=href?.startsWith('#')?ids.get(href.slice(1)):null
     if(!target||target.localName==='use'||target.getElementsByTagName('use').length)throw Error('Unsupported SVG reference')
     const group=doc.createElementNS(svg.namespaceURI,'g'),copy=target.cloneNode(true)
     copy.removeAttribute('id');for(const e of Array.from(copy.getElementsByTagName('*')))e.removeAttribute('id')
     group.setAttribute('transform',(use.getAttribute('transform')||'')+' translate('+(Number(use.getAttribute('x'))||0)+' '+(Number(use.getAttribute('y'))||0)+')')
     group.appendChild(copy);use.parentNode.replaceChild(group,use)
    }
    const safe=sanitizeSvg(new (require('@xmldom/xmldom').XMLSerializer)().serializeToString(svg))
    const seen=new Set(),pads=snapshot.pins.map(p=>{
     if(seen.has(p.name))throw Error('Duplicate pin name')
     seen.add(p.name);return [p.name,p.name,Math.max(0,Math.min(snapshot.w,p.x)),Math.max(0,Math.min(snapshot.h,p.y))]
    })
    const slug=element.tag.replace(/^wokwi-/,'').toUpperCase()
    const [profileKind,category]=visualMetadata[element.tag]||['discrete-component','Electronic component']
    const row=[safe.hash.slice(0,20),slug+' · Wokwi illustration',element.file,
     'https://github.com/wokwi/wokwi-elements/blob/'+revision+'/'+element.file,'Wokwi',
     element.tag+'@'+revision,safe.hash,snapshot.w,snapshot.h,pads,[],null,null,['Wokwi visual model',category],revision,'MIT',{kind:'illustrative-visual',profileKind,category}]
    snapshots.push({row,svg:safe.content,hash:safe.hash})
   }catch(error){rejected.push({tag:element.tag,reason:String(error.message).slice(0,200)})}
  }
 }finally{await browser.close()}
 const existing=loadRows('imported-library.js'),ids=new Set(existing.map(r=>r[5]))
 const added=snapshots.filter(s=>!ids.has(s.row[5]))
 const report={revision,archiveSha256:sha,candidates:elements.length,added:added.length,rejected}
 fs.mkdirSync('.review/physical/wokwi-export',{recursive:true})
 fs.writeFileSync('.review/physical/wokwi-export/report.json',JSON.stringify(report,null,2))
 if(process.argv.includes('--apply')){
  for(const a of added)fs.writeFileSync(path.join('assets/parts',a.hash+'.svg'),a.svg)
  const refreshed=new Map(snapshots.map(a=>[a.row[5],a.row]))
  writeLibrary('imported-library.js',[...existing.map(r=>refreshed.get(r[5])||r),...added.map(a=>a.row)])
 }
 console.log(JSON.stringify({candidates:elements.length,rendered:snapshots.length,added:added.length,rejected:rejected.length,applied:process.argv.includes('--apply')}))
}
main().catch(error=>{console.error(error.stack);process.exitCode=1})

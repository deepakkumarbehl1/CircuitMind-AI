(function(){
 const core=(typeof coreLibrary!=='undefined'?coreLibrary:window.CircuitMindCoreLibrary)||[]
 const ada=(typeof adafruitLibrary!=='undefined'?adafruitLibrary:window.CircuitMindAdafruitLibrary)||[]
 const kicad=(typeof kicadPackageLibrary!=='undefined'?kicadPackageLibrary:window.kicadPackageLibrary)||[]
 const imported=(typeof importedLibrary!=='undefined'?importedLibrary:window.importedLibrary)||[]
 const optional=[window.expandedLibrary,window.additionalLibrary,window.packageLibrary,imported].filter(Array.isArray).flat()
 const rows=[...core,...ada,...kicad,...optional]
 const normalize=v=>String(v??'').toLowerCase().replace(/[^a-z0-9]+/g,'')
 const sourceFor=(author,file,recordSource,recordLicense)=>{
  if(/^https:\/\//i.test(String(recordSource||'')))return {name:String(author||'Imported archive'),url:String(recordSource),license:recordLicense||'unknown'}
  const text=String(author||'')+' '+String(file||'')
  if(/kicad/i.test(text))return {name:'KiCad physical packages',url:'https://github.com/KiCad/kicad-footprints',license:'CC BY-SA 4.0 with KiCad exception'}
  if(/adafruit|fritzing-library/i.test(text))return {name:'Adafruit Fritzing Library',url:'https://github.com/adafruit/Fritzing-Library',license:'CC BY-SA 3.0'}
  if(/sparkfun/i.test(text))return {name:'Fritzing core · SparkFun contribution',url:'https://github.com/fritzing/fritzing-parts',license:'CC BY-SA 3.0'}
  return {name:'Fritzing core',url:'https://github.com/fritzing/fritzing-parts',license:'CC BY-SA 3.0'}
 }
 function profile(row){
  const [key,name,,file,author,moduleId,hash,w,h,pads=[],internal=[],widthMM,heightMM,props=[],revision,recordLicense]=row
  const source=sourceFor(author,file,file,recordLicense), variant=moduleId||name||key
  const safePads=(Array.isArray(pads)?pads:[]).map((pad,i)=>{
   const [id,label,x,y,kind,detail]=Array.isArray(pad)?pad:[]
   const labelText=String(label||id||i+1)
   return {id:String(id||'pad'+i),label:labelText,number:String(id||i+1),x:Number(x),y:Number(y),kind:kind||(/gnd|0v|vss|agnd/i.test(labelText)?'ground':/vcc|vin|\+v|5v|3v3|vdd/i.test(labelText)?'power':'gpio'),locked:/n\/c|reserved/i.test(labelText),detail:detail||'Physical terminal mapped from source definition'}
  })
  const category=String(props?.find?.(v=>/resistor|capac|diode|sensor|motor|battery|connector|display|led|module|board|ic|driver/i.test(String(v)))||'electronic component')
  return {schema:1,id:'physical:'+key,type:'module',name:name||variant,manufacturer:author||null,variant,revision:revision||null,category,aliases:[file,moduleId,name].filter(Boolean),asset:hash?'/assets/parts/'+hash+'.png':null,thumbnail:hash?'/assets/parts/'+hash+'.png':null,art:'physical',w:Number(w)||180,h:Number(h)||120,pads:safePads,internal,widthMM,heightMM,props,source:source.url,sourceName:source.name,license:source.license,assetStatus:hash?'source-backed-physical-artwork':'missing-artwork'}
 }
 const profiles=rows.map(profile)
 // Keep every source row for provenance and audit, but expose one deterministic
 // variant in Studio search so repeated community copies do not clutter results.
 let searchProfiles=[...new Map(profiles.map(p=>[p.variant,p])).values()]
 const validTerminals=p=>Array.isArray(p.pads)&&p.pads.length>0&&p.pads.every(a=>a.id&&Number.isFinite(a.x)&&Number.isFinite(a.y))
 const validGraphics=p=>Boolean(p.asset&&(/^[a-f0-9]{64}\.(?:png|svg)$/.test(p.asset.split('/').pop())||/^\/assets\/components\/[a-z0-9_.-]+\.(?:svg|png)$/i.test(p.asset)))
 // Normalize and sort the searchable records once. Repeating this work for
 // every keystroke made library filtering scale poorly as the registry grew.
 let indexedProfiles=[]
 const resultCache=new Map()
 const indexedText=p=>normalize([p.name,p.variant,p.manufacturer,p.category,p.sourceName,...p.aliases,p.props].join(' '))
 const rebuildSearchIndex=()=>{
  indexedProfiles=searchProfiles.map(profile=>({profile,text:indexedText(profile),source:normalize([profile.sourceName,profile.manufacturer].join(' '))})).sort((a,b)=>a.profile.name.localeCompare(b.profile.name))
  resultCache.clear()
 }
 rebuildSearchIndex()
 const matching=(query,options={})=>{
  const q=normalize(query),source=normalize(options.source||''),key=q+'\u0000'+source
  const cached=resultCache.get(key)
  if(cached)return cached
  const result=indexedProfiles.filter(item=>(!q||item.text.includes(q))&&(!source||item.source.includes(source))).map(item=>item.profile)
  resultCache.set(key,result)
  if(resultCache.size>64)resultCache.delete(resultCache.keys().next().value)
  return result
 }
 const page=(query,options={})=>{const offset=Math.max(0,Number(options.offset)||0),limit=Math.max(0,Math.min(500,Number(options.limit)||120)),matches=matching(query,options);return {items:matches.slice(offset,offset+limit),total:matches.length}}
 const search=(query,options={})=>page(query,options).items
 const counts={}
 const refreshCounts=()=>Object.assign(counts,{sourceDefinitions:rows.length,importedDefinitions:profiles.length,rejectedDefinitions:profiles.filter(p=>!validTerminals(p)).length,searchIndexedDefinitions:searchProfiles.length,searchablePhysicalDefinitions:searchProfiles.filter(validTerminals).length,validPhysicalGraphics:searchProfiles.filter(validGraphics).length,validTerminalMappings:searchProfiles.filter(validTerminals).length,placementEligibleDefinitions:searchProfiles.filter(p=>validTerminals(p)&&validGraphics(p)).length,electricallyDocumentedDefinitions:0,uniqueComponentVariants:searchProfiles.length,uniquePhysicalArtwork:new Set(profiles.map(p=>p.asset).filter(Boolean)).size})
 refreshCounts()
 const register=raw=>{
  if(!raw||typeof raw!=='object')throw Error('Invalid discovered component')
  const p={...raw,id:String(raw.id||''),name:String(raw.name||''),variant:String(raw.variant||raw.name||''),aliases:Array.isArray(raw.aliases)?raw.aliases:[],pads:Array.isArray(raw.pads)?raw.pads:[]}
  if(!/^[-\w:.]{2,180}$/.test(p.id)||p.name.length<2||p.variant.length<2||!validTerminals(p))throw Error('Discovered component needs exact identity and terminals')
  if(!p.source||!p.license||!p.asset||(!/^https:\/\//i.test(p.source)&&!/^\/assets\//.test(p.asset)))throw Error('Discovered component needs source, license and artwork')
  const existing=searchProfiles.find(x=>x.variant===p.variant)
  if(existing)return {profile:existing,added:false}
  profiles.push(p);rows.push(p);searchProfiles.push(p);rebuildSearchIndex();refreshCounts()
  return {profile:p,added:true}
 }
 window.CircuitMindCoreLibrary=rows
 window.CircuitMindPhysicalLibrary={rows,profiles,search,page,count:(query,options={})=>page(query,options).total,get:id=>profiles.find(p=>p.id===id)||null,toPart:profile,register,validate:{terminals:validTerminals,graphics:validGraphics},sources:[...new Map(profiles.map(p=>[p.sourceName,{name:p.sourceName,url:p.source,license:p.license}])).values()],stats:counts}
 window.CircuitMindLibraryStats=counts
})()

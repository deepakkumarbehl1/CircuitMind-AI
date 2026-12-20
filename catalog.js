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
 const metric=value=>{
  if(typeof value==='number')return Number.isFinite(value)&&value>0?value:null
  const text=String(value??'').trim()
  if(!/^(?:[0-9]+(?:\.[0-9]+)?)(?:\s*(?:mm|in))?$/i.test(text))return null
  const match=text.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:mm|in)?/i)
  if(!match)return null
  const n=Number(match[1]),unit=String(value).toLowerCase()
  return Number.isFinite(n)&&n>0?(unit.includes('in')?n*25.4:n):null
 }
 const classify=(text,category)=>{
  const value=String(text||'').toLowerCase()
  if(/schematic|symbol|logic symbol/.test(value))return 'schematic-symbol'
  if(/supplier|catalog|product listing|reference only/.test(value))return 'supplier-reference'
  if(/devkit|development board|breakout|module|shield|feather|converter|sensor|motor driver|display|battery|breadboard|adapter|kit/.test(value))return category==='board'?'controller':'complete-module'
  if(/esp32|rp2040|arduino|microcontroller|processor|cpu/.test(value))return 'controller'
  if(/\b(?:soic|ssop|tssop|qfn|dfn|qfp|lqfp|tqfp|dip|sot|to-?\d+|bga|ic|integrated circuit)\b/.test(value))return 'bare-ic'
  return 'discrete-component'
 }
 function profile(row){
  const [key,name,,file,author,moduleId,hash,sourceW,sourceH,pads=[],internal=[],legacyWidthMM,legacyHeightMM,rawProps=[],revision,recordLicense]=row
  const props=Array.isArray(rawProps)?rawProps:[]
  // Archive imports store documented dimensions as the first two properties,
  // while the older core compiler stores them in tuple slots 11/12. Accept
  // both layouts without changing source coordinates or pin identities.
  const propertyDimensions=props.length===2?props.map(metric):[]
  const widthMM=metric(legacyWidthMM)||propertyDimensions[0]||null
  const heightMM=metric(legacyHeightMM)||propertyDimensions[1]||null
  const evidenceProps=widthMM&&heightMM&&propertyDimensions[0]&&propertyDimensions[1]&&props.every(v=>metric(v)!==null)?[]:props
  const source=sourceFor(author,file,file,recordLicense), variant=moduleId||name||key
  const safePads=(Array.isArray(pads)?pads:[]).map((pad,i)=>{
   const [id,label,x,y,kind,detail]=Array.isArray(pad)?pad:[]
   const labelText=String(label||id||i+1)
   return {id:String(id||'pad'+i),label:labelText,number:String(id||i+1),x:Number(x),y:Number(y),kind:kind||(/gnd|0v|vss|agnd/i.test(labelText)?'ground':/vcc|vin|\+v|5v|3v3|vdd/i.test(labelText)?'power':'gpio'),locked:/n\/c|reserved/i.test(labelText),detail:detail||'Physical terminal mapped from source definition'}
  })
  // Opaque Fritzing module IDs are identity keys, not product categories;
  // classify from human-readable metadata so a 5BandResistorModuleID is not
  // mislabeled as a complete module.
  const text=[name,author,...evidenceProps].join(' ')
  const categoryText=[name,author,...evidenceProps].join(' ')
  const category=String(evidenceProps.find?.(v=>/resistor|capac|diode|sensor|motor|battery|connector|display|led|module|board|ic|driver|regulator|converter/i.test(String(v)))||categoryText.match(/regulator|converter|sensor|motor|battery|connector|display|resistor|capacitor|diode|transistor|mosfet|led|board|module|driver|ic/i)?.[0]||'electronic component')
  const profileKind=classify(text,category)
  const rawWidth=Number(sourceW)||180,rawHeight=Number(sourceH)||120
  // Metric-backed artwork gets one consistent physical scale. If the source
  // omitted dimensions, preserve its own coordinate system explicitly.
  let w=rawWidth,h=rawHeight,geometryScaleX=1,geometryScaleY=1,dimensionSource='source-units'
  if(widthMM&&heightMM){
   let scale=4
   const largest=Math.max(widthMM,heightMM)*scale,smallest=Math.min(widthMM,heightMM)*scale
   if(largest>420)scale=420/Math.max(widthMM,heightMM)
   if(smallest*scale<40)scale=40/Math.min(widthMM,heightMM)
   w=+(widthMM*scale).toFixed(3);h=+(heightMM*scale).toFixed(3)
   geometryScaleX=w/rawWidth;geometryScaleY=h/rawHeight;dimensionSource='documented-mm'
  }
  const scaledPads=safePads.map(pad=>({...pad,x:+(pad.x*geometryScaleX).toFixed(3),y:+(pad.y*geometryScaleY).toFixed(3)}))
  return {schema:1,id:'physical:'+key,type:'module',name:name||variant,manufacturer:author||null,variant,revision:revision||null,category,profileKind,aliases:[file,moduleId,name].filter(Boolean),asset:hash?'/assets/parts/'+hash+'.png':null,thumbnail:hash?'/assets/parts/'+hash+'.png':null,art:'physical',w,h,sourceW:rawWidth,sourceH:rawHeight,pads:scaledPads,internal,widthMM,heightMM,dimensionSource,props:evidenceProps,source:source.url,sourceName:source.name,license:source.license,assetStatus:hash?'source-backed-physical-artwork':'missing-artwork'}
 }
 const profiles=rows.map(profile)
 // A physical asset hash is only safe when every source definition using it
 // identifies the same component. Several imported archives reused one SVG
 // for unrelated records; displaying it would mislead users. Quarantine those
 // collisions universally and let HardwareArt render its labelled fallback.
 const artworkNames=new Map()
 for(const p of profiles){if(!p.asset)continue;const hash=p.asset.split('/').pop().replace(/\.png$/,'');if(!artworkNames.has(hash))artworkNames.set(hash,new Set());artworkNames.get(hash).add(normalize(p.name))}
 const ambiguousArtwork=new Set([...artworkNames].filter(([,names])=>names.size>1).map(([hash])=>hash))
 for(let i=0;i<profiles.length;i++){
  const p=profiles[i],hash=p.asset?.split('/').pop().replace(/\.png$/,'')
  if(hash&&ambiguousArtwork.has(hash))profiles[i]={...p,asset:null,thumbnail:null,assetStatus:'ambiguous-source-artwork',artworkIssue:'The source hash is shared by unrelated component identities; artwork is quarantined.'}
 }
 // Keep every source row for provenance and audit, but expose one deterministic
 // variant in Studio search so repeated community copies do not clutter results.
 // If the same exact identity/name has genuinely different terminal counts, do
 // not silently discard one revision: expose both with a stable disambiguator.
 const countConflicts=new Map(),conflictSeen=new Map()
 for(const p of profiles){const k=p.variant+'|'+normalize(p.name),set=countConflicts.get(k)||new Set();set.add(p.pads.length);countConflicts.set(k,set)}
 for(let i=0;i<profiles.length;i++){const p=profiles[i],k=p.variant+'|'+normalize(p.name),set=countConflicts.get(k);if(set?.size>1){const ordinal=(conflictSeen.get(k)||0)+1;conflictSeen.set(k,ordinal);profiles[i]={...p,variant:p.variant+' · '+p.sourceName+' · '+p.pads.length+' terminals',aliases:[...p.aliases,p.variant],identityConflict:'same identity has conflicting terminal counts',conflictOrdinal:ordinal}}}
 let searchProfiles=[...new Map(profiles.map(p=>[p.variant,p])).values()]
 const validTerminals=p=>Array.isArray(p.pads)&&p.pads.length>0&&p.pads.every(a=>a.id&&Number.isFinite(a.x)&&Number.isFinite(a.y))
 const validGraphics=p=>Boolean(p.asset&&(/^[a-f0-9]{64}\.(?:png|svg)$/.test(p.asset.split('/').pop())||/^\/assets\/components\/[a-z0-9_.-]+\.(?:svg|png)$/i.test(p.asset)))
 // Normalize and sort the searchable records once. Repeating this work for
 // every keystroke made library filtering scale poorly as the registry grew.
 let indexedProfiles=[]
 const resultCache=new Map()
 const indexedText=p=>normalize([p.name,p.variant,p.manufacturer,p.category,p.profileKind,p.sourceName,...p.aliases,p.props].join(' '))
 const rebuildSearchIndex=()=>{
  indexedProfiles=searchProfiles.map(profile=>({profile,text:indexedText(profile),source:normalize([profile.sourceName,profile.manufacturer].join(' ')),name:normalize(profile.name),variant:normalize(profile.variant),aliases:profile.aliases.map(normalize)})).sort((a,b)=>a.profile.name.localeCompare(b.profile.name))
  resultCache.clear()
 }
 rebuildSearchIndex()
 const matching=(query,options={})=>{
  const q=normalize(query),source=normalize(options.source||''),key=q+'\u0000'+source
  const cached=resultCache.get(key)
  if(cached)return cached
  const result=indexedProfiles.filter(item=>(!q||item.text.includes(q))&&(!source||item.source.includes(source))).map(item=>{
   let score=0
   if(q){if(item.name===q||item.variant===q)score+=1000;else if(item.name.startsWith(q)||item.variant.startsWith(q))score+=700;else if(item.aliases.some(alias=>alias===q))score+=600;else if(item.aliases.some(alias=>alias.startsWith(q)))score+=350;else if(item.name.includes(q)||item.variant.includes(q))score+=220;if(item.profile.profileKind==='complete-module')score+=35;if(item.profile.profileKind==='bare-ic')score+=20}
   return {profile:item.profile,score}
  }).sort((a,b)=>b.score-a.score||a.profile.name.localeCompare(b.profile.name)).map(item=>item.profile)
  resultCache.set(key,result)
  if(resultCache.size>64)resultCache.delete(resultCache.keys().next().value)
  return result
 }
 const page=(query,options={})=>{const offset=Math.max(0,Number(options.offset)||0),limit=Math.max(0,Math.min(500,Number(options.limit)||120)),matches=matching(query,options);return {items:matches.slice(offset,offset+limit),total:matches.length}}
 const search=(query,options={})=>page(query,options).items
 const counts={}
 const refreshCounts=()=>Object.assign(counts,{sourceDefinitions:rows.length,importedDefinitions:profiles.length,rejectedDefinitions:profiles.filter(p=>!validTerminals(p)).length,searchIndexedDefinitions:searchProfiles.length,searchablePhysicalDefinitions:searchProfiles.filter(validTerminals).length,validPhysicalGraphics:searchProfiles.filter(validGraphics).length,validTerminalMappings:searchProfiles.filter(validTerminals).length,placementEligibleDefinitions:searchProfiles.filter(validTerminals).length,electricallyDocumentedDefinitions:0,uniqueComponentVariants:searchProfiles.length,uniquePhysicalArtwork:new Set(profiles.map(p=>p.asset).filter(Boolean)).size,ambiguousArtworkDefinitions:searchProfiles.filter(p=>p.assetStatus==='ambiguous-source-artwork').length})
 refreshCounts()
 const normalizeRegistration=raw=>{
  if(!raw||typeof raw!=='object')throw Error('Invalid discovered component')
  const p={...raw,id:String(raw.id||''),name:String(raw.name||''),variant:String(raw.variant||raw.name||''),aliases:Array.isArray(raw.aliases)?raw.aliases:[],pads:Array.isArray(raw.pads)?raw.pads:[]}
  if(!/^[-\w:.]{2,180}$/.test(p.id)||p.name.length<2||p.variant.length<2||!validTerminals(p))throw Error('Discovered component needs exact identity and terminals')
  if(!p.source||!p.license||!p.asset||(!/^https:\/\//i.test(p.source)&&!/^\/assets\//.test(p.asset)))throw Error('Discovered component needs source, license and artwork')
  return p
 }
 // Discovery/import pipelines may deliver batches. Validate the complete batch
 // before changing the registry, then rebuild the indexed search text once.
 // This preserves the single-record API while keeping resumable bulk imports
 // bounded and deterministic at library scale.
 const registerMany=raws=>{
  if(!Array.isArray(raws))throw Error('Discovered component batch must be an array')
  const normalized=raws.map(normalizeRegistration),existingByVariant=new Map(searchProfiles.map(p=>[p.variant,p])),accepted=[],results=[]
  for(const p of normalized){
   const existing=existingByVariant.get(p.variant)
   if(existing){results.push({profile:existing,added:false,duplicate:true});continue}
   existingByVariant.set(p.variant,p);accepted.push(p);results.push({profile:p,added:true,duplicate:false})
  }
  if(accepted.length){profiles.push(...accepted);rows.push(...accepted);searchProfiles.push(...accepted);rebuildSearchIndex();refreshCounts()}
  return results
 }
 const register=raw=>registerMany([raw])[0]
 window.CircuitMindCoreLibrary=rows
 window.CircuitMindPhysicalLibrary={rows,profiles,search,page,count:(query,options={})=>page(query,options).total,get:id=>profiles.find(p=>p.id===id)||null,toPart:profile,register,registerMany,validate:{terminals:validTerminals,graphics:validGraphics},sources:[...new Map(profiles.map(p=>[p.sourceName,{name:p.sourceName,url:p.source,license:p.license}])).values()],stats:counts}
 window.CircuitMindLibraryStats=counts
})()

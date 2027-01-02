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
 const classify=(text,category,name)=>{
  const value=String(text||'').toLowerCase()
  const identity=String(name||'').trim()
  // A chip family name is not evidence of a development board. Check the
  // product identity before broader descriptions that mention its host board.
  const boardWords=/dev.?kit|development board|breakout|feather|shield|module|board|raspberry pi|arduino|pico|wemos|lolin/i
  if(/^raspberry pi\s*(?:\(\s*model\b|model\b|zero\b|pico\b|[1-9]\b)/i.test(identity))return 'controller'
  if(/\b(?:led|dotstar|neopixel|addressable)\s+(?:led\s+)?strip\b/i.test(identity))return 'complete-module'
  if(!boardWords.test(identity)&&/^(?:atmega|attiny|stm32|esp32|rp2040|pic\d|picaxe|nrf\d)[a-z0-9-]*$/i.test(identity))return 'bare-ic'
  if(/breadboard|protoboard|power supply/i.test(identity)&&!/dev.?kit|development|microcontroller/i.test(identity))return 'complete-module'
  if(/\b(?:adc|sensor|driver|regulator|converter|timer|amplifier)\b/i.test(identity)&&!boardWords.test(identity)&&/^[a-z0-9-]+\s/i.test(identity))return 'physical-component'
  if(/\b(?:oled|lcd|led matrix)\b/i.test(value)&&/i2c|spi|serial interface|featherwing|display|matrix/i.test(value))return 'complete-module'
  if(/schematic|symbol|logic symbol/.test(value))return 'schematic-symbol'
  if(/supplier|catalog|product listing|reference only/.test(value))return 'supplier-reference'
  if(/devkit|development board|breakout|module|shield|feather|converter|sensor|motor driver|display|battery|breadboard|adapter|kit/.test(value))return category==='board'?'controller':'complete-module'
  if(/esp32|rp2040|arduino|microcontroller|processor|cpu/.test(value))return 'controller'
  if(/\b(?:soic|ssop|tssop|qfn|dfn|qfp|lqfp|tqfp|dip|sot|to-?\d+|bga|ic|integrated circuit)\b/.test(value))return 'bare-ic'
  return 'discrete-component'
 }
 const sourceRepairs=new Map((window.CircuitMindSourcePinRepairs||[]).map(r=>[r.id+'|'+r.variant+'|'+r.previousArtwork,r]))
 const sourceBuses=new Map((window.CircuitMindSourceInternalBuses||[]).map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))
 const sourceLabels=new Map((window.CircuitMindSourceLabelRepairs||[]).map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))
 const sharedIllustrations=new Map((window.CircuitMindSharedSourceIllustrations||[]).map(r=>[r.id+'|'+r.variant,r]))
 function profile(row){
  const labelEvidence=sourceLabels.get(row[0]+'|'+row[5]+'|'+row[6])
  if(labelEvidence&&row[16]?.sourceReview===labelEvidence.review){row=row.slice();row[16]={...row[16],sourceReview:null}}
  const repair=sourceRepairs.get(row[0]+'|'+row[5]+'|'+row[6])
  if(repair){row=row.slice();row[6]=repair.artwork;row[7]=repair.w;row[8]=repair.h;row[9]=repair.pads;row[10]=repair.internal;row[11]=repair.widthMM||row[11];row[12]=repair.heightMM||row[12]}
  const busEvidence=sourceBuses.get(row[0]+'|'+row[5]+'|'+row[6])
  if(busEvidence&&(!Array.isArray(row[10])||!row[10].length)){row=row.slice();row[10]=busEvidence.buses}
  const [key,name,,file,author,moduleId,hash,sourceW,sourceH,pads=[],internal=[],legacyWidthMM,legacyHeightMM,rawProps=[],revision,recordLicense,metadata={}]=row
  const props=Array.isArray(rawProps)?rawProps:[]
  // Archive imports store documented dimensions as the first two properties,
  // while the older core compiler stores them in tuple slots 11/12. Accept
  // both layouts without changing source coordinates or pin identities.
  const propertyDimensions=props.length===2?props.map(metric):[]
  const widthMM=metric(legacyWidthMM)||propertyDimensions[0]||null
  const heightMM=metric(legacyHeightMM)||propertyDimensions[1]||null
  const evidenceProps=widthMM&&heightMM&&propertyDimensions[0]&&propertyDimensions[1]&&props.every(v=>metric(v)!==null)?[]:props
  const source=sourceFor(author,file,file,recordLicense)
  const template=metadata?.profileKind==='footprint-template'||(String(moduleId).endsWith('.kicad_mod')&&/kicad/i.test(String(author)))
  const variant=template&&metadata?.footprint?String(metadata.footprint).replace(/^.*\/([^/]+)\.pretty\/([^/]+)\.kicad_mod$/,'$1:$2'):moduleId||name||key
  const referenceProfiles=window.CircuitMindElectricalProfiles||{}
  const electricalProfileKey=metadata?.sourceReview?null:([key,variant].find(id=>Object.hasOwn(referenceProfiles,id))||null)
  const safePads=(Array.isArray(pads)?pads:[]).map((pad,i)=>{
   const [id,label,x,y,kind,detail]=Array.isArray(pad)?pad:[]
   const labelText=String(label||id||i+1)
   const electrical=metadata?.pinFunctions?.[id]||{}
   const mappedKind=metadata?.kind==='generated-package'&&electrical.electrical?(
    electrical.electrical==='no_connect'?'nc':/^(?:GND|VSS|AGND|DGND|VEE)$/i.test(labelText)?'ground':
    /^power_(?:in|out)$/.test(electrical.electrical)?'power':electrical.electrical==='passive'?'passive':
    electrical.electrical==='input'?'input':electrical.electrical==='output'?'output':'signal'):null
   return {id:String(id||'pad'+i),label:labelText,number:String(electrical.number??(template?labelText:id)??i+1),electricalType:metadata?.sourceReview?null:electrical.electrical||null,x:Number(x),y:Number(y),kind:template||metadata?.sourceReview?'unknown':kind||mappedKind||(/^(?:GND|AGND|DGND|0V|VSS)$/i.test(labelText)?'ground':/^(?:VCC|VIN|VDD|\+V|5V|3V3)$/i.test(labelText)?'power':/^(?:GPIO|IO)\d+$/i.test(labelText)?'gpio':'unknown'),locked:electrical.electrical==='no_connect'||/n\/c|reserved/i.test(labelText),detail:detail||'Physical terminal mapped from source definition'}
  })
  // Opaque Fritzing module IDs are identity keys, not product categories;
  // classify from human-readable metadata so a 5BandResistorModuleID is not
  // mislabeled as a complete module.
  const text=[name,author,...evidenceProps].join(' ')
  const categoryText=[name,author,...evidenceProps].join(' ')
  const category=metadata?.category||String(evidenceProps.find?.(v=>/resistor|capac|diode|sensor|motor|battery|connector|display|led|module|board|ic|driver|regulator|converter/i.test(String(v)))||categoryText.match(/regulator|converter|sensor|motor|battery|connector|display|resistor|capacitor|diode|transistor|mosfet|led|board|module|driver|ic/i)?.[0]||'electronic component')
  // An exact manufacturer PCB match establishes a complete board identity.
  // Some imported rows carry a generic discrete/physical classification.
  const verifiedBoardIdentity=!metadata?.sourceReview&&window.CircuitMindBoardPinEvidence?.find(e=>
   e.variant===variant&&e.libraryRow===key&&e.name===name&&/^https:\/\//.test(e.source||''))
  const moduleClassification=metadata?.sourceReview?null:verifiedBoardIdentity?.source||window.CircuitMindModuleClassifications?.[variant]||null
  // A board-library footprint is still only a package projection. Some
  // KiCad board symbols use U as their reference, like ICs.
  const boardPackage=metadata?.kind==='generated-package'&&/(?:^|[-_])board:/i.test(String(metadata.footprint||''))
  const profileKind=template?'footprint-template':verifiedBoardIdentity?'complete-module':metadata?.profileKind||(moduleClassification?'complete-module':null)||(boardPackage?'module-package':null)|| (metadata?.kind==='generated-package'&&metadata?.reference==='U'?'bare-ic':metadata?.kind==='generated-package'&&/^[RCLDQ]$/.test(metadata?.reference||'')?'discrete-component':classify(text,category,name))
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
  // Keep small passives selectable and legible beside large boards. Only
  // display geometry is enlarged; documented dimensions remain in millimetres.
  const displayScale=Math.max(1,96/Math.max(w,h))
  if(displayScale>1){w=+(w*displayScale).toFixed(3);h=+(h*displayScale).toFixed(3);geometryScaleX*=displayScale;geometryScaleY*=displayScale}
  const boardEvidence=window.CircuitMindBoardPinEvidence?.find(e=>e.variant===variant&&e.libraryRow===key)
  let scaledPads=safePads.map(pad=>{
   const evidence=boardEvidence?.pins.find(p=>p.id===pad.id&&p.label===pad.label)
   return {...pad,x:+(pad.x*geometryScaleX).toFixed(3),y:+(pad.y*geometryScaleY).toFixed(3),
    ...(evidence?{positionEvidence:evidence}:{})}
  })
  const drawingGeometry=window.CircuitMindDrawingProjection?.find(variant,name,hash)
  if(drawingGeometry)scaledPads=window.CircuitMindDrawingProjection.project(drawingGeometry,scaledPads,w,h)||scaledPads
  return {schema:1,id:'physical:'+key,sourcePinSignature:hash?window.CircuitMindPinSignature?.(pads,metadata?.kind==='generated-package'?metadata.pinFunctions:null):null,electricalProfileKey,documentedElectricalProfile:electricalProfileKey?referenceProfiles[electricalProfileKey]:null,type:'module',name:name||variant,manufacturer:metadata?.manufacturer||(['generated-package','illustrative-visual'].includes(metadata?.kind)?null:author||null),variant,legacyVariant:template?moduleId:null,internalBusEvidence:busEvidence?{source:busEvidence.source,sha256:busEvidence.sourceSha256,status:"source-declared"}:null,boardPinEvidence:boardEvidence?{source:boardEvidence.source,revision:boardEvidence.revision,license:boardEvidence.license,attribution:boardEvidence.attribution}:null,sourceReview:metadata?.sourceReview||null,moduleClassificationSource:moduleClassification,preferredModuleArtwork:!!window.CircuitMindPreferredModuleArtwork?.[variant],revision:revision||null,category,profileKind,aliases:[file,moduleId,name].filter(Boolean),asset:hash&&!metadata?.sourceReview?'/assets/parts/'+hash+'.svg':null,thumbnail:hash&&!metadata?.sourceReview?'/assets/parts/'+hash+'.svg':null,art:'physical',w,h,sourceW:rawWidth,sourceH:rawHeight,pads:scaledPads,internal,widthMM,heightMM,dimensionSource,displayScale,props:evidenceProps,source:source.url,sourceName:source.name,license:source.license,footprint:metadata?.footprint||null,datasheet:metadata?.datasheet||null,assetStatus:metadata?.sourceReview?'source-review-required':(metadata?.kind==='generated-package'||(String(moduleId).endsWith('.kicad_mod')&&/kicad/i.test(String(author))))?'generated-package':metadata?.kind==='illustrative-visual'?'source-backed-illustration':hash?'source-backed-physical-artwork':'missing-artwork'}
 }
 const profiles=rows.map(profile)
 // A physical asset hash is only safe when every source definition using it
 // identifies the same component. Several imported archives reused one SVG
 // for unrelated records; displaying it would mislead users. Quarantine those
 // collisions universally and let HardwareArt render its labelled fallback.
 const artworkNames=new Map()
 for(const p of profiles){if(!p.asset||p.assetStatus==='generated-package')continue;const hash=p.asset.split('/').pop().replace(/\.(?:png|svg)$/,'');if(!artworkNames.has(hash))artworkNames.set(hash,new Set());artworkNames.get(hash).add(normalize(p.name))}
 const packageArtwork=window.CircuitMindPackageArt?.packageArtwork(profiles,window.CircuitMindPackageArtManifest||{})||new Map()
 const ambiguousArtwork=new Set([...artworkNames].filter(([,names])=>names.size>1).map(([hash])=>hash))
 for(let i=0;i<profiles.length;i++){
  const p=profiles[i],hash=p.asset?.split('/').pop().replace(/\.(?:png|svg)$/,'')
  const sharedModule=window.CircuitMindSharedModuleArt?.[hash]?.includes(p.name)&&['complete-module','controller'].includes(p.profileKind)&&!p.sourceReview
  const packageEvidence=packageArtwork.get(p)
  const shared=sharedIllustrations.get(p.id+'|'+p.variant)
  if(sharedModule&&hash&&ambiguousArtwork.has(hash)){
   profiles[i]={...p,assetStatus:'source-shared-module-artwork',artworkIssue:'The source drawing is shared by named variants; verify the exact board revision.'}
  }else if(shared&&hash===shared.artwork&&p.sourcePinSignature===shared.signature&&ambiguousArtwork.has(hash)){
   profiles[i]={...p,assetStatus:'source-shared-illustration',artworkIssue:'Shared Fritzing drawing. Verify the physical board, labels and revision before wiring.'}
  }else if(packageEvidence&&hash&&ambiguousArtwork.has(hash)){
   profiles[i]={...p,assetStatus:'source-package-adapter',packageArtwork:packageEvidence,artworkIssue:'Shared source adapter drawing; component pin functions and exact package require verification.'}
   }else if(hash&&p.assetStatus!=='generated-package'&&ambiguousArtwork.has(hash))profiles[i]={...p,asset:null,thumbnail:null,assetStatus:'ambiguous-source-artwork',artworkIssue:'The source hash is shared by unrelated component identities; artwork is quarantined.',...(p.internalBusEvidence?{internal:[],internalBusEvidence:null}:{})}
 }
 // Attach evidence after artwork quarantine so ambiguous visuals cannot acquire ratings.
 // Keep one electrical profile per exact variant. Duplicate source rows are still
 // searchable, but may not inflate coverage or make an unsupported row appear
 // electrically documented.
 const sourceBackedVariants=new Set()
 for(const p of profiles){
  const deviceEvidence=window.CircuitMindDeviceEvidence?.evidenceFor(p),moduleEvidence=window.CircuitMindModuleEvidence?.evidenceFor(p)
  const directEvidence=deviceEvidence?.verification?.reviewed?deviceEvidence:(moduleEvidence||deviceEvidence)
  // Direct manufacturer evidence is allowed on every exact record that
  // matches it. Only the conservative datasheet-reference fallback is
  // deduplicated, because duplicate source rows must not inflate coverage.
  const evidence=directEvidence||(sourceBackedVariants.has(p.variant)?null:window.CircuitMindSourceBackedProfileEvidence?.for(p)||null)
  if(!evidence)continue
  if(!directEvidence&&sourceBackedVariants.has(p.variant))continue
  sourceBackedVariants.add(p.variant)
  p.libraryElectricalEvidence=evidence;p.electricalProfileKey=p.variant;p.documentedElectricalProfile=evidence
  for(const tie of evidence.internalConnections||[]){
   if(!/^https:\/\//.test(tie.source||'')||!Array.isArray(tie.pinIds)||tie.pinIds.length<2||
    new Set(tie.pinIds).size!==tie.pinIds.length||tie.pinIds.some(id=>!p.pads.some(q=>q.id===id)))continue
   p.internal=[...(p.internal||[]),tie.pinIds.slice()]
   p.internalBusEvidence={source:tie.source,status:'manufacturer-pinout'}
   sourceBuses.set(p.id.slice('physical:'.length)+'|'+p.variant+'|'+p.asset.match(/\/([a-f0-9]{64})\.svg$/)?.[1],p.internalBusEvidence)
  }
  if(['bare-ic','discrete-component'].includes(evidence.componentKind))p.profileKind=evidence.componentKind
  // Manufacturer names may replace generic source labels only after the exact
  // package geometry and original pin numbers have been checked.
  if(evidence.documentedLabels||evidence.documentedKinds)p.pads=p.pads.map(pin=>({...pin,label:evidence.documentedLabels?.[pin.id]||pin.label,
   kind:evidence.documentedKinds?.[pin.id]||pin.kind,
   locked:pin.locked||evidence.documentedKinds?.[pin.id]==='nc'}))
  const powerPath=window.CircuitMindBoardPowerPaths?.find(b=>b.name===p.name&&b.variant===p.variant&&
   b.source===p.boardPinEvidence?.source&&b.revision===p.boardPinEvidence?.revision)
  if(powerPath&&powerPath.isolated.every(group=>group.every(id=>p.pads.some(pin=>pin.id===id)))){
   evidence.boardPowerPath=powerPath
   evidence.fields.boardPowerPath={value:powerPath.paths.map(path=>path.pads.join(' ↔ ')+' ['+path.net+']'),
    source:powerPath.source,ratingType:'board-netlist',condition:'Pinned manufacturer PCB nets. '+
     (powerPath.regulator?powerPath.regulator+' regulator. ':powerPath.series.length?
      'Series components separate the external and IC rails. ':'Header and IC connections are traced directly. ')+
     'Board current and thermal capacity remain unverified.'}
   evidence.sources.push(powerPath.source)
    for(const limit of powerPath.fixedInterfaceLimits||[]){
     evidence.fields['fixedInterface'+limit.signalId]={value:'Direct interface '+limit.signalId+' → '+limit.dieSignal,
      source:limit.source,ratingType:'absolute-maximum',
      condition:limit.minimumV+' V to '+limit.maximumV+' V relative to device ground. '+(limit.railBasis?
       'External ground is separated by a ferrite.':'Check direction and current as well as voltage.')}
     evidence.sources.push(limit.source)
    }
    for(const limit of powerPath.directInterfaceLimits||[]){
    evidence.fields['directInterface'+limit.signalId]={value:'Direct interface '+limit.signalId+' → '+limit.dieSignal,
       source:limit.source,ratingType:'absolute-maximum',condition:limit.railBasis?
        'Internal supply −0.3 V to supply +0.3 V. Header rails pass through ferrites; check internal voltage.':
        'Internal I/O supply −0.3 V to supply +0.3 V. Check actual supply and power sequencing.'}
    evidence.sources.push(limit.source)
      if(limit.operatingSource)evidence.sources.push(limit.operatingSource)
   }
   if(powerPath.signalChannels?.length){
    evidence.fields.boardSignalPaths={value:powerPath.signalChannels.map(c=>c.role+': '+c.transistor+' · '+
     c.highNet+' ↔ '+c.lowNet+' · pull-ups '+[...c.highPullups,...c.lowPullups].map(r=>r.name).join(', ')),
     source:powerPath.source,ratingType:'board-netlist',condition:'PCB connectivity only. Signal direction, speed, loading and voltage compatibility still require review.'}
   }
   if(powerPath.regulatorLimits){
    const r=powerPath.regulatorLimits
    for(const load of r.internalSupplyRequirements||[]){
     evidence.fields['internalSupply'+load.part]={value:load.part+' · '+load.minimumV+'–'+load.maximumV+' V',
      source:load.source,ratingType:'recommended-operating',condition:load.condition}
    }
    const boardRange=evidence.fields.operatingVoltage?.normalized
    if(boardRange&&Number.isFinite(boardRange.minimum)&&Number.isFinite(boardRange.maximum)&&
      !evidence.supplyRails.some(rail=>rail.pinIds.includes(r.inputId)&&rail.groundIds.includes(r.groundId)))
     evidence.supplyRails.push({pinIds:[r.inputId],groundIds:[r.groundId],minimum:boardRange.minimum,maximum:boardRange.maximum,source:evidence.fields.operatingVoltage.source})
    evidence.fields.regulatorLimits={value:'MIC5225: 2.3–16 V input, 150 mA IC output rating, 125 °C maximum junction',
     source:r.source,ratingType:'device-guidance',condition:'IC ratings only. Board input limits and thermal margins may be lower.'}
    if(r.externalOutputGuidance)evidence.fields.boardExternalOutput={value:'Up to '+(r.externalOutputGuidance.maximumA*1000)+' mA from the board output',
     source:r.externalOutputGuidance.source,ratingType:'board-guidance',condition:r.externalOutputGuidance.condition}
    evidence.fields.regulatorThermal={value:'235 °C/W reference θJA',source:r.thermalSource,ratingType:'thermal-metric',
     condition:'Reference footprint only. Actual board thermal resistance depends on layout and environment.'}
    evidence.fields.regulatorOutputCapacitors={value:r.outputCapacitors.map(c=>c.name+' · '+c.value).join(', ')||'None identified',
     source:powerPath.source,ratingType:'board-netlist',condition:'Capacitors traced across regulator output and ground. Effective capacitance, ESR and voltage rating require separate evidence.'}
    evidence.sources.push(r.source,r.thermalSource)
   }
  }
  const pullups=window.CircuitMindBoardPullups?.find(b=>b.variant===p.variant&&b.name===p.name&&
   b.source===p.boardPinEvidence?.source&&b.revision===p.boardPinEvidence?.revision)
  if(pullups&&pullups.pullups.every(r=>p.pads.some(pin=>pin.id===r.signalPin)&&p.pads.some(pin=>pin.id===r.railPin))){
   evidence.onboardPullups={source:pullups.source,revision:pullups.revision,connections:pullups.pullups}
   evidence.fields.onboardPullups={value:pullups.pullups.map(r=>r.role+': '+r.resistor+' '+r.resistanceOhm+' Ω to '+r.railLabel).join(' · '),
    source:pullups.source,ratingType:'board-netlist',condition:'Physical PCB resistor values and nets. Check rail voltage and bus mode before use.'}
   evidence.sources.push(pullups.source)
  }
  // Only source-bound controller aliases become allocatable GPIOs. Preserve
  // physical IDs and coordinates, including unmapped and repeated terminals.
  const aliases=evidence.fields.controllerGpios?.value
  if(aliases&&evidence.controllerTarget){
   p.type='board';p.profileKind='controller';p.target=evidence.controllerTarget
   p.pads=p.pads.map(pad=>{
    const label=String(pad.label).toUpperCase(),gpio=aliases[label],detail=evidence.fields.pinFunctions.value[pad.id]
    return {...pad,detail,kind:Number.isInteger(gpio)?'gpio':label==='GND'?'ground':label==='RESET'?'reset':label==='EN'?'enable':'unknown',
     ...(Number.isInteger(gpio)?{gpio}:{})}
   })
   const layout=window.CircuitMindBoardPinEvidence?.find(b=>b.variant===p.variant&&b.libraryRow===p.id.replace(/^physical:/,''))
   if(layout&&layout.pins.length===p.pads.length){
    const nets=new Map()
    for(const pin of layout.pins){
     if(!pin.net||!['board-position-matched','port-net-matched-location-unverified'].includes(pin.status)||!p.pads.some(pad=>pad.id===pin.id&&pad.label===pin.label))continue
     if(!nets.has(pin.net))nets.set(pin.net,[])
     nets.get(pin.net).push(pin.id)
    }
    p.internal=[...(p.internal||[]),...[...nets.values()].filter(ids=>ids.length>1)]
    p.internalBusEvidence={source:layout.source,sha256:layout.sha256,status:'board-net-matched'}
   }
  }
 }
 // Offer a separate source PCB view only for fully matched variants. Keep
 // assembled-module artwork on the canvas when it is available.
 const boardLayouts=new Map((window.CircuitMindBoardLayouts||[]).map(b=>[b.variant+'|'+b.libraryRow,b]))
 for(const p of profiles){
  const layout=boardLayouts.get(p.variant+'|'+p.id.replace(/^physical:/,''))
  if(!layout||(!layout.partial&&layout.pins.length!==p.pads.length))continue
  const pins=new Map(layout.pins.map(pin=>[pin.id,pin]))
  if(!layout.pins.every(pin=>p.pads.some(pad=>pad.id===pin.id&&pad.label===pin.label)))continue
  if(layout.partial){
   const omitted=new Set(layout.omittedPinIds||[])
   const proof=window.CircuitMindBoardPinEvidence?.find(b=>b.variant===p.variant&&b.libraryRow===layout.libraryRow&&b.source===layout.source&&b.revision===layout.revision)
   if(!proof||pins.size+omitted.size!==p.pads.length||!p.pads.every(pin=>pins.has(pin.id)!==omitted.has(pin.id))||
    !layout.pins.every(pin=>proof.pins.some(p=>p.id===pin.id&&p.label===pin.label&&p.status==='board-position-matched')))continue
  }else{
   const proof=window.CircuitMindBoardPinEvidence?.find(b=>b.variant===p.variant&&b.libraryRow===layout.libraryRow&&b.source===layout.source&&b.revision===layout.revision)
   if(!proof||!p.pads.every(pin=>pins.get(pin.id)?.label===pin.label&&pins.get(pin.id)?.positionBasis==='pcb-pad'&&
    proof.pins.some(q=>q.id===pin.id&&q.label===pin.label&&['board-position-matched','port-net-matched-location-unverified'].includes(q.status))))continue
  }
  p.boardLayoutEvidence={...layout,asset:'/'+layout.asset}
 }
 // Keep every source row for provenance and audit, but expose one deterministic
 // variant in Studio search so repeated community copies do not clutter results.
 // If the same exact identity/name has genuinely different terminal counts, do
 // not silently discard one revision: expose both with a stable disambiguator.
 const countConflicts=new Map(),conflictSeen=new Map()
 for(const p of profiles){const k=p.variant+'|'+normalize(p.name),set=countConflicts.get(k)||new Set();set.add(p.pads.length);countConflicts.set(k,set)}
 for(let i=0;i<profiles.length;i++){const p=profiles[i],k=p.variant+'|'+normalize(p.name),set=countConflicts.get(k);if(set?.size>1){const ordinal=(conflictSeen.get(k)||0)+1;conflictSeen.set(k,ordinal);profiles[i]={...p,variant:p.variant+' · '+p.sourceName+' · '+p.pads.length+' terminals',aliases:[...p.aliases,p.variant],identityConflict:'same identity has conflicting terminal counts',conflictOrdinal:ordinal,...(p.internalBusEvidence?{internal:[],internalBusEvidence:null}:{})}}}
 profiles.push(...(window.CircuitMindReferenceModules||[]))
 // Older importers truncated source keys. Different variants can share that
 // prefix, so give colliding variants stable IDs while retaining legacy lookup.
 const idGroups=new Map()
 for(const p of profiles){if(!idGroups.has(p.id))idGroups.set(p.id,new Set());idGroups.get(p.id).add(p.variant)}
 const variantHash=value=>{
  let a=2166136261,b=2246822507
  for(const ch of String(value)){a=Math.imul(a^ch.charCodeAt(0),16777619);b=Math.imul(b^ch.charCodeAt(0),3266489909)}
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
 }
 for(const p of profiles)if(idGroups.get(p.id)?.size>1){p.legacyId=p.id;p.id+=':v'+variantHash(p.variant)}
 const getProfile=(id,variant)=>{
  const exact=searchProfiles.find(p=>p.id===id)||profiles.find(p=>p.id===id)
  if(exact)return exact
  if(!variant)return null
  const base=String(id).replace(/:v[0-9a-f]{16}$/,''),matches=profiles.filter(p=>((p.legacyId||p.id)===base)&&[p.variant,p.legacyVariant].includes(variant))
  return matches.length===1?matches[0]:null
 }
 let searchProfiles=[...new Map(profiles.map(p=>[p.variant,p])).values()]
 const validTerminals=p=>Array.isArray(p.pads)&&p.pads.length>0&&p.pads.every(a=>a.id&&Number.isFinite(a.x)&&Number.isFinite(a.y))
 const validGraphics=p=>Boolean(p.asset&&(/^[a-f0-9]{64}\.(?:png|svg)$/.test(p.asset.split('/').pop())||/^\/assets\/components\/[a-z0-9_.-]+\.(?:svg|png)$/i.test(p.asset)))
 // Normalize and sort the searchable records once. Repeating this work for
 // every keystroke made library filtering scale poorly as the registry grew.
 let indexedProfiles=[]
 const resultCache=new Map()
 const indexedText=p=>normalize([p.name,p.variant,p.manufacturer,p.category,p.profileKind,p.sourceName,...p.aliases,p.props].join(' '))
 const rebuildSearchIndex=()=>{
  indexedProfiles=searchProfiles.map(profile=>({profile,text:indexedText(profile),source:normalize([profile.sourceName,profile.manufacturer,profile.source].join(' ')),name:normalize(profile.name),variant:normalize(profile.variant),aliases:profile.aliases.map(normalize)})).sort((a,b)=>a.profile.name.localeCompare(b.profile.name))
  resultCache.clear()
 }
 rebuildSearchIndex()
 const startsAtWord=(value,q)=>{
  const words=String(value||'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  return words.some((_,i)=>words.slice(i).join('').startsWith(q))
 }
 const matching=(query,options={})=>{
  const q=normalize(query),source=normalize(options.source||''),key=q+'\u0000'+source+'\u0000'+Boolean(options.includeTemplates)+'\u0000'+Boolean(options.templatesOnly)+'\u0000'+Boolean(options.modulesOnly)
  const cached=resultCache.get(key)
  if(cached)return cached
  const result=indexedProfiles.filter(item=>(options.includeTemplates||options.templatesOnly||item.profile.profileKind!=='footprint-template')&&(!options.modulesOnly||['complete-module','controller'].includes(item.profile.profileKind))&&(!options.templatesOnly||item.profile.profileKind==='footprint-template')&&(!q||item.text.includes(q))&&(!source||item.source.includes(source))).map(item=>{
   let score=0
   if(q){if(item.name===q||item.variant===q)score+=item.profile.profileKind==='bare-ic'?1000:5000;else if(item.name.startsWith(q)||item.variant.startsWith(q))score+=700;else if(item.aliases.some(alias=>alias===q))score+=600;else if(item.aliases.some(alias=>alias.startsWith(q)))score+=350;else if(item.name.includes(q)||item.variant.includes(q))score+=220;if(q&&item.profile.profileKind==='complete-module'&&(startsAtWord(item.profile.name,q)||startsAtWord(item.profile.variant,q)||item.profile.aliases.some(alias=>startsAtWord(alias,q))))score+=/\d/.test(q)?5000:1100;if(item.profile.profileKind==='bare-ic')score+=20
    if(q&&item.profile.preferredModuleArtwork)score+=6500
    if(item.profile.assetStatus==='source-backed-physical-artwork'||item.profile.assetStatus==='source-backed-illustration')score+=200
    if(item.profile.assetStatus==='ambiguous-source-artwork'||item.profile.sourceReview)score-=500}
   return {profile:item.profile,score}
  }).sort((a,b)=>b.score-a.score||a.profile.name.localeCompare(b.profile.name)).map(item=>item.profile)
  resultCache.set(key,result)
  if(resultCache.size>64)resultCache.delete(resultCache.keys().next().value)
  return result
 }
 const checkedElectricalDefinitions=new Set(),resolvedElectricalDefinitions=new Set(),verifiedElectricalKeys=new Set(searchProfiles.filter(p=>p.documentedElectricalProfile?.source).map(p=>p.electricalProfileKey||p.variant))
 const legacyReferenceEvidence=p=>{
  const reference=p.documentedElectricalProfile,source=String(reference?.source||'')
  if(!p.electricalProfileKey||!/^https:\/\//i.test(source)||reference.confidence!=='source-backed')return null
  const fields={}
  for(const key of ['operatingVoltage','logicVoltage','current','interfaces','supportingComponents']){
   const raw=reference[key]
   if(raw===undefined||raw===null)continue
   const value=typeof raw==='object'&&!Array.isArray(raw)?raw.value:raw
   if(value===undefined||value===null||value==='')continue
   const fieldSource=typeof raw==='object'&&!Array.isArray(raw)&&/^https:\/\//i.test(String(raw.source||''))?raw.source:source
   fields[key]={value,source:fieldSource,status:'source-backed',condition:'Legacy reference profile; detailed page-level conditions and normalized limits are not available.'}
  }
  if(!Object.keys(fields).length)return null
  return {identity:p.name,variant:p.variant,componentKind:p.profileKind||'unknown',status:'partial',confidence:'source-backed-partial',source,sources:[...new Set(Object.values(fields).map(field=>field.source))],fields,unknownFields:['normalized operating and absolute limits','pin-specific functions and electrical roles','rating conditions and revision-specific limits'],conditions:['Legacy reference data is visible for review only; unnormalized text is not treated as an operating limit.'],conflicts:[]}
 }
 const refreshProfileEvidence=p=>{
  if(p.profileKind==='footprint-template')return p
  const deviceResolver=window.CircuitMindDeviceEvidence?.evidenceFor,moduleResolver=window.CircuitMindModuleEvidence?.evidenceFor
  if(typeof deviceResolver!=='function'&&typeof moduleResolver!=='function')return p
  const deviceEvidence=typeof deviceResolver==='function'?deviceResolver(p):null
  const moduleEvidence=typeof moduleResolver==='function'?moduleResolver(p):null
  const deviceVerified=deviceEvidence?.verification?.reviewed===true
  const resolvedEvidence=deviceVerified?deviceEvidence:(moduleEvidence||deviceEvidence||legacyReferenceEvidence(p))
  const previousEvidence=p.libraryElectricalEvidence
  // The eager registry pass attaches exact board-netlist, pull-up, regulator
  // and other source enrichments to the profile. A page refresh can resolve a
  // simpler module/device record; retain the exact-row enrichments it omits.
  const sameExactProfile=previousEvidence?.source&&
   (!previousEvidence.variant||previousEvidence.variant===p.variant)&&
   (!previousEvidence.identity||previousEvidence.identity===p.name)
  const evidence=sameExactProfile&&resolvedEvidence?.source?{
   ...previousEvidence,...resolvedEvidence,
   fields:{...(previousEvidence.fields||{}),...(resolvedEvidence.fields||{})},
   sources:[...new Set([...(previousEvidence.sources||[]),previousEvidence.source,...(resolvedEvidence.sources||[]),resolvedEvidence.source].filter(Boolean))],
   conditions:[...new Set([...(previousEvidence.conditions||[]),...(resolvedEvidence.conditions||[])])],
   unknownFields:[...new Set([...(previousEvidence.unknownFields||[]),...(resolvedEvidence.unknownFields||[])])]
  }:resolvedEvidence
  const identity=p.id||p.variant
  checkedElectricalDefinitions.add(identity)
  if(evidence?.source)resolvedElectricalDefinitions.add(identity)
  counts.electricalEvidenceCheckedDefinitions=checkedElectricalDefinitions.size
  counts.electricalEvidenceResolvedProfiles=resolvedElectricalDefinitions.size
  counts.sourceBackedElectricalDefinitions=resolvedElectricalDefinitions.size
  counts.electricalEvidenceScanComplete=checkedElectricalDefinitions.size>=counts.electricalEvidenceCandidateDefinitions
  if(evidence?.source){
   p.libraryElectricalEvidence=evidence
   p.electricalProfileKey=p.electricalProfileKey||p.variant
   if(deviceVerified){
    if(!p.documentedElectricalProfile?.source)counts.electricallyDocumentedDefinitions++
    p.documentedElectricalProfile=evidence
    const key=p.electricalProfileKey||p.variant
    if(!verifiedElectricalKeys.has(key)){verifiedElectricalKeys.add(key);counts.distinctDocumentedElectricalProfiles++}
   }
  }
  return p
 }
 const page=(query,options={})=>{
  const offset=Math.max(0,Number(options.offset)||0),limit=Math.max(0,Math.min(500,Number(options.limit)||120)),matches=matching(query,options)
  const items=matches.slice(offset,offset+limit)
  // Resolve source evidence only for records returned to this page. Enriching
  // every match made a first-page request scan thousands of off-screen rows.
  items.forEach(refreshProfileEvidence)
  return {items,total:matches.length}
 }
 const search=(query,options={})=>page(query,options).items
 const counts={}
 const refreshCounts=()=>{
  searchProfiles.forEach(p=>{if(p.libraryElectricalEvidence?.source)resolvedElectricalDefinitions.add(p.id||p.variant)})
  return Object.assign(counts,{
  sourceDefinitions:rows.length,importedDefinitions:profiles.length,rejectedDefinitions:profiles.filter(p=>!validTerminals(p)).length,
  searchIndexedDefinitions:searchProfiles.filter(p=>p.profileKind!=='footprint-template').length,allIndexedDefinitions:searchProfiles.length,
  footprintTemplateDefinitions:searchProfiles.filter(p=>p.profileKind==='footprint-template').length,
  searchablePhysicalDefinitions:searchProfiles.filter(p=>p.profileKind!=='footprint-template'&&validTerminals(p)).length,
  validPhysicalGraphics:searchProfiles.filter(p=>p.profileKind!=='footprint-template'&&validGraphics(p)).length,
  allValidPhysicalGraphics:searchProfiles.filter(validGraphics).length,
  validTerminalMappings:searchProfiles.filter(p=>p.profileKind!=='footprint-template'&&validTerminals(p)).length,
  allValidTerminalMappings:searchProfiles.filter(validTerminals).length,
  placementEligibleDefinitions:searchProfiles.filter(p=>p.profileKind!=='footprint-template'&&validTerminals(p)).length,
  allPlacementEligibleDefinitions:searchProfiles.filter(validTerminals).length,
  electricallyDocumentedDefinitions:searchProfiles.filter(p=>p.documentedElectricalProfile?.source).length,
  distinctDocumentedElectricalProfiles:new Set(searchProfiles.map(p=>p.electricalProfileKey).filter(Boolean)).size,
  electricalEvidenceCandidateDefinitions:searchProfiles.filter(p=>p.profileKind!=='footprint-template').length,
  electricalEvidenceCheckedDefinitions:checkedElectricalDefinitions.size,
  electricalEvidenceResolvedProfiles:resolvedElectricalDefinitions.size,
  sourceBackedElectricalDefinitions:resolvedElectricalDefinitions.size,
  electricalEvidenceScanComplete:checkedElectricalDefinitions.size>=searchProfiles.filter(p=>p.profileKind!=='footprint-template').length,
  sourceIllustrationDefinitions:searchProfiles.filter(p=>p.assetStatus==='source-backed-illustration').length,
  generatedPackageDefinitions:searchProfiles.filter(p=>p.profileKind!=='footprint-template'&&p.assetStatus==='generated-package').length,
  sharedModuleArtworkDefinitions:searchProfiles.filter(p=>p.assetStatus==='source-shared-module-artwork').length,
  sharedPackageArtworkDefinitions:searchProfiles.filter(p=>p.assetStatus==='source-package-adapter').length,
  sourceArtworkDefinitions:searchProfiles.filter(p=>p.assetStatus==='source-backed-physical-artwork').length,
  manufacturerPcbLayoutDefinitions:searchProfiles.filter(p=>p.boardLayoutEvidence).length,
  uniqueComponentVariants:searchProfiles.filter(p=>p.profileKind!=='footprint-template').length,
  uniquePhysicalArtwork:new Set(searchProfiles.filter(p=>p.profileKind!=='footprint-template').map(p=>p.asset).filter(Boolean)).size,
  allUniqueArtwork:new Set(searchProfiles.map(p=>p.asset).filter(Boolean)).size,
  ambiguousArtworkDefinitions:searchProfiles.filter(p=>p.assetStatus==='ambiguous-source-artwork').length
  })
 }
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
 // Older saved projects can contain a snapshot predating source-declared buses.
 // Restore only when the exact artwork, variant and every terminal still match.
 const restoreSourceBuses=p=>{
  if(!p?.id?.startsWith('physical:')||!p.asset||!Array.isArray(p.pads)||(Array.isArray(p.internal)&&p.internal.length))return p
  const hash=p.asset.match(/\/([a-f0-9]{64})\.svg$/)?.[1],key=p.id.slice('physical:'.length)+'|'+p.variant+'|'+hash
  if(!sourceBuses.has(key))return p
  const current=getProfile(p.id,p.variant)
  if(!current?.internalBusEvidence||current.variant!==p.variant||current.asset!==p.asset||current.pads.length!==p.pads.length)return p
  const pins=new Map(current.pads.map(a=>[a.id,a]))
  if(!p.pads.every(a=>{const b=pins.get(a.id);return b&&a.label===b.label&&Math.abs(a.x-b.x)<.01&&Math.abs(a.y-b.y)<.01}))return p
  return {...p,internal:current.internal,internalBusEvidence:current.internalBusEvidence}
 }
 window.CircuitMindCoreLibrary=rows
 window.CircuitMindPhysicalLibrary={rows,profiles,search,page,count:(query,options={})=>page(query,options).total,get:getProfile,toPart:profile,restoreSourceBuses,register,registerMany,validate:{terminals:validTerminals,graphics:validGraphics},sources:[...new Map(profiles.map(p=>[p.sourceName,{name:p.sourceName,url:p.source,license:p.license}])).values()],stats:counts}
 window.CircuitMindLibraryStats=counts
})()

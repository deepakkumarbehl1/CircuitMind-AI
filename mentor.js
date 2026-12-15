/*
 * CircuitMind AI Engineering Mentor.
 *
 * This module is deliberately deterministic at its core. It interprets a
 * bounded project brief, reads the actual registry/audit/simulation contracts,
 * and returns explanations and proposals without inventing specifications.
 * Optional cloud explanation is owned by the existing /explain endpoint.
 */
(function(){
 const LIMITS={prompt:8000,components:64,findings:128,rows:256,words:512}
 const bomBuilder=typeof module!=='undefined'?require('./engineering-bom').engineeringBom:window.engineeringBom
 const firmwareAdapter=typeof module!=='undefined'?require('./firmware').firmwarePreflight:window.firmwarePreflight
 const text=value=>typeof value==='string'?value.trim():''
 const finite=value=>typeof value==='number'&&Number.isFinite(value)
 const unique=values=>[...new Set(values.filter(Boolean))]
 const normalize=value=>text(value).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const title=value=>text(value).replace(/\s+/g,' ').replace(/^./,c=>c.toUpperCase())
 const toArray=value=>Array.isArray(value)?value:[]

 const knownTokens=['ESP32-S3','ESP32-P4','ESP32-C3','ESP32-C6','RP2040','RP2350','Arduino Uno','HC-SR04','DRV8833','WS2812B','BME280','SHT31-D','DS3231','MCP23017','XL6009','MPU6050','OLED','SSD1306','NEMA17','DC motor','servo','LED','battery','resistor','capacitor','breadboard']
 const aliases={
  'esp32 s3':'ESP32-S3','esp32 p4':'ESP32-P4','esp32 c3':'ESP32-C3','esp32 c6':'ESP32-C6',
  'pico':'RP2040','pico 2':'RP2350','ultrasonic':'HC-SR04','neo pixel':'WS2812B',
  'motor driver':'DRV8833','boost converter':'XL6009','temperature sensor':'BME280',
  'humidity sensor':'SHT31-D','real time clock':'DS3231','io expander':'MCP23017'
 }
 const interfacePatterns=[['I²C',/\b(?:i2c|i²c|sda\s*\/\s*scl)\b/i],['SPI',/\bspi\b/i],['UART',/\b(?:uart|serial|tx\s*\/\s*rx)\b/i],['PWM',/\bpwm\b/i],['CAN',/\bcan(?:bus)?\b/i],['USB',/\busb\b/i],['GPIO',/\bgpio|digital\s+pin/i],['ADC',/\badc|analog/i]]
 const goalPatterns=[['robotics',/\b(?:robot|rover|robotics|motor|wheel|actuator)\b/i],['telemetry',/\b(?:telemetry|dashboard|monitor|logging|serial)\b/i],['environment sensing',/\b(?:weather|temperature|humidity|pressure|sensor|environment)\b/i],['lighting',/\b(?:led|lighting|neopixel|ws2812|strip)\b/i],['battery powered',/\b(?:battery|li[- ]?ion|lipo|runtime|charging)\b/i],['motion control',/\b(?:servo|stepper|encoder|motor)\b/i]]

 function registryRows(registry){
  if(!registry)return []
  if(Array.isArray(registry))return registry
  if(typeof registry.all==='function')return toArray(registry.all())
  if(Array.isArray(registry.profiles))return registry.profiles
  if(Array.isArray(registry.rows))return registry.rows
  return []
 }
 function registrySearch(registry,query){
  if(!registry)return []
  if(typeof registry.search==='function')return toArray(registry.search(query,{limit:8}))
  const q=normalize(query)
  return registryRows(registry).filter(row=>normalize([row.name,row.variant,row.partNumber,row.manufacturer,...toArray(row.aliases)].join(' ')).includes(q)).slice(0,8)
 }
 function componentLabel(row){return title(row?.name||row?.variant||row?.identity?.variant||row?.id||'component')}
 function rowSource(row){return row?.sourceName||row?.source||row?.identity?.source||null}

 function extractRequirements(input,registry){
  const raw=text(input).slice(0,LIMITS.prompt)
  if(!raw)return {raw:'',components:[],boards:[],quantities:{},voltages:[],currents:[],interfaces:[],goals:[],unknowns:[],confidence:'low'}
  const lower=raw.toLowerCase(),components=[],quantities={}
  const candidateRows=registryRows(registry).slice(0,20000)
  const candidates=[...knownTokens,...candidateRows.flatMap(row=>[row.name,row.variant,row.partNumber,...toArray(row.aliases)])].filter(Boolean).sort((a,b)=>String(b).length-String(a).length)
  for(const candidate of candidates){
   const canonical=aliases[normalize(candidate)]||candidate
   const pattern=new RegExp('(^|[^a-z0-9])'+String(candidate).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')+'([^a-z0-9]|$)','i')
   if(pattern.test(raw)&&!components.some(item=>normalize(item.name)===normalize(canonical))){
    const escaped=String(candidate).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')
    const match=lower.match(new RegExp('(?:^|[^a-z0-9])((?:\\d+|one|two|three|four|five)\\s*[x×]?\\s*)?'+escaped+'(?:[^a-z0-9]|$)','i'))
    const amount=match?.[1]?({one:1,two:2,three:3,four:4,five:5}[match[1].trim().toLowerCase().replace(/[x×]/g,'').trim()]||Number.parseInt(match[1],10)||1):1
    quantities[canonical]=(quantities[canonical]||0)+Math.min(64,Math.max(1,amount))
    components.push({name:canonical,quantity:quantities[canonical],matchedText:candidate})
   }
  }
  for(const [key,canonical] of Object.entries(aliases))if(lower.includes(key)&&!components.some(item=>normalize(item.name)===normalize(canonical))){components.push({name:canonical,quantity:1,matchedText:key});quantities[canonical]=1}
  const boards=unique(components.map(item=>item.name).filter(name=>/^(?:ESP32|RP20|RP23|Arduino)/i.test(name)))
  const voltages=[...raw.matchAll(/\b(\d+(?:\.\d+)?)\s*(?:v|volt(?:s)?)(?![a-z])/gi)].map(m=>Number(m[1])).filter(finite).slice(0,16)
  const currents=[...raw.matchAll(/\b(\d+(?:\.\d+)?)\s*(m?a)(?:mp)?(?:s)?\b/gi)].map(m=>({value:Number(m[1]),unit:m[2].toLowerCase()})).filter(row=>finite(row.value)).slice(0,16)
  const interfaces=interfacePatterns.filter(([,pattern])=>pattern.test(raw)).map(([name])=>name)
  const goals=goalPatterns.filter(([,pattern])=>pattern.test(raw)).map(([name])=>name)
  const unknowns=[]
  const searchHint=raw.match(/\b(?:use|need|build|design|make|connect|control|measure|add)\s+([a-z0-9][a-z0-9 -]{2,48})/i)?.[1]
  if(searchHint&&!components.length)unknowns.push(title(searchHint))
  if(/\b(?:exact|specific|variant|revision|datasheet)\b/i.test(raw)&&!components.length)unknowns.push('exact hardware variant')
  const confidence=components.length&&interfaces.length?'high':components.length||goals.length?'medium':'low'
  return {raw,components,boards,quantities,voltages,currents,interfaces,goals,unknowns,confidence}
 }

 function recommendComponents(requirements,registry){
  return toArray(requirements?.components).slice(0,LIMITS.components).map(request=>{
   const hits=registrySearch(registry,request.name)
   const exact=hits.find(row=>normalize(componentLabel(row))===normalize(request.name)||normalize(row?.variant)===normalize(request.name))||hits[0]
   if(!exact)return {requested:request.name,quantity:request.quantity,status:'discovery-needed',reason:'No local exact or close physical definition was found. Use authoritative discovery and confirm the variant before placement.'}
   return {requested:request.name,quantity:request.quantity,status:'available',name:componentLabel(exact),variant:exact.variant||exact.identity?.variant||null,source:rowSource(exact),license:exact.license||exact.identity?.license||null,asset:exact.asset||exact.thumbnail||null,terminals:toArray(exact.pads||exact.pins).length,reason:'Matched against the local component registry; verify the selected variant before wiring.'}
  })
 }

 function pinSnapshot(circuit){
  const used=new Map(),unassigned=[],conflicts=[]
  const add=(pin,owner)=>{
   if(!Number.isInteger(pin)){unassigned.push(owner);return}
   if(used.has(pin)&&used.get(pin)!==owner)conflicts.push({pin,owners:[used.get(pin),owner]})
   else used.set(pin,owner)
  }
  toArray(circuit?.links).forEach(link=>{add(link.tx,'UART link TX');add(link.rx,'UART link RX')})
  toArray(circuit?.loads).forEach((load,index)=>{
   const name=componentLabel(load)+' #'+(index+1)
   if(load.bus){add(load.pin,name+' SDA');add(load.clock,name+' SCL')}
   else if(Array.isArray(load.signals))load.signals.forEach(signal=>add(signal.pin,name+' '+componentLabel(signal)))
   else add(load.pin,name)
  })
  const free=toArray(circuit?.ports).filter(pin=>Number.isInteger(pin)&&!used.has(pin)).slice(0,16)
  return {used:[...used.entries()].map(([pin,owner])=>({pin,owner})),free,unassigned,conflicts}
 }
 function gpioRecommendations(circuit,snapshot=pinSnapshot(circuit)){
  const capabilities=circuit?.pinCapabilities&&typeof circuit.pinCapabilities==='object'?circuit.pinCapabilities:{}
  const recommendations=[],free=snapshot.free.slice()
  const claim=(load,index,label,kind)=>{
   const candidate=free.shift()
   if(candidate===undefined){recommendations.push({component:label,kind,status:'unavailable',reason:'No unused documented GPIO remains.'});return}
   const capability=capabilities[candidate]||capabilities[String(candidate)]||null
   const verified=Boolean(capability&&((kind==='PWM'&&capability.pwm===true)||(kind!=='PWM'&&capability.input!==false)))
   recommendations.push({component:label,kind,pin:candidate,status:verified?'verified':'review',verified,reason:verified?'The pin capability is documented in the current circuit profile.':'Candidate only: exact board pin capabilities are not documented in this project.'})
  }
  toArray(circuit?.loads).forEach((load,index)=>{
   const label=componentLabel(load)+' #'+(index+1)
   if(load.bus){const sda=free.shift(),scl=free.shift();recommendations.push({component:label,kind:'I²C',pins:[sda,scl],status:Number.isInteger(sda)&&Number.isInteger(scl)?'review':'unavailable',verified:false,reason:'Choose a documented SDA/SCL pair and then rerun CircuitGuard for address and pull-up compatibility.'})}
   else if(Array.isArray(load.signals))load.signals.filter(signal=>!Number.isInteger(signal.pin)).forEach(signal=>claim(load,index,label+' '+componentLabel(signal),signal.pwm?'PWM':'GPIO'))
   else if(!Number.isInteger(load.pin))claim(load,index,label,load.pwmRequired?'PWM':'GPIO')
  })
  return recommendations
 }

 function planArchitecture(requirements,circuit,recommendations){
  const names=toArray(requirements?.components).map(item=>item.name)
  const controller=requirements?.boards?.[0]||circuit?.board||'Controller variant not selected'
  const groups={controller:[],sensors:[],actuators:[],power:[],interfaces:[]}
  for(const name of names){
   if(/esp32|rp20|arduino/i.test(name))groups.controller.push(name)
   else if(/sensor|bme|sht|ds3231|mpu|hc-sr04|temperature|humidity|pressure/i.test(name))groups.sensors.push(name)
   else if(/motor|servo|drv|led|ws2812|relay/i.test(name))groups.actuators.push(name)
   else if(/battery|xl6009|regulator|capacitor|resistor|power/i.test(name))groups.power.push(name)
   else groups.interfaces.push(name)
  }
  groups.interfaces=unique([...groups.interfaces,...toArray(requirements?.interfaces)])
  const unresolved=toArray(recommendations).filter(item=>item.status!=='available').map(item=>item.requested)
  return {controller,subsystems:groups,communication:groups.interfaces.map(name=>({interface:name,status:'assignment pending',note:name==='I²C'?'Choose one verified SDA/SCL pair and check address collisions.':name==='SPI'?'Reserve SCK/MOSI/MISO and a distinct chip-select for each device.':name==='UART'?'Cross TX to RX and reserve both pins.':'Use only documented pin capabilities.'})),unresolved}
 }

 function findingExplanation(finding){
  const rule=finding?.rule||''
  const templates={
   'CM-POWER-TREE-006':'A supply and a load expect different voltage ranges. Continuing can overstress the input or prevent reliable operation.',
   'CM-POWER-TREE-007':'The connected loads can demand more current than the regulator documents, especially during startup.',
   'CM-POWER-TREE-029':'A load can return current to a supply that has not been shown to absorb it safely.',
   'CM-ADC-001':'The signal reaching an analog input is above the documented ADC limit.',
   'CM-UART-001':'Two transmitters are connected together. UART normally connects TX to the other device’s RX.',
   'CM-SPI-001':'The SPI device has no verified chip-select connection, so another device could respond at the same time.',
   'CM-GPIO-002':'The selected pin has not been documented as hardware-PWM capable.',
   'CM-I2C-001':'Two devices use the same address on the same I²C bus.',
   'CM-POWER-003':'A required power terminal is not connected to a documented supply.',
   'CM-POWER-004':'The component has no verified return reference or common ground.',
   'CM-COVERAGE-001':'The exact electrical limits are unknown, so this circuit cannot be certified from the available evidence.'
  }
  const plain=templates[rule]||(/unknown/i.test(finding?.severity||'')?'The available evidence is incomplete; treat this as unresolved until the missing rating, pin or topology is documented.':'CircuitGuard found a condition that needs review before powering the design.')
  const action=finding?.recommendation||finding?.correction||'Inspect the affected terminals and confirm the exact variant datasheet.'
  return {severity:finding?.severity||'Review',rule,message:finding?.message||'Unspecified finding',explanation:plain,action,source:finding?.source||null,affected:toArray(finding?.affected)}
 }

 function explainFindings(findings){return toArray(findings).slice(0,LIMITS.findings).map(findingExplanation)}

 function wiringTable(circuit){
  const rows=[]
  toArray(circuit?.links).forEach(link=>rows.push({kind:'controller link',source:'controller '+link.from,target:'controller '+link.to,signal:link.protocol||'UART',pins:(link.tx??'?')+' → '+(link.rx??'?'),status:'Review TX/RX direction'}))
  toArray(circuit?.loads).forEach((load,index)=>{
   const name=componentLabel(load)+' #'+(index+1)
   if(load.bus)rows.push({kind:'bus',source:load.name||name,target:'controller',signal:'I²C',pins:'SDA '+(load.pin??'?')+' / SCL '+(load.clock??'?'),status:Number.isInteger(load.pin)&&Number.isInteger(load.clock)?'Assigned':'Needs verified pair'})
   else if(Array.isArray(load.signals))load.signals.forEach(signal=>rows.push({kind:'signal',source:name,target:'controller',signal:signal.name||'GPIO',pins:String(signal.pin??'?'),status:Number.isInteger(signal.pin)?'Assigned':'Needs GPIO allocation'}))
   else rows.push({kind:'signal',source:name,target:'controller',signal:'GPIO',pins:String(load.pin??'?'),status:Number.isInteger(load.pin)?'Assigned':'Needs GPIO allocation'})
  })
  return rows.slice(0,LIMITS.rows)
 }

 function summarizeSimulation(result){
  if(!result)return {status:'not-run',message:'No simulation or virtual-instrument reading has been run yet. Start one before asking for measured behavior.'}
  if(result.ok===false)return {status:'failed',message:'The simulator reported an explicit failure and did not provide a measurement.',error:text(result.error)||'Unknown simulation error'}
  const analysis=result.analysis||result.mode||'analysis'
  const values=[]
  for(const key of ['nodeVoltages','branchCurrents','power','readings','frequency'])if(result[key]!==undefined)values.push(key)
  return {status:'available',message:'A '+analysis+' result is available. The mentor will explain only values returned by the simulator.',values}
 }

 function firmwareAdvice(circuit){
  const api=typeof window!=='undefined'?window.CircuitMindFirmware:null
  if(typeof firmwareAdapter==='function'){
   try{const result=firmwareAdapter(circuit,toArray(circuit?.links).flatMap(link=>[link.tx,link.rx]));return {status:result.errors?.length?'needs-review':'preflighted',board:circuit?.board||null,errors:result.errors||[],warnings:result.warnings||[],protocols:result.protocols||[],libraries:result.libraries||[]}}
   catch(error){return {status:'unavailable',message:error.message}}
  }
  if(api?.firmwarePreflight)try{const result=api.firmwarePreflight(circuit,toArray(circuit?.links).flatMap(link=>[link.tx,link.rx]));return {status:result.errors?.length?'needs-review':'preflighted',board:circuit?.board||null,errors:result.errors||[],warnings:result.warnings||[],protocols:result.protocols||[],libraries:result.libraries||[]}}catch(error){return {status:'unavailable',message:error.message}}
  return {status:'not-loaded',message:'Firmware adapters are not loaded in this context.'}
 }

 function artifacts(circuit,findings,bom){
  const wiring=wiringTable(circuit)
  const assembly=['Confirm the exact board and component variants before ordering or wiring.']
  if(circuit?.board)assembly.push('Place '+circuit.board+' and verify its documented power and ground pins.')
  wiring.forEach(row=>assembly.push('Wire '+row.signal+' from '+row.source+' to '+row.target+' using '+row.pins+'; status: '+row.status+'.'))
  if(bom.length)assembly.push('Install and verify the supporting items listed in the missing-component BOM before energizing the circuit.')
  if(findings.length)assembly.push('Run CircuitGuard again after each physical change and resolve critical findings before power-up.')
  const documentation=['# CircuitMind engineering mentor report','',circuit?.name||'Untitled circuit','', '## Wiring table',...wiring.map(row=>'- '+row.signal+': '+row.source+' → '+row.target+' ('+row.pins+') · '+row.status), '', '## Verification','- Ratings and measurements are source-backed only when the inspector provides evidence.','- Unknown or conflicting values remain unresolved; this report is not a safety certification.']
  return {bom,wiring,assembly,markdown:documentation.join('\n')}
 }

 function proposals(circuit,context){
  const plan=context?.correctionPlan
  const result=[]
  if(plan?.candidate&&Array.isArray(plan.changes)&&plan.changes.length)result.push({id:'existing-correction-'+Date.now(),kind:'validated-circuit-correction',status:'awaiting-approval',requiresApproval:true,reversible:true,changes:plan.changes,beforeIssues:plan.before?.issues?.length||0,afterIssues:plan.after?.issues?.length||0,action:'Open the existing correction review to approve, reject or undo this change.'})
  const findings=toArray(context?.findings)
  findings.filter(f=>f?.missingComponent).slice(0,8).forEach(f=>result.push({id:'advisory-'+(f.rule||f.missingComponent),kind:'supporting-component',status:'advisory',requiresApproval:true,reversible:true,component:f.missingComponent,reason:f.recommendation||f.message,action:'Select a documented variant, preview its placement and approve through Circuit Studio.'}))
  return result
 }

 function buildMentorResponse({prompt='',circuit={},registry,audit={},simulation=null,correctionPlan=null}={}){
  const requirements=extractRequirements(prompt,registry)
  const recommendations=recommendComponents(requirements,registry)
  const architecture=planArchitecture(requirements,circuit,recommendations)
  const pinPlan=pinSnapshot(circuit)
  pinPlan.recommendations=gpioRecommendations(circuit,pinPlan)
  const findings=explainFindings([...(audit?.safety?.findings||[]),...(audit?.supporting||[])])
  const bomSource=typeof bomBuilder==='function'?bomBuilder([...(audit?.supporting||[]),...(audit?.safety?.findings||[])].filter(f=>f?.missingComponent||f?.kind)):[]
  const artifactsResult=artifacts(circuit,findings,bomSource)
  const firmware=firmwareAdvice(circuit)
  const sim=summarizeSimulation(simulation)
  const actions=[]
  if(requirements.unknowns.length)actions.push('Confirm: '+requirements.unknowns.join(', ')+'.')
  if(recommendations.some(item=>item.status==='discovery-needed'))actions.push('Use exact-variant discovery for: '+recommendations.filter(item=>item.status==='discovery-needed').map(item=>item.requested).join(', ')+'.')
  if(pinPlan.conflicts.length)actions.push('Resolve GPIO conflicts before assigning new signals.')
  if(findings.some(item=>item.severity==='Critical'))actions.push('Resolve critical CircuitGuard findings before powering the circuit.')
  if(!actions.length)actions.push('Review the documented variant, run CircuitGuard, then verify the proposed wiring on the physical assembly.')
  const beginner=[
   requirements.components.length?'I understood this brief as: '+requirements.components.map(item=>(item.quantity>1?item.quantity+' × ':'')+item.name).join(', ')+'.':'I do not yet have a named component or board from the brief.',
   architecture.controller+' is the current controller context.',
   findings.length?findings.slice(0,3).map(item=>item.severity+': '+item.explanation).join(' '):'CircuitGuard has no findings in the supplied audit snapshot.',
   'Next: '+actions.join(' ')
  ].join(' ')
  const advanced={requirements,architecture,pinPlan,findings,recommendations,firmware,simulation:sim,artifacts:artifactsResult,proposals:proposals(circuit,{correctionPlan,findings:[...(audit?.safety?.findings||[]),...(audit?.supporting||[])]})}
  return {version:1,source:'local-rule-based',beginner:beginner.slice(0,4000),advanced,actions,disclaimer:'Local guidance is deterministic and evidence-aware. It does not replace a datasheet, measured test or qualified engineering review.'}
 }

 function createProjectContext({circuit={},audit={},simulation=null,registry=null}={}){
  const requirements=extractRequirements('',registry)
  return {version:1,circuit,audit,simulation,registryStats:registry?.stats||null,hasSimulation:Boolean(simulation),findingCount:toArray(audit?.safety?.findings).length+toArray(audit?.supporting).length,requirements}
 }
 function hardwarePurchasingRecommendations(brief,registry){const requirements=typeof brief==='string'?extractRequirements(brief,registry):brief;return recommendComponents(requirements,registry)}
 function architectureProposal(context,requirements){const req=requirements||extractRequirements(context?.brief||'',context?.registry);return planArchitecture(req,context?.circuit||{},recommendComponents(req,context?.registry))}
 function troubleshooting(context={}){
  const findings=explainFindings([...(context.audit?.safety?.findings||[]),...(context.audit?.supporting||[])])
  const simulation=summarizeSimulation(context.simulation)
  return {version:1,findings,simulation,actions:findings.filter(item=>item.severity==='Critical'||item.severity==='Review').slice(0,12).map(item=>item.action)}
 }
 function approvedActions(context={}){return proposals(context.circuit||{}, {correctionPlan:context.correctionPlan,findings:[...(context.audit?.safety?.findings||[]),...(context.audit?.supporting||[])]})}
 const api={version:1,createProjectContext,extractRequirements,recommendComponents,hardwarePurchasingRecommendations,planArchitecture,architectureProposal,pinSnapshot,gpioRecommendations,explainFindings,wiringTable,summarizeSimulation,troubleshooting,approvedActions,buildMentorResponse}
 if(typeof module!=='undefined')module.exports=api
 if(typeof window!=='undefined')window.CircuitMindMentor=api
}())

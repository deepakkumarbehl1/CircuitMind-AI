const componentStressCheck = typeof module !== 'undefined'
 ? require('./component-stress.js').inspectComponentStress
 : inspectComponentStress
const componentStressBinding = typeof module !== 'undefined'
 ? require('./component-stress.js').bindDocumentStress
 : bindDocumentStress
const powerTreeAnalyzer = typeof module !== 'undefined'
 ? require('./power-tree.js').analyzePowerTree
 : analyzePowerTree
const addressResolver = typeof module !== 'undefined'
 ? require('./i2c-probe.js').addressFor
 : window.CircuitMindI2CProbe?.addressFor

// Studio indexes endpoints by instance and pad. Union physical wires into electrical nets.
function studioSafetyTopology(circuit, edges, resolvePad) {
 const parents = new Map(), endpoints = new Map()
 const key = endpoint => JSON.stringify([endpoint.i, endpoint.pad])
 const root = start => {
  let current = start
  while (parents.get(current) !== current) current = parents.get(current)
  return current
 }
 for (const [a,b] of edges) {
  if (!resolvePad(a) || !resolvePad(b)) continue
  for (const endpoint of [a,b]) {
   const id = key(endpoint)
   if (!parents.has(id)) parents.set(id,id)
   endpoints.set(id,endpoint)
  }
  const left = root(key(a)), right = root(key(b))
  parents.set(left,right)
 }
 const grouped = new Map()
 for (const [key,endpoint] of endpoints) {
  const group = root(key)
  if (!grouped.has(group)) grouped.set(group,[])
  grouped.get(group).push(endpoint)
 }
 const nets = Array.from(grouped.entries(), ([id,group]) => {
  const terminals = group.map(endpoint => {
   const part=endpoint.i<0?circuit:circuit.loads[endpoint.i]
   return {component:'instance:' + endpoint.i,pin:endpoint.pad,
    role:resolvePad(endpoint).kind==='ground'?'ground':'unknown',
    powerState:part?.stressOperating?.powerState,
    reserved:resolvePad(endpoint).locked===true,
    activeFunctions:part?.stressOperating?.pinFunctions?.[endpoint.pad]||
     (part?.electricalEvidence?.spiSignals?.[endpoint.pad]?[part.electricalEvidence.spiSignals[endpoint.pad]]:undefined),
    frequencyHz:part?.stressOperating?.pinFrequencyHz?.[endpoint.pad],
    pinCapabilities:part?.stressRatings?.pinCapabilities?.[endpoint.pad],
    inputLimit:part?.stressRatings?.inputLimits?.[endpoint.pad],
    pinLimits:part?.stressRatings?.pinLimits?.[endpoint.pad]}
  })
  const values = group.map(endpoint => circuit.loads[endpoint.i]?.stressOperating?.terminalVoltages?.[endpoint.pad])
   .filter(value => Number.isFinite(value?.volts) && typeof value.reference === 'string' && value.reference)
  const first = values[0]
  const consistent = first && values.every(value => value.volts === first.volts && value.reference === first.reference)
  const states=values.map(value=>value.logicState).filter(state=>state==='high'||state==='low')
  const logicState=states.length && states.every(state=>state===states[0])?states[0]:undefined
  return consistent ? {id,terminals, actualVoltage:first.volts, reference:first.reference,logicState} : {id,terminals}
 })
 const netById=new Map(nets.map(net=>[net.id,net]))
 const endpointNet=(i,pad)=>{
  const k=key({i,pad})
  return endpoints.has(k)?netById.get(root(k)):null
 }
 const potential=(i,pad)=>{
  const net=endpointNet(i,pad)
  // A connected net with contradictory readings must not fall back to a
  // single terminal's reading.
  if(net)return Number.isFinite(net.actualVoltage)&&net.reference?{volts:net.actualVoltage,reference:net.reference}:null
  const value=circuit.loads[i]?.stressOperating?.terminalVoltages?.[pad]
  return Number.isFinite(value?.volts)&&typeof value.reference==='string'&&value.reference?value:null
 }
 const boardSignalChecks=[]
 for(const [i,load] of circuit.loads.entries()){
  const evidence=load.electricalEvidence
  for(const [pin,guidance] of Object.entries(evidence?.signalGuidance||{})){
   const signal=endpointNet(i,pin)
   if(!signal||guidance.direction!=='input'||!/^https:\/\//i.test(guidance.source||''))continue
   const grounds=(load.definition?.pads||[]).filter(p=>p.kind==='ground'||
    /^(GND|GROUND)$/i.test(p.label)&&/ground/i.test(evidence.fields?.pinFunctions?.value?.[p.id]||''))
   const readings=grounds.map(p=>({connected:Boolean(endpointNet(i,p.id)),value:potential(i,p.id)}))
   const values=readings.map(r=>r.value).filter(Boolean),first=values[0]
   const ground=first&&!readings.some(r=>r.connected&&!r.value)&&
    values.every(v=>v.volts===first.volts&&v.reference===first.reference)?first:null
   boardSignalChecks.push({component:'instance:'+i,pin,guidance,ground,signal})
  }
 }
 // Match physical pull-up branches to a documented receiving input. A
 // released open-drain bus is estimated only with a shared wired return.
 const pullups=[]
 for(const [i,load] of circuit.loads.entries()){
  const e=load.electricalEvidence,pads=load.definition?.pads||[],interfaces=e?.fields?.interfaces?.value
  if(!/^https:\/\//i.test(e?.onboardPullups?.source||''))continue
  if(Array.isArray(interfaces)&&interfaces.includes('SPI')&&pads.some(p=>p.label==='CS'&&endpointNet(i,p.id)))continue
  const grounds=pads.filter(p=>p.kind==='ground'||/^(GND|GROUND)$/i.test(p.label)&&/ground/i.test(e.fields?.pinFunctions?.value?.[p.id]||''))
  for(const r of e.onboardPullups.connections||[]){
   const signal=endpointNet(i,r.signalPin),rail=potential(i,r.railPin)
   if(signal&&Number.isFinite(r.resistanceOhm)&&r.resistanceOhm>0)
    pullups.push({signal:signal.id,rail,grounds:grounds.map(p=>endpointNet(i,p.id)?.id).filter(Boolean),
     ohms:r.resistanceOhm,source:e.onboardPullups.source})
  }
 }
 const pullupInputChecks=[]
 for(const [i,load] of circuit.loads.entries()){
  const g=load.electricalEvidence?.digitalInputGuidance
  if(!g?.source||!Array.isArray(g.pinIds)||load.electricalEvidence.conflicts?.length)continue
  const groundNets=(g.groundIds||[]).map(id=>endpointNet(i,id)?.id).filter(Boolean)
  const readGroup=ids=>{
   const readings=(ids||[]).map(id=>({connected:Boolean(endpointNet(i,id)),value:potential(i,id)}))
   const values=readings.map(r=>r.value).filter(Boolean),first=values[0]
   return first&&!readings.some(r=>r.connected&&!r.value)&&values.every(v=>v.volts===first.volts&&v.reference===first.reference)?first:null
  }
  const pinsByNet=new Map()
  for(const pin of g.pinIds){
   const signal=endpointNet(i,pin),branches=pullups.filter(p=>p.signal===signal?.id)
   if(!signal||!branches.length)continue
   if(!pinsByNet.has(signal.id))pinsByNet.set(signal.id,{pins:[],branches})
   pinsByNet.get(signal.id).pins.push(pin)
  }
  for(const {pins,branches} of pinsByNet.values()){
   pullupInputChecks.push({component:'instance:'+i,pins,guidance:g,supply:readGroup(g.supplyIds),
    ground:readGroup(g.groundIds),powered:load.stressOperating?.powerState!=='off',
    commonReturn:branches.every(b=>b.grounds.some(id=>groundNets.includes(id))),branches})
  }
 }
 for (const [i,part] of [[-1,circuit],...circuit.loads.entries()]) {
  const {inputLimits={},pinLimits={}}=part.stressRatings||{}
  const functions=part.stressOperating?.pinFunctions||{}
  for(const pin of new Set([...Object.keys(inputLimits),...Object.keys(pinLimits),...Object.keys(functions)])){
   if(endpoints.has(key({i,pad:pin})))continue
   nets.push({terminals:[{component:'instance:'+i,pin,powerState:part.stressOperating?.powerState,
    inputLimit:inputLimits[pin],pinLimits:pinLimits[pin],activeFunctions:functions[pin],
    pinCapabilities:part.stressRatings?.pinCapabilities?.[pin]}]})
  }
 }
 // Infer only a possible default-address collision on the actual shared
 // SDA/SCL nets. Configurable address pins invalidate the default assumption.
 const i2cDevices=[]
 for(const [i,load] of circuit.loads.entries()){
  const evidence=load.electricalEvidence,interfaces=evidence?.fields?.interfaces?.value
  if(!Array.isArray(interfaces)||!interfaces.includes('I2C')||
     !Number.isInteger(evidence.i2cDefaultAddress)||evidence.conflicts?.length)continue
  const pads=load.definition?.pads||[]
  // A wired chip-select on a dual-interface device may select SPI.
  if(interfaces.includes('SPI')&&pads.some(p=>p.label==='CS'&&endpoints.has(key({i,pad:p.id}))))continue
  const sda=pads.find(p=>(evidence.i2cPins?[evidence.i2cPins.sda]:['SDA','SDI/SDA']).includes(p.label)&&endpoints.has(key({i,pad:p.id})))
  const scl=pads.find(p=>(evidence.i2cPins?[evidence.i2cPins.scl]:['SCL','SCK/SCL']).includes(p.label)&&endpoints.has(key({i,pad:p.id})))
  if(!sda||!scl)continue
  const pinFunctions=evidence.fields?.pinFunctions?.value||{}
  const pins=label=>pads.filter(p=>String(p.label).toUpperCase()===label&&endpoints.has(key({i,pad:p.id})))
  const connected=label=>pins(label).length>0
  const same=(a,b)=>pins(a).some(x=>pins(b).some(y=>root(key({i,pad:x.id}))===root(key({i,pad:y.id}))))
  const strapped=pads.some(p=>/address selection/i.test(pinFunctions[p.id]||'')&&endpoints.has(key({i,pad:p.id})))
  const address=addressResolver?addressResolver(load.definition?.variant,evidence.i2cDefaultAddress,connected,same,evidence.addressStraps):
   (strapped?null:evidence.i2cDefaultAddress)
  if(address===null)continue
  const a=key({i,pad:sda.id}),b=key({i,pad:scl.id})
  if(!endpoints.has(a)||!endpoints.has(b)||root(a)===root(b))continue
  i2cDevices.push({name:load.name,address,sda:root(a),scl:root(b),source:evidence.source})
 }
 const spiDevices=[]
 for(const [i,load] of circuit.loads.entries()){
  for(const group of load.electricalEvidence?.requiredSpiSelects||[]){
   const wired=ids=>ids.some(pad=>endpoints.has(key({i,pad})))
   if(group.source&&wired(group.signalIds)&&!wired(group.selectIds))
    spiDevices.push({name:load.name,source:group.source})
  }
 }
 return {loads:circuit.loads.map((load,index) => ({
  ...load,id:'instance:' + index,stressRatings:componentStressBinding(load)
 })),nets,i2cDevices,spiDevices,boardSignalChecks,pullupInputChecks,powerTree:circuit.powerTree,powerSources:circuit.powerSources,regulators:circuit.regulators}
}

function inspectWiredInterfaces(nets,add){
 const spiRole=/^spi-(sck|mosi|miso|cs)-(in|out)$/
 for(const net of nets){
  const terminals=net.terminals||[]
  const tagged=terminals.flatMap(terminal=>Array.isArray(terminal.activeFunctions)?
   [...new Set(terminal.activeFunctions)].filter(mode=>typeof mode==='string').map(mode=>({terminal,mode})):[])
  const uart=tagged.filter(({mode})=>mode==='uart-tx'||mode==='uart-rx')
  const spi=tagged.flatMap(({terminal,mode})=>{
   const match=spiRole.exec(mode)
   return match?[{terminal,line:match[1],direction:match[2]}]:[]
  })
  const extra={terminals,affected:[...new Set(terminals.map(t=>t.component))]}
  const clocks=spi.filter(pin=>pin.line==='sck'&&pin.direction==='out')
  for(const pin of spi.filter(pin=>pin.line==='sck'&&pin.direction==='in')){
   const limit=pin.terminal.pinLimits?.spiClockMaximumHz
   const actual=clocks.length===1?clocks[0].terminal.frequencyHz:undefined
   if(!limit?.source||limit.conflict||!Number.isFinite(limit.value)||limit.value<=0||
      !Number.isFinite(actual)||actual<=0){
    add('CM-SPI-006','Unknown','SPI clock frequency requires a declared clock rate and documented receiver limit.',{...extra,verification:'unknown'})
   }else if(actual>limit.value){
    add('CM-SPI-006','Critical','The SPI clock exceeds a wired receiver’s documented frequency limit.',{...extra,source:limit.source})
   }
  }
  const tx=uart.filter(({mode})=>mode==='uart-tx').length
  const rx=uart.length-tx
  if(tx>1)add('CM-UART-002','Critical','Multiple declared UART transmitters share this wire net.',extra)
  else if(uart.length&&(!tx||!rx))add('CM-UART-003','Unknown','Verify a complementary UART TX or RX on this wire net.',{...extra,verification:'unknown'})
  if(uart.length&&spi.length)add('CM-BUS-001','Review','UART and SPI roles share this wire net in the same operating scenario.',extra)
  if(!spi.length)continue
  const lines=new Set(spi.map(pin=>pin.line))
  if(lines.size>1){
   add('CM-SPI-002','Critical','Different declared SPI lines share this wire net.',extra)
   continue
  }
  const outputs=spi.filter(pin=>pin.direction==='out').length
  const inputs=spi.length-outputs
  if(outputs>1&&spi[0].line==='miso'){
   add('CM-SPI-003','Review','Shared MISO outputs require verified chip-select isolation and tri-state behavior.',extra)
  }else if(outputs>1){
   add('CM-SPI-003','Critical','Multiple SPI outputs drive this wire net.',extra)
  }else if(spi[0].line==='cs'&&inputs>1){
   add('CM-SPI-005','Review','Multiple SPI devices share chip-select. Verify that simultaneous selection is intentional and supported.',extra)
  }else if(!outputs||!inputs){
   const missingSelect=spi[0].line==='cs'&&terminals.length===1&&inputs>0
   add('CM-SPI-004',missingSelect?'Critical':'Unknown',
    'Verify a corresponding SPI '+spi[0].line.toUpperCase()+' endpoint on this wire net.',
    {...extra,verification:missingSelect?'deterministic':'unknown'})
  }
 }
}

function inspectSharedPwmTimers(nets,add){
 const timers=new Map()
 for(const net of nets)for(const pin of net.terminals||[]){
  if(!Array.isArray(pin.activeFunctions)||!pin.activeFunctions.includes('pwm'))continue
  const config=pin.pinCapabilities
  if(!config?.source||config.conflict||!config.pwmTimer||!config.pwmChannel)continue
  const key=JSON.stringify([pin.component,config.pwmTimer])
  if(!timers.has(key))timers.set(key,[])
  timers.get(key).push(pin)
 }
 for(const pins of timers.values()){
  if(pins.length<2)continue
  const seen=new Set(), frequencies=new Set()
  const extra={affected:[pins[0].component],terminals:pins,source:pins[0].pinCapabilities.source}
  let duplicate=false, unknown=false
  for(const pin of pins){
   const channel=pin.pinCapabilities.pwmChannel
   if(seen.has(channel))duplicate=true
   seen.add(channel)
   if(Number.isFinite(pin.frequencyHz)&&pin.frequencyHz>0)frequencies.add(pin.frequencyHz)
   else unknown=true
  }
  if(duplicate)add('CM-PWM-002','Review','Multiple wired pads share one documented PWM channel. Verify they are intended to mirror one waveform.',extra)
  if(frequencies.size>1)add('CM-PWM-003','Critical','Pads sharing a documented PWM timer request incompatible frequencies.',extra)
  else if(unknown)add('CM-PWM-003','Unknown','A shared PWM timer has a pad without a declared operating frequency.',{...extra,verification:'unknown'})
 }
}
// Generic topology-aware electrical safety rules. Unknowns remain findings; absence of a warning is not proof of safety.
function inspectElectricalSafety(circuit={}){
 const findings=[],loads=Array.isArray(circuit.loads)?circuit.loads:[],nets=Array.isArray(circuit.nets)?circuit.nets:Array.isArray(circuit.wires)?circuit.wires:[]
 const add=(rule,severity,message,extra={})=>{const verification=extra.verification||'deterministic';const classification=extra.classification||(verification==='unknown'?'missing-specification':extra.calculation?.method==='bracketed-conservative'?'conservative-estimate':extra.calculation?'calculated-risk':'deterministic-incompatibility');const consequence=extra.consequence||(severity==='Critical'?'Continuing with this condition may damage hardware or create an unsafe operating state.':severity==='Unknown'?'Safety cannot be established until the missing specification or operating evidence is supplied.':'This condition may cause unreliable operation and requires engineering review.');findings.push({rule,severity,message,verification,classification,affected:extra.affected||[],terminals:extra.terminals||[],source:extra.source||null,correction:extra.correction||null,recommendation:extra.recommendation||null,calculation:extra.calculation||null,consequence,missingComponent:extra.missingComponent||null})}
 for(const check of circuit.pullupInputChecks||[]){
  const {guidance:g,supply,ground,branches}=check
  if(!/^https:\/\//i.test(g?.source||'')||!Array.isArray(branches)||!branches.length||
   !Array.isArray(g.supplyRange)||g.supplyRange.length!==2||!g.supplyRange.every(Number.isFinite)||
   g.supplyRange[0]>g.supplyRange[1]||!Number.isFinite(g.highMaximumOffset)||g.highMaximumOffset<0)continue
  const extra={affected:[check.component],terminals:(check.pins||[]).map(pin=>({component:check.component,pin})),source:g.source}
  if(!check.powered||!check.commonReturn||!Number.isFinite(supply?.volts)||!Number.isFinite(ground?.volts)||
   !supply.reference||supply.reference!==ground.reference||branches.some(b=>!Number.isFinite(b.rail?.volts)||
    b.rail.reference!==ground.reference||!Number.isFinite(b.ohms)||b.ohms<=0)){
   add('CM-PULLUP-INPUT-001','Unknown','Pull-up input compatibility needs powered rails and a shared documented return.',{...extra,verification:'unknown'})
   continue
  }
  const vdd=supply.volts-ground.volts
  if(vdd<g.supplyRange[0]||vdd>g.supplyRange[1]){
   add('CM-PULLUP-INPUT-001','Unknown','The controller supply is outside the documented input guidance range.',{...extra,verification:'unknown'})
   continue
  }
  if(Number.isFinite(g.characterizationVoltage)&&Math.abs(vdd-g.characterizationVoltage)>1e-6){
   add('CM-PULLUP-INPUT-001','Unknown','The digital input guidance is characterized at a different supply voltage.',{...extra,verification:'unknown'})
   continue
  }
  const conductance=branches.reduce((sum,b)=>sum+1/b.ohms,0)
  const high=branches.reduce((sum,b)=>sum+(b.rail.volts-ground.volts)/b.ohms,0)/conductance
  if(high>vdd+g.highMaximumOffset+1e-9)
   add('CM-PULLUP-INPUT-001','Review','The documented bus pull-ups can raise this input above its digital high-voltage guidance.',{
    ...extra,correction:'Match the pull-up rail to the controller logic supply or use a suitable bidirectional level translator.',
    calculation:{method:'unloaded-pullup-estimate',highVolts:high,maximumVolts:vdd+g.highMaximumOffset,
     equivalentOhms:1/conductance,sources:branches.map(b=>b.source),
     condition:'Released open-drain bus, documented pull-ups only. Other drivers, leakage and rise time are not modeled.'}})
 }
 for(const check of circuit.boardSignalChecks||[]){
  const {guidance:g,signal,ground}=check
  if(g?.direction!=='input'||!/^https:\/\//i.test(g.source||'')||
   !Number.isFinite(g.highMinimum)||!Number.isFinite(g.highMaximum)||g.highMinimum>g.highMaximum)continue
  const extra={affected:[check.component],terminals:[{component:check.component,pin:check.pin}],source:g.source}
  if(!Number.isFinite(signal?.actualVoltage)||!Number.isFinite(ground?.volts)||
   !signal.reference||signal.reference!==ground.reference){
   add('CM-BOARD-SIGNAL-001','Unknown','Board input guidance needs a signal voltage and a common return.',{...extra,verification:'unknown'})
   continue
  }
  const volts=signal.actualVoltage-ground.volts,epsilon=1e-9
  if(volts>g.highMaximum+epsilon||(signal.logicState==='high'&&volts<g.highMinimum-epsilon))
   add('CM-BOARD-SIGNAL-001','Review','Input is outside the manufacturer’s documented high-level guidance.',{
    ...extra,classification:'operating-guidance-review',correction:'Check the board-level signal and translation requirements. This guidance is not an absolute rating.'})
 }
 const defaultBuses=new Map()
 for(const device of circuit.spiDevices||[])
  add('CM-SPI-007','Review',device.name+' has a wired SPI clock but no verified display chip-select connection.',
   {affected:[device.name],source:device.source,correction:'Connect the documented chip-select to a controller or verify its hardware bias.'})
 for(const device of circuit.i2cDevices||[]){
  const key=JSON.stringify([device.sda,device.scl,device.address]),prior=defaultBuses.get(key)
  if(prior)add('CM-I2C-002','Review',device.name+' may share a documented I2C address with '+prior.name+'.',{affected:[prior.name,device.name],source:device.source,correction:'Confirm the configured addresses and change one or isolate the buses.'})
  else defaultBuses.set(key,device)
 }
 for(const n of nets){const terms=n.terminals||n.connections||[],types=terms.map(t=>t.role||t.kind||'unknown'),sources=terms.filter(t=>['power-source','supply','output'].includes(t.role||t.kind)),grounds=terms.filter(t=>['ground','gnd'].includes(String(t.role||t.kind).toLowerCase()));if(sources.length>1&&new Set(sources.map(t=>t.voltage)).size>1)add('CM-POWER-001','Critical','Conflicting voltage sources share one electrical net.',{affected:terms.map(t=>t.component||t.id),terminals:terms});if(sources.length&&grounds.length)add('CM-POWER-002','Critical','Supply-to-ground short detected on one net.',{affected:terms.map(t=>t.component||t.id),terminals:terms});if(types.filter(x=>['output','power-source'].includes(x)).length>1&&!n.openDrain)add('CM-SIGNAL-001','Critical','Multiple driven outputs are connected together.',{affected:terms.map(t=>t.component||t.id),terminals:terms})}
 for(const l of loads){const name=l.name||l.id||'component',terms=Array.isArray(l.terminals)?l.terminals:[];const power=terms.filter(t=>['power','supply','vcc','vin'].includes(String(t.role||t.kind).toLowerCase())),ground=terms.filter(t=>['ground','gnd'].includes(String(t.role||t.kind).toLowerCase()));if(power.some(t=>t.required!==false&&!t.connected))add('CM-POWER-003','Critical',name+' has an unconnected mandatory power terminal.',{affected:[name],terminals:power,correction:'Connect to a documented compatible supply.'});if(power.length&&!ground.some(t=>t.connected))add('CM-POWER-004','Critical',name+' has no verified ground reference.',{affected:[name],terminals:ground,correction:'Connect the documented return/reference net.'});for(const t of terms){if(t.direction==='input'&&t.floating&&!t.pull) add('CM-SIGNAL-002','Review',name+' has a floating input without a documented bias.',{affected:[name],terminals:[t],correction:'Add the documented pull-up, pull-down or driven source.'});if(t.reserved&&t.connected)add('CM-GPIO-001','Critical',name+' connects to a reserved or unavailable terminal.',{affected:[name],terminals:[t]})}if(Number.isFinite(l.actualVoltage)&&Number.isFinite(l.minimumVoltage)&&l.actualVoltage<l.minimumVoltage)add('CM-VOLT-001','Critical',name+' is below its documented minimum operating voltage.',{affected:[name],terminals:power});if(Number.isFinite(l.actualVoltage)&&Number.isFinite(l.absoluteMaximum)&&l.actualVoltage>l.absoluteMaximum)add('CM-VOLT-002','Critical',name+' exceeds its documented absolute maximum voltage.',{affected:[name],terminals:power});if(Number.isFinite(l.actualCurrent)&&Number.isFinite(l.maxCurrent)&&l.actualCurrent>l.maxCurrent)add('CM-CURRENT-001','Critical',name+' exceeds its documented current capacity.',{affected:[name]});if(l.unknownElectrical)add('CM-COVERAGE-001','Unknown',name+' has unknown electrical ratings; compatibility is not established.',{affected:[name],verification:'unknown'})}
 // Compare each documented supply to its own return. A motor supply and a
 // logic supply may have different limits even on the same module.
 for(const l of loads){
  const evidence=l.electricalEvidence
  const dissipation=evidence?.packageDissipationLimits,operating=l.stressOperating||{}
  if(/^https:\/\//i.test(dissipation?.source||'')&&Number.isFinite(dissipation.absoluteMaximumW)&&
     dissipation.absoluteMaximumW>0&&Number.isFinite(operating.totalDissipationW)&&
     operating.totalDissipationW>dissipation.absoluteMaximumW+1e-12)
   add('CM-PACKAGE-THERMAL-003','Review','Declared dissipation exceeds the absolute package limit.',{
    affected:[l.name||l.id],source:dissipation.source,
    calculation:{dissipatedPowerW:operating.totalDissipationW,maximumW:dissipation.absoluteMaximumW},
    correction:'Reduce dissipation. The allowable power may be lower at elevated temperature.'})
  if(/^https:\/\//i.test(dissipation?.source||'')&&Number.isFinite(dissipation.maximumW)&&dissipation.maximumW>0&&
   Number.isFinite(dissipation.derateWPerC)&&dissipation.derateWPerC>=0&&
   Number.isFinite(dissipation.minimumAmbientC)&&Number.isFinite(dissipation.derateAboveC)&&Number.isFinite(dissipation.maximumAmbientC)&&
   Number.isFinite(operating.totalDissipationW)&&operating.totalDissipationW>=0&&Number.isFinite(operating.ambientC)){
   const {ambientC,totalDissipationW:dissipatedPowerW}=operating,extra={affected:[l.name||l.id],source:dissipation.source}
   if(ambientC<dissipation.minimumAmbientC||ambientC>dissipation.maximumAmbientC)
    add('CM-PACKAGE-THERMAL-001','Review','Ambient temperature is outside the documented package range.',{...extra,calculation:{ambientC}})
   else{
    const maximumW=dissipation.maximumW-Math.max(0,ambientC-dissipation.derateAboveC)*dissipation.derateWPerC
    if(dissipatedPowerW>maximumW+1e-12)add('CM-PACKAGE-THERMAL-002','Review','Declared package dissipation exceeds the temperature-derated limit.',{
     ...extra,calculation:{ambientC,dissipatedPowerW,maximumW},correction:'Reduce dissipation and verify the actual ambient and cooling conditions.'})
   }
  }
  if(evidence?.conflicts?.length)add('CM-EVIDENCE-001','Unknown','Conflicting manufacturer evidence requires review for '+(l.name||l.id)+'.',
   {affected:[l.name||l.id],verification:'unknown',correction:'Resolve the conflicting specifications before relying on the affected limits.'})
  if(evidence?.conflicts?.length)continue
  const findNet=pin=>nets.find(n=>(n.terminals||[]).some(t=>t.component===l.id&&t.pin===pin))
  const clock=evidence?.clockGuidance,hz=operating.cpuClockHz
  if(/^https:\/\//i.test(clock?.source||'')&&Number.isFinite(hz)&&hz>0&&Array.isArray(clock.grades)&&clock.grades.length){
   const rails=[...(clock.supplyIds||[]),...(clock.groundIds||[])].map(findNet)
   const supply=rails[0],ground=rails[clock.supplyIds?.length],reference=supply?.reference
   const consistent=reference&&rails.length>1&&rails.every(n=>n&&n.reference===reference&&Number.isFinite(n.actualVoltage))&&
    rails.slice(0,clock.supplyIds.length).every(n=>Math.abs(n.actualVoltage-supply.actualVoltage)<1e-9)&&
    rails.slice(clock.supplyIds.length).every(n=>Math.abs(n.actualVoltage-ground.actualVoltage)<1e-9)
   const extra={affected:[l.name||l.id],source:clock.source}
   if(!consistent)add('CM-CLOCK-001','Unknown','CPU clock needs consistent wired supply and return potentials.',{...extra,verification:'unknown'})
   else{
    const volts=supply.actualVoltage-ground.actualVoltage,grade=clock.grades.filter(g=>volts>=g.minimumV&&volts<=clock.maximumV).at(-1)
    if(grade&&hz>grade.maximumHz){
     const exceedsAll=hz>Math.max(...clock.grades.map(g=>g.maximumHz))
     add('CM-CLOCK-002',exceedsAll?'Critical':'Review','CPU clock exceeds the documented speed grade at this supply.',{
      ...extra,calculation:{volts,clockHz:hz,gradeMaximumHz:grade.maximumHz},
      correction:'Reduce the clock or check the manufacturer frequency-versus-voltage operating curve.'})
    }
   }
  }
  // Adjustable regulators float. Check differentials between their own pins,
  // without assuming a ground pin or a fixed output voltage.
  const adjustable=evidence?.adjustableRegulator
  if(/^https:\/\//i.test(adjustable?.source||'')){
   const input=findNet(adjustable.inputId),output=findNet(adjustable.outputId),adjust=findNet(adjustable.adjustId)
   const difference=(a,b)=>Number.isFinite(a?.actualVoltage)&&Number.isFinite(b?.actualVoltage)&&
    typeof a.reference==='string'&&a.reference&&a.reference===b.reference?a.actualVoltage-b.actualVoltage:null
   const headroom=difference(input,output),reference=difference(output,adjust)
   const extra={affected:[l.name||l.id],source:adjustable.source}
   if(headroom!==null&&headroom<adjustable.minimumCharacterizedHeadroom-1e-9)
    add('CM-ADJUSTABLE-001','Review','Input-to-output headroom is below the characterized regulator conditions.',{
     ...extra,calculation:{headroomV:headroom},correction:'Check dropout at the actual load and temperature.'})
   if(reference!==null&&(reference<adjustable.referenceMinimum-1e-9||reference>adjustable.referenceMaximum+1e-9))
    add('CM-ADJUSTABLE-002','Review','Output-to-adjust voltage is outside the characterized reference range.',{
     ...extra,calculation:{referenceV:reference},correction:'Check the feedback network, load and regulator operating mode.'})
   if((input&&output&&headroom===null)||(output&&adjust&&reference===null))
    add('CM-ADJUSTABLE-003','Unknown','Regulator differential voltages need consistent operating references.',{
     ...extra,verification:'unknown'})
  }
  const shunt=evidence?.shuntReference
  if(/^https:\/\//i.test(shunt?.source||'')){
   const cathode=findNet(shunt.cathodeId),anode=findNet(shunt.anodeId)
   const current=l.stressOperating?.shuntCathodeCurrentA
   const extra={affected:[l.name||l.id],source:shunt.source}
   if(cathode&&anode&&Number.isFinite(current)){
    if(current>shunt.maximumCathodeA+1e-12||current<0)
     add('CM-SHUNT-001','Review','Declared shunt current is outside the continuous operating range.',{
      ...extra,calculation:{currentA:current},correction:'Check the series resistor, load current and device dissipation.'})
    else if(l.stressOperating?.shuntRegulating===true&&current<shunt.minimumCathodeA-1e-12)
     add('CM-SHUNT-002','Review','Declared cathode current is below the regulation requirement.',{
      ...extra,calculation:{currentA:current},correction:'Check current available after the load is supplied.'})
   }
   if(Number.isFinite(cathode?.actualVoltage)&&Number.isFinite(anode?.actualVoltage)&&
    cathode.reference&&cathode.reference===anode.reference&&cathode.actualVoltage-anode.actualVoltage>shunt.maximumOperatingV+1e-9)
    add('CM-SHUNT-003','Review','Shunt voltage exceeds the recommended operating range.',{
     ...extra,calculation:{volts:cathode.actualVoltage-anode.actualVoltage}})
  }
  // A documented bridge output must never be shorted to its return or its other output.
  const bridge=evidence?.speakerOutput
  if(typeof bridge?.source==='string'&&bridge.source.toLowerCase().startsWith('https://')&&Array.isArray(bridge.positiveIds)&&Array.isArray(bridge.negativeIds)&&Array.isArray(bridge.groundIds)){
   const positive=bridge.positiveIds.map(findNet).filter(Boolean),negative=bridge.negativeIds.map(findNet).filter(Boolean)
   const grounds=bridge.groundIds.map(findNet).filter(Boolean)
   const grounded=[...positive,...negative].filter(net=>grounds.includes(net)||
    (net.terminals||[]).some(t=>['ground','gnd'].includes(String(t.role||t.kind).toLowerCase())))
   const shorted=positive.filter(net=>negative.includes(net))
   const extra={affected:[l.name||l.id],source:bridge.source}
   if(grounded.length)add('CM-AUDIO-001','Critical','A bridge speaker output is connected to ground.',{
    ...extra,terminals:grounded.flatMap(net=>net.terminals||[]),correction:'Connect the speaker between the two bridge outputs, with neither side grounded.'})
   if(shorted.length)add('CM-AUDIO-002','Critical','The two bridge speaker outputs are shorted together.',{
    ...extra,terminals:shorted.flatMap(net=>net.terminals||[]),correction:'Remove the direct short between the bridge outputs.'})
  }
  for(const limit of evidence?.terminalVoltageLimits||[]){
   if(!/^https:\/\//i.test(limit.source||'')||!Number.isFinite(limit.maximum)||
      (limit.minimum!==undefined&&(!Number.isFinite(limit.minimum)||limit.minimum>limit.maximum)))continue
   const positive=findNet(limit.positiveId),negative=findNet(limit.negativeId)
   if(!positive&&!negative)continue
   const extra={affected:[l.name||l.id],source:limit.source,terminals:[...(positive?.terminals||[]),...(negative?.terminals||[])]}
   if(!positive||!negative||!Number.isFinite(positive.actualVoltage)||!Number.isFinite(negative.actualVoltage)||
      !positive.reference||positive.reference!==negative.reference){
    add('CM-DEVICE-VOLT-001','Unknown','Device terminal voltage needs consistent operating potentials.',{...extra,verification:'unknown'})
    continue
   }
   const volts=positive.actualVoltage-negative.actualVoltage
   if(volts>limit.maximum+1e-9||(Number.isFinite(limit.minimum)&&volts<limit.minimum-1e-9))
    add('CM-DEVICE-VOLT-002','Critical','Device terminal voltage exceeds a documented absolute limit.',{
     ...extra,calculation:{volts,minimum:limit.minimum??null,maximum:limit.maximum},
     correction:'Check the voltage between the documented terminals before powering the device.'})
  }
  const boardPath=evidence?.boardPowerPath
  if(/^https:\/\//i.test(boardPath?.source||'')){
   for(const shunt of boardPath.shunts||[]){
    if(!/^https:\/\//i.test(shunt.source||'')||!Array.isArray(shunt.terminalIds)||shunt.terminalIds.length!==2)continue
    const [a,b]=shunt.terminalIds.map(findNet)
    if(a&&a===b)add('CM-BOARD-SHUNT-001','Review','The current-sense shunt is bypassed by a direct connection.',{
     affected:[l.name||l.id],source:shunt.source,terminals:shunt.terminalIds.map(pin=>({component:l.id,pin})),
     correction:'Route the measured current through the shunt and keep its two terminals on separate nets.'})
   }
   for(const limit of boardPath.fixedInterfaceLimits||[]){
    if(!/^https:\/\//i.test(limit.source||'')||![limit.minimumV,limit.maximumV].every(Number.isFinite)||
       limit.minimumV>=limit.maximumV)continue
    const signal=findNet(limit.signalId),ground=findNet(limit.groundId)
    if(!signal)continue
    const extra={affected:[l.name||l.id],source:limit.source,terminals:[...(signal.terminals||[]),...(ground?.terminals||[])]}
    if(!ground||!Number.isFinite(signal.actualVoltage)||!Number.isFinite(ground.actualVoltage)||
       !signal.reference||signal.reference!==ground.reference){
     add('CM-BOARD-FIXED-001','Unknown','Board pin limits need signal and return voltages on a common reference.',
      {...extra,verification:'unknown'})
     continue
    }
    const voltage=signal.actualVoltage-ground.actualVoltage
    if(voltage<limit.minimumV-1e-9||voltage>limit.maximumV+1e-9)
     add('CM-BOARD-FIXED-002',limit.railBasis?'Review':'Critical',limit.railBasis?
      'Board pin voltage exceeds the absolute limit estimated from the external return.':
      'Board pin voltage exceeds the documented absolute limit.',{
      ...extra,calculation:{voltageV:voltage,minimumV:limit.minimumV,maximumV:limit.maximumV,
       diePin:limit.dieSignal,...(limit.railBasis?{basis:limit.railBasis}:{})},
      correction:'Check the signal level, pin direction and current before powering the board.'})
   }
   // Direct die connections inherit rail-relative limits. Shifted or
   // diode-isolated paths require separate analysis.
   for(const limit of boardPath.directInterfaceLimits||[]){
    if(!String(limit.source||'').startsWith('https://')||![limit.minimumOffsetV,limit.maximumOffsetV].every(Number.isFinite))continue
    // The ADC validator owns these pins and applies the traced rail basis.
    if(l.electricalEvidence?.adcInputs?.pinIds?.includes(limit.signalId))continue
    const signal=findNet(limit.signalId),supply=findNet(limit.supplyId),ground=findNet(limit.groundId)
    if(!signal)continue
    const extra={affected:[l.name||l.id],source:limit.source,terminals:[...(signal.terminals||[]),...(supply?.terminals||[]),...(ground?.terminals||[])]}
    const known=n=>n&&Number.isFinite(n.actualVoltage)&&typeof n.reference==='string'&&n.reference
    if(!known(signal)||!known(supply)||!known(ground)||signal.reference!==supply.reference||signal.reference!==ground.reference){
     add('CM-BOARD-DIRECT-001','Unknown','Direct board interface limits need the signal and actual I/O supply on a common reference.',
      {...extra,verification:'unknown'})
     continue
    }
    const signalV=signal.actualVoltage-ground.actualVoltage,supplyV=supply.actualVoltage-ground.actualVoltage
    const maximumV=supplyV+limit.maximumOffsetV
    if(supplyV>=0&&(signalV<limit.minimumOffsetV-1e-9||signalV>maximumV+1e-9))
     add('CM-BOARD-DIRECT-002',limit.railBasis?'Review':'Critical',limit.railBasis?
      'A board signal exceeds the internal interface limit estimated from the external rails.':
      'A direct board signal exceeds the internal device interface absolute limit.',{
      ...extra,calculation:{signalV,ioSupplyV:supplyV,minimumV:limit.minimumOffsetV,maximumV,diePin:limit.dieSignal,
       ...(limit.railBasis?{basis:limit.railBasis}:{})},
      correction:limit.railBasis?'Check the internal rail voltage and ferrite voltage drops before powering the device. Use a compatible signal level.':
       'Use a compatible signal level and check power sequencing. The connector is directly wired to the internal device.'})
    else if(supplyV>=0&&Array.isArray(limit.operatingOffsetsV)&&limit.operatingOffsetsV.length===2&&
      limit.operatingOffsetsV.every(Number.isFinite)&&/^https:\/\//i.test(limit.operatingSource||'')){
     const [low,high]=limit.operatingOffsetsV,upper=supplyV+high
     if(signalV<low-1e-9||signalV>upper+1e-9)
      add('CM-BOARD-DIRECT-003','Review','A board signal is outside the documented operating input range.',{
       ...extra,source:limit.operatingSource,calculation:{signalV,ioSupplyV:supplyV,minimumV:low,maximumV:upper,
        ...(limit.railBasis?{basis:limit.railBasis}:{})},
       correction:'Keep the input within the operating range. Check the internal rail voltage and signal transients.'})
    }
   }
   const channels=(boardPath.signalChannels||[]).map(c=>({...c,net:findNet(c.externalId)})).filter(c=>c.net)
   const rails=boardPath.regulatorLimits?['inputId','outputId','groundId'].map(k=>findNet(boardPath.regulatorLimits[k])).filter(Boolean):[]
   for(const c of channels)if(rails.includes(c.net))add('CM-BOARD-SIGNAL-002','Review',
    'A documented board signal is wired directly to a power rail.',{affected:[l.name||l.id],source:boardPath.source,
     terminals:[{component:l.id,pin:c.externalId}],correction:'Remove the direct rail connection and check the required signal pull-up and bus wiring.'})
   for(let i=0;i<channels.length;i++)for(let j=i+1;j<channels.length;j++)if(channels[i].net===channels[j].net)
    add('CM-BOARD-SIGNAL-003','Review','Separate documented board signals are connected together.',{
     affected:[l.name||l.id],source:boardPath.source,terminals:[channels[i],channels[j]].map(c=>({component:l.id,pin:c.externalId})),
     correction:'Keep the clock and data signals on separate nets.'})
  }
  const regulator=boardPath?.regulatorLimits
  if(/^https:\/\//i.test(regulator?.source||'')){
   const input=findNet(regulator.inputId),output=findNet(regulator.outputId),ground=findNet(regulator.groundId)
   const potential=n=>n&&Number.isFinite(n.actualVoltage)&&typeof n.reference==='string'&&n.reference?n:null
   const vin=potential(input),vout=potential(output),gnd=potential(ground)
   const operating=l.stressOperating||{},current=operating.regulatorOutputCurrentA
   const extra={affected:[l.name||l.id],source:regulator.source,terminals:[...(input?.terminals||[]),...(output?.terminals||[]),...(ground?.terminals||[])]}
   // Internal loads share the traced regulator output. A nominal set point is
   // a design estimate, while a measured/declared output is an operating value.
   for(const load of regulator.internalSupplyRequirements||[]){
    if(!/^https:\/\//i.test(load.source||'')||!Number.isFinite(load.minimumV)||!Number.isFinite(load.maximumV)||
       load.minimumV<0||load.maximumV<load.minimumV)continue
    const actual=vout&&gnd&&vout.reference===gnd.reference?vout.actualVoltage-gnd.actualVoltage:null
    const voltage=actual??regulator.nominalOutputV
    if(Number.isFinite(voltage)&&(voltage<load.minimumV-1e-9||voltage>load.maximumV+1e-9))
     add('CM-INTERNAL-RAIL-001','Review',actual===null?'The regulator nominal output is outside an internal device supply range.':
      'The declared regulator output is outside an internal device supply range.',{
      ...extra,source:load.source,calculation:{voltageV:voltage,minimumV:load.minimumV,maximumV:load.maximumV,
       basis:actual===null?'nominal-setpoint':'declared-output',part:load.part},
      correction:'Check the actual internal supply and regulator tolerances against the device operating range.'})
   }
   const boardOutput=regulator.externalOutputGuidance,external=operating.boardExternalOutputCurrentA
   // External board load is distinct from the total IC output current.
   if(/^https:\/\//i.test(boardOutput?.source||'')&&Number.isFinite(boardOutput.maximumA)&&boardOutput.maximumA>0&&
      Number.isFinite(external)&&external>=0&&external>boardOutput.maximumA+1e-9)
    add('CM-BOARD-OUTPUT-001','Review','Declared external load exceeds the board output guidance.',{
     ...extra,source:boardOutput.source,calculation:{externalCurrentA:external,maximumA:boardOutput.maximumA},
     correction:'Reduce the external load or use a suitable separate supply. Check total regulator current and thermal headroom.'})
   const cap=regulator.outputCapacitorGuidance,capacitors=regulator.outputCapacitors
   if(/^https:\/\//i.test(cap?.source||'')&&Number.isFinite(cap.minimumF)&&cap.minimumF>0&&Array.isArray(capacitors)){
    const nominal=capacitors.reduce((sum,c)=>sum+(Number.isFinite(c.capacitanceF)&&c.capacitanceF>0?c.capacitanceF:0),0)
    const unknown=capacitors.some(c=>!Number.isFinite(c.capacitanceF)||c.capacitanceF<=0)
    if(unknown)add('CM-REGULATOR-005','Unknown','A regulator output capacitor has an unknown value.',{...extra,source:cap.source,verification:'unknown'})
    else if(nominal+1e-15<cap.minimumF)add('CM-REGULATOR-005','Review','Documented regulator output capacitance is below the stability guidance.',{
     ...extra,source:cap.source,calculation:{nominalF:nominal,minimumF:cap.minimumF},
     correction:'Review the output capacitor, effective capacitance and ESR against the regulator datasheet.'})
   }
   if(Number.isFinite(current)&&current>=0&&current>regulator.outputCurrentMaximumA+1e-9)
    add('CM-REGULATOR-001','Review','Declared regulator output current exceeds the IC rating.',{...extra,calculation:{current,maximum:regulator.outputCurrentMaximumA}})
   if(vin&&gnd&&vin.reference===gnd.reference){
    const volts=vin.actualVoltage-gnd.actualVoltage
    if(volts<regulator.inputMinimumV||volts>regulator.inputMaximumV)
     add('CM-REGULATOR-002','Review','Regulator input is outside the documented operating range.',{...extra,calculation:{volts}})
    if(Number.isFinite(current)&&Math.abs(current-0.15)<1e-9&&volts<regulator.nominalOutputV+regulator.dropoutMaximumAt150mAV)
     add('CM-REGULATOR-003','Review','Input headroom is below the datasheet maximum dropout at 150 mA.',{...extra,
      calculation:{inputV:volts,nominalOutputV:regulator.nominalOutputV,dropoutV:regulator.dropoutMaximumAt150mAV},
      correction:'Check the actual output and input margin under load. Dropout depends on current and temperature.'})
   }
   const groundCurrent=operating.regulatorGroundCurrentA,theta=operating.regulatorThermalResistanceCPerW,ambient=operating.ambientC
   if(vin&&vout&&gnd&&vin.reference===vout.reference&&vin.reference===gnd.reference&&
      Number.isFinite(current)&&current>=0&&Number.isFinite(groundCurrent)&&groundCurrent>=0&&
      Number.isFinite(theta)&&theta>0&&Number.isFinite(ambient)&&typeof operating.regulatorThermalCondition==='string'&&operating.regulatorThermalCondition.trim()){
    const inputV=vin.actualVoltage-gnd.actualVoltage,outputV=vout.actualVoltage-gnd.actualVoltage
    if(inputV>=outputV&&outputV>=0){
     const watts=current*(inputV-outputV)+inputV*groundCurrent,junctionC=ambient+watts*theta
     if(junctionC>regulator.junctionMaximumC+1e-9)add('CM-REGULATOR-004','Review','Estimated regulator junction temperature exceeds its rating.',{
      ...extra,source:regulator.thermalSource,calculation:{watts,junctionC,maximumC:regulator.junctionMaximumC},
      correction:'Check the declared thermal resistance against the actual PCB and ambient conditions.'})
    }
   }
  }
  if(/^https:\/\//i.test(boardPath?.source||''))for(const group of boardPath.isolated||[]){
   const connected=group.map(pin=>({pin,net:findNet(pin)})).filter(p=>p.net)
   if(new Set(connected.map(p=>p.net)).size<connected.length)
    add('CM-BOARD-RAIL-001','Critical','Separate documented board power rails are shorted together.',{
     affected:[l.name||l.id],source:boardPath.source,terminals:connected.map(p=>({component:l.id,pin:p.pin})),
     correction:'Separate the board supply, regulated output and ground according to the manufacturer PCB.'})
  }
  const required=evidence?.requiredConnections
  if(/^https:\/\//i.test(required?.source||'')&&Array.isArray(required.pinIds)){
   const touched=nets.some(n=>(n.terminals||[]).some(t=>t.component===l.id))
   const missing=required.pinIds.filter(pin=>!findNet(pin))
   if(touched&&missing.length)add('CM-PIN-SUPPLY-001','Review','Documented supply or ground pins are not wired.',{
    affected:[l.name||l.id],terminals:missing.map(pin=>({component:l.id,pin})),source:required.source,
    correction:'Connect each required supply and ground pin according to the device datasheet.'})
  }
  for(const relation of evidence?.railRelations||[]){
   if(!/^https:\/\//i.test(relation.source||'')||!Number.isFinite(relation.maximumDifferenceV)||relation.maximumDifferenceV<0)continue
   const read=ids=>{
    const group=[...new Set((ids||[]).map(findNet).filter(Boolean))],first=group[0]
    return first&&group.every(n=>Number.isFinite(n.actualVoltage)&&n.reference&&n.reference===first.reference&&n.actualVoltage===first.actualVoltage)?first:null
   }
   const left=read(relation.leftIds),right=read(relation.rightIds)
   if(!left||!right||left.reference!==right.reference)continue
   if(Math.abs(left.actualVoltage-right.actualVoltage)>relation.maximumDifferenceV+1e-9)
    add('CM-RAIL-DIFF-001','Review','Documented supply rails differ by more than '+relation.maximumDifferenceV+' V.',{
     affected:[l.name||l.id],terminals:[...(left.terminals||[]),...(right.terminals||[])],source:relation.source,
     correction:'Check the analog supply connection and filtering against the device datasheet.'})
  }
  for(const order of evidence?.railOrderings||[]){
   if(!/^https:\/\//i.test(order.source||''))continue
   const read=ids=>{
    const group=[...new Set((ids||[]).map(findNet).filter(Boolean))],first=group[0]
    return first&&group.every(n=>Number.isFinite(n.actualVoltage)&&n.reference&&n.reference===first.reference&&n.actualVoltage===first.actualVoltage)?first:null
   }
   const lower=read(order.lowerIds),upper=read(order.upperIds)
   if(lower&&upper&&lower.reference===upper.reference&&upper.actualVoltage<lower.actualVoltage-1e-9)
    add('CM-RAIL-ORDER-001','Review','The motor supply is below the documented logic-supply minimum for this driver.',{
     affected:[l.name||l.id],source:order.source,terminals:[...lower.terminals,...upper.terminals],
     correction:'Check the motor supply against the logic supply and the driver datasheet.'})
  }
  const motor=evidence?.motorDriverGuidance
  if(/^https:\/\//i.test(motor?.source||'')&&Array.isArray(motor.outputPairs)&&
     Number.isFinite(motor.continuousA)&&motor.continuousA>0&&Number.isFinite(motor.nonrepetitivePeakA)&&motor.nonrepetitivePeakA>=motor.continuousA){
   for(const pair of motor.outputPairs){
    const a=findNet(pair[0]),b=findNet(pair[1]);if(!a||!b||a===b)continue
    for(const peer of loads.filter(p=>p!==l&&p.stressRatings?.kind==='motor')){
     const pins=n=>(n.terminals||[]).filter(t=>t.component===peer.id).map(t=>t.pin)
     if(pins(a).length!==1||pins(b).length!==1||pins(a)[0]===pins(b)[0])continue
     const operating=peer.stressOperating||{}
     for(const mode of ['running','startup','stall']){
      const current=operating[mode+'CurrentA'];if(!Number.isFinite(current)||current<0||current<=motor.continuousA)continue
      const overPeak=current>motor.nonrepetitivePeakA
      add('CM-DRIVER-CURRENT-001',overPeak?'Critical':'Review',
       overPeak?'Declared motor current exceeds the driver nonrepetitive peak rating.':
        'Declared motor current exceeds the continuous rating; pulse duration, repetition and cooling need review.',{
        affected:[l.name||l.id,peer.name||peer.id],source:motor.source,terminals:[...a.terminals,...b.terminals],
        calculation:{mode,currentA:current,continuousA:motor.continuousA,nonrepetitivePeakA:motor.nonrepetitivePeakA,
         nonrepetitiveDurationS:motor.nonrepetitiveDurationS},
        correction:'Check startup and stall duration, repetition and thermal conditions, or select a higher-rated driver.'})
     }
    }
   }
  }
  for(const pair of evidence?.separateRails||[]){
   if(!pair.source)continue
   const logic=(pair.logicIds||[]).map(findNet).filter(Boolean)
   const load=(pair.loadIds||[]).map(findNet).filter(Boolean)
   const shared=logic.find(net=>load.includes(net))
   if(shared)add('CM-RAIL-002','Review','Logic and load supply rails are joined. Verify that the shared supply is compatible with both.',
    {affected:[l.name||l.id],source:pair.source,terminals:shared.terminals,
     correction:'Keep the load supply separate when its voltage or current requirements differ from the logic supply.'})
  }
  for(const rail of evidence?.supplyRails||[]){
   if(!rail.source||!Number.isFinite(rail.minimum)||!Number.isFinite(rail.maximum)||rail.minimum>rail.maximum)continue
   const supplies=[...new Set((rail.pinIds||[]).map(findNet).filter(Boolean))]
   for(const supply of supplies){
   const returns=(rail.groundIds||[]).map(findNet).filter(Boolean)
   const ground=returns.find(n=>n.reference&&n.reference===supply.reference&&Number.isFinite(n.actualVoltage))
   const extra={affected:[l.name||l.id],source:rail.source,terminals:supply.terminals}
   if(!ground||!Number.isFinite(supply.actualVoltage)){
    add('CM-RAIL-001','Unknown','Supply voltage requires a documented operating value and a common return reference.',
     {...extra,verification:'unknown'})
   }else{
    const volts=supply.actualVoltage-ground.actualVoltage
    if(volts<rail.minimum||volts>rail.maximum)
     add('CM-RAIL-001','Review','Supply is outside the documented operating range of '+rail.minimum+'–'+rail.maximum+' V.',
      {...extra,correction:'Check the supply and its return against the manufacturer guide.'})
   }
   }
  }
 }
 // Differential sense inputs can monitor a bus separate from the IC supply.
 for(const l of loads){
  const d=l.electricalEvidence?.differentialInputs
  if(!d?.source||l.electricalEvidence.conflicts?.length||
    ![d.positiveId,d.negativeId,d.groundId].every(Boolean))continue
  const bounds=[d.commonModeMinimum,d.commonModeMaximum,d.absolutePinMinimum,d.absolutePinMaximum,d.absoluteDifferentialMaximum]
  if(!bounds.every(Number.isFinite)||d.commonModeMinimum>d.commonModeMaximum||
     d.absolutePinMinimum>d.absolutePinMaximum||d.absoluteDifferentialMaximum<0)continue
  const find=pin=>nets.find(n=>(n.terminals||[]).some(t=>t.component===l.id&&t.pin===pin))
  const findGroup=(ids,fallback)=>{
   const groups=[...new Set((ids||[fallback]).map(find).filter(Boolean))]
   const first=groups[0]
   return {connected:groups.length>0,net:groups.every(n=>Number.isFinite(n.actualVoltage)&&
    n.reference===first.reference&&Math.abs(n.actualVoltage-first.actualVoltage)<1e-9)?first:null}
  }
  const positive=findGroup(d.positiveIds,d.positiveId),negative=findGroup(d.negativeIds,d.negativeId)
  const pos=positive.net,neg=negative.net,ground=findGroup(d.groundIds,d.groundId).net
  if(!positive.connected&&!negative.connected)continue
  const extra={affected:[l.name||l.id],source:d.source,terminals:[...(pos?.terminals||[]),...(neg?.terminals||[])]}
  if(![pos,neg,ground].every(n=>n&&Number.isFinite(n.actualVoltage)&&typeof n.reference==='string'&&n.reference&&n.reference===ground?.reference)){
   add('CM-SENSE-001','Unknown','Sense input voltages require both inputs and a common documented return.',{...extra,verification:'unknown'})
   continue
  }
  const p=pos.actualVoltage-ground.actualVoltage,m=neg.actualVoltage-ground.actualVoltage,cm=(p+m)/2,eps=1e-9
  if(p<d.absolutePinMinimum-eps||p>d.absolutePinMaximum+eps||m<d.absolutePinMinimum-eps||m>d.absolutePinMaximum+eps||
     Math.abs(p-m)>d.absoluteDifferentialMaximum+eps)
   add('CM-SENSE-002','Critical','Sense inputs exceed a documented absolute voltage limit.',extra)
  if(cm<d.commonModeMinimum-eps||cm>d.commonModeMaximum+eps)
   add('CM-SENSE-003','Review','Sense common-mode voltage is outside the documented operating range.',
    {...extra,source:d.commonModeSource||d.source})
 }
 // CMOS thresholds are only evaluated at documented supply test points.
 for(const l of loads){
  const e=l.electricalEvidence,g=e?.logicInputGuidance
  if(!g?.source||e.conflicts?.length||!Array.isArray(g.pinIds))continue
  const find=pin=>nets.find(n=>(n.terminals||[]).some(t=>t.component===l.id&&t.pin===pin))
  const supply=find(g.supplyId),ground=find(g.groundId),eps=1e-9
  for(const id of g.pinIds){
   const input=find(id);if(!input?.terminals?.length)continue
   const extra={affected:[l.name||l.id],terminals:input.terminals,source:g.source}
   if(![input,supply,ground].every(n=>Number.isFinite(n?.actualVoltage)&&typeof n.reference==='string'&&n.reference&&n.reference===input.reference)||
    supply.actualVoltage<=ground.actualVoltage){
    add('CM-LOGIC-006','Unknown','Logic input review needs the signal and supply on one voltage reference.',{...extra,verification:'unknown'});continue
   }
   const v=input.actualVoltage-ground.actualVoltage,rail=supply.actualVoltage-ground.actualVoltage
   if(v< -eps||v>rail+eps)add('CM-LOGIC-004','Review','Logic input is outside the recommended supply rails. Check clamp current and level translation.',extra)
   const point=g.thresholds?.find(p=>Math.abs(p.supplyV-rail)<eps)
   if(!point&&g.thresholdKind==='schmitt'&&(input.logicState==='high'||input.logicState==='low'))
    add('CM-LOGIC-006','Unknown','Schmitt switching thresholds are not verified for this supply and temperature.',{
     ...extra,verification:'unknown'})
   if(point&&((input.logicState==='high'&&v<point.highMin-eps)||(input.logicState==='low'&&v>point.lowMax+eps)))
    add('CM-LOGIC-005','Review',g.thresholdKind==='schmitt'?
     'Declared logic state does not guarantee the Schmitt transition at this supply.':'Declared logic state does not meet the documented input threshold at this supply.',extra)
  }
 }
   // Absolute input limits referenced to a separately wired I/O rail.
   for(const l of loads){
    const e=l.electricalEvidence,b=e?.relativeInputLimits
    if(typeof b?.source!=='string'||!b.source.startsWith('https://')||e.conflicts?.length||!Array.isArray(b.pinIds)||
       !Array.isArray(b.groundIds)||![b.minimumOffset,b.maximumOffset].every(Number.isFinite))continue
    const find=pin=>nets.find(n=>(n.terminals||[]).some(t=>t.component===l.id&&t.pin===pin))
    const supply=find(b.supplyId),grounds=b.groundIds.map(find).filter(Boolean),ground=grounds[0]
    for(const pin of b.pinIds){
     const input=find(pin);if(!input)continue
     const extra={affected:[l.name||l.id],terminals:input.terminals,source:b.source}
     const known=n=>Number.isFinite(n?.actualVoltage)&&typeof n.reference==='string'&&n.reference&&n.reference===input.reference
     if(![input,supply,ground,...grounds].every(known)||grounds.some(n=>n.actualVoltage!==ground.actualVoltage)){
      add('CM-INPUT-REL-001','Unknown','Input absolute limits require consistent signal, I/O supply and ground potentials.',
       {...extra,verification:'unknown'});continue
     }
     const v=input.actualVoltage-ground.actualVoltage,rail=supply.actualVoltage-ground.actualVoltage,eps=1e-9
     if(v<b.minimumOffset-eps||v>rail+b.maximumOffset+eps)
      add('CM-INPUT-REL-001','Critical','Input exceeds its documented supply-relative absolute voltage limit.',
       {...extra,correction:'Check the actual I/O supply and use appropriate level translation.'})
    }
   }
   // Each amplifier has independent inputs. Use actual supply potentials and a
 // common reference; nominal supplies and unwired inputs are insufficient.
 for(const l of loads){
  const e=l.electricalEvidence,a=e?.amplifierInputs
  if(!a||(e.conflicts?.length&&!a.independentOfConflictingFields)||!a.operatingSource||!a.absoluteSource||!Array.isArray(a.channels)||
   ![a.commonModeMinOffset,a.commonModeMaxOffset,a.absoluteMinOffset,a.absoluteMaximumV,a.differentialMaximumV].every(Number.isFinite))continue
  const find=pin=>nets.find(n=>(n.terminals||[]).some(t=>t.component===l.id&&t.pin===pin))
  const high=find(a.positiveSupplyId),low=find(a.negativeSupplyId)
  for(const channel of a.channels){
   if(!channel.positiveId||!channel.negativeId)continue
   const pos=find(channel.positiveId),neg=find(channel.negativeId)
   if(!pos&&!neg)continue
   const extra={affected:[l.name||l.id],terminals:[...(pos?.terminals||[]),...(neg?.terminals||[])]}
   const known=n=>n&&Number.isFinite(n.actualVoltage)&&typeof n.reference==='string'&&n.reference&&n.reference===low?.reference
   if(!known(low)){
    add('CM-AMP-001','Unknown','Amplifier input limits need a documented common voltage reference.',{...extra,source:a.operatingSource,verification:'unknown'});continue
   }
   const eps=1e-9,inputs=[pos,neg].filter(known).map(n=>n.actualVoltage-low.actualVoltage)
   const knownSpan=known(high)&&high.actualVoltage>low.actualVoltage?high.actualVoltage-low.actualVoltage:null
   const absoluteMax=Number.isFinite(a.absoluteMaxFromSupplyOffset)&&knownSpan!==null
    ?knownSpan+a.absoluteMaxFromSupplyOffset:a.absoluteMaximumV
   const differentialMax=Number.isFinite(a.differentialFromSupplyOffset)&&knownSpan!==null
    ?knownSpan+a.differentialFromSupplyOffset:a.differentialMaximumV
   if(inputs.some(v=>v<a.absoluteMinOffset-eps||v>absoluteMax+eps)||
    (inputs.length===2&&Math.abs(inputs[0]-inputs[1])>differentialMax+eps))
    add('CM-AMP-002','Critical','Amplifier input exceeds a documented absolute voltage limit.',{...extra,source:a.absoluteSource,
     correction:'Limit the input voltage before powering the circuit.'})
   if(!known(high)||!known(pos)||!known(neg)||high.actualVoltage<=low.actualVoltage){
    add('CM-AMP-001','Unknown','Common-mode review needs both inputs and the actual supply rails on one reference.',
     {...extra,source:a.operatingSource,verification:'unknown'});continue
   }
   const common=(inputs[0]+inputs[1])/2,span=high.actualVoltage-low.actualVoltage
   if(Number.isFinite(a.commonModeSupplyV)&&Math.abs(span-a.commonModeSupplyV)>eps){
    add('CM-AMP-001','Unknown','Common-mode limits are characterized at a different supply voltage.',
     {...extra,source:a.operatingSource,verification:'unknown'});continue
   }
   // Comparator documentation permits one input up to VCC when the other
   // remains in range. An average alone can conceal two out-of-range inputs.
   const outside=a.oneInputInRange===true
    ? inputs.some(v=>v<a.commonModeMinOffset-eps||v>span+eps)||
      !inputs.some(v=>v>=a.commonModeMinOffset-eps&&v<=span+a.commonModeMaxOffset+eps)
    : a.eachInputInRange===true?inputs.some(v=>v<a.commonModeMinOffset-eps||v>span+a.commonModeMaxOffset+eps):
      common<a.commonModeMinOffset-eps||common>span+a.commonModeMaxOffset+eps
   if(outside)
    add('CM-AMP-003','Review','Amplifier common-mode voltage is outside the documented operating range.',
     {...extra,source:a.operatingSource,correction:'Check the input common-mode voltage against the actual supply rails.'})
  }
 }
 // ADC input limits are relative to the actual supply and return, never
 // the nominal board voltage or the programmed gain/full-scale setting.
 for(const l of loads){
  const bounds=l.electricalEvidence?.adcInputs
  if(!bounds?.source||l.electricalEvidence.conflicts?.length||!Array.isArray(bounds.pinIds))continue
  const offsets=[bounds.operatingMinOffset,bounds.operatingMaxOffset,bounds.absoluteMinOffset,bounds.absoluteMaxOffset]
  if(!offsets.every(Number.isFinite))continue
  const find=pin=>nets.find(n=>(n.terminals||[]).some(t=>t.component===l.id&&t.pin===pin))
  const supply=find(bounds.supplyId),ground=find(bounds.groundId),absoluteSupply=bounds.absoluteSupplyId?find(bounds.absoluteSupplyId):supply
  for(const pin of bounds.pinIds){
   const signal=find(pin)
   if(!signal)continue
   const traced=l.electricalEvidence?.boardPowerPath?.directInterfaceLimits?.find(p=>p.signalId===pin&&
    p.supplyId===bounds.supplyId&&p.groundId===bounds.groundId&&/^https:\/\//i.test(p.source||''))
   const estimated=traced?.railBasis==='external-series-ferrites'
   const extra={affected:[l.name||l.id],terminals:signal.terminals,source:bounds.source}
   const values=[signal,supply,ground,absoluteSupply]
   if(!values.every(n=>n&&Number.isFinite(n.actualVoltage)&&typeof n.reference==='string'&&n.reference)||
      !values.every(n=>n.reference===signal.reference)||supply.actualVoltage<=ground.actualVoltage){
    add('CM-ADC-003','Unknown','ADC input limits require consistent operating voltages for the signal, supply and ground.',{...extra,verification:'unknown'})
    continue
   }
   const input=signal.actualVoltage-ground.actualVoltage,rail=supply.actualVoltage-ground.actualVoltage,epsilon=1e-9
   const min=bounds.absoluteMinOffset,max=absoluteSupply.actualVoltage-ground.actualVoltage+bounds.absoluteMaxOffset
   if(input<min-epsilon||input>max+epsilon)
    add('CM-ADC-004',estimated?'Review':'Critical',estimated?
     'ADC input exceeds the absolute limit estimated from external rails.':
     'ADC input exceeds the documented absolute voltage limits.',{
     ...extra,...(estimated?{classification:'calculated-risk',calculation:{inputV:input,externalRailV:rail,
      estimatedMaximumV:max,basis:'external-series-ferrites'}}:{}),
     correction:estimated?'Check internal rail voltage and ferrite drops, and limit input voltage and current.':
      'Limit the input voltage and current before powering the circuit.'})
   else if(input<bounds.operatingMinOffset-epsilon||input>rail+bounds.operatingMaxOffset+epsilon)
    add('CM-ADC-003','Review','ADC input is outside the recommended operating range. Absolute limits do not establish normal operation.',{
     ...extra,...(estimated?{classification:'calculated-risk',calculation:{inputV:input,externalRailV:rail,
      basis:'external-series-ferrites'}}:{}),correction:'Keep the signal between the ADC ground and supply rails.'})
  }
 }
 // A documented operating ceiling is distinct from an absolute maximum.
 for(const l of loads){
  const rating=l.electricalEvidence?.fields?.operatingVoltage,maximum=rating?.normalized?.maximum
  if(rating?.source&&!l.electricalEvidence.conflicts?.length&&!rating.conflict&&rating.status!=='conflicting'&&rating.confidence!=='conflicting'&&rating.normalized?.unit==='V'&&Number.isFinite(maximum)&&Number.isFinite(l.actualVoltage)&&l.actualVoltage>maximum&&!(Number.isFinite(l.absoluteMaximum)&&l.actualVoltage>l.absoluteMaximum))
   add('CM-VOLT-003','Review',(l.name||l.id||'Component')+' is above its documented recommended operating voltage.',{affected:[l.name||l.id],source:rating.source,correction:'Use a supply within the documented operating range.'})
 }
 for(const l of loads){const name=l.name||l.id||'component';if(l.polarity==='reversed')add('CM-POWER-005','Critical',name+' has reversed supply polarity.',{affected:[name],correction:'Correct positive and return terminals before energizing.'});if(l.requiresBatteryProtection&&!l.batteryProtection)add('CM-BATTERY-001','Critical',name+' lacks verified battery protection.',{affected:[name],correction:'Add documented over-charge, over-discharge and over-current protection.'})}
 const buses=new Map();for(const l of loads){if(l.bus&&l.address!=null){const key=String(l.sda)+'/'+String(l.scl),list=buses.get(key)||[];if(list.some(x=>x.address===l.address))add('CM-I2C-001','Critical',(l.name||l.id||'I2C device')+' conflicts at address '+l.address+' on bus '+key,{affected:[l.name||l.id],correction:'Change the documented address or isolate the device on another bus.'});list.push(l);buses.set(key,list)}if(l.adcInput&&Number.isFinite(l.actualVoltage)&&Number.isFinite(l.adcMaximum)&&l.actualVoltage>l.adcMaximum)add('CM-ADC-001','Critical',(l.name||l.id||'ADC input')+' exceeds the documented ADC input limit.',{affected:[l.name||l.id]});if(l.uart&&l.txConnectedTo&&l.txConnectedTo.direction==='tx')add('CM-UART-001','Critical',(l.name||l.id||'UART')+' TX is connected to another TX instead of RX.',{affected:[l.name||l.id]});if(l.spi&&l.requiresChipSelect&&!l.chipSelectConnected)add('CM-SPI-001','Critical',(l.name||l.id||'SPI device')+' has no connected chip-select.',{affected:[l.name||l.id]});if(l.pwmRequired&&l.pwmCapable===false)add('CM-GPIO-002','Critical',(l.name||l.id||'PWM device')+' is assigned to a pin without documented hardware PWM.',{affected:[l.name||l.id]})}
 for (const load of loads) componentStressCheck(load, nets, add, loads)
 inspectWiredInterfaces(nets,add)
 inspectSharedPwmTimers(nets,add)
 for (const net of nets) for(const terminal of net.terminals||[]) {
  const limits=terminal.pinLimits||{}
  const capabilities=terminal.pinCapabilities
  const active=Array.isArray(terminal.activeFunctions)?[...new Set(terminal.activeFunctions)]:[]
  if(terminal.reserved)add('CM-GPIO-001','Critical','A documented reserved terminal is connected.',{affected:[terminal.component],terminals:[terminal]})
  if(active.length){
   const extra={affected:[terminal.component],terminals:[terminal],source:capabilities?.source}
   if(!capabilities?.source||capabilities.conflict||!Array.isArray(capabilities.allowed)){
    add('CM-MUX-001','Unknown','Active pin functions need documented variant capabilities.',{...extra,verification:'unknown'})
   }else{
    if(active.some(mode=>!capabilities.allowed.includes(mode))){
     add('CM-MUX-001','Critical','An active pin function is outside documented capabilities.',extra)
    }
    const concurrent=Array.isArray(capabilities.concurrent)?capabilities.concurrent:[]
    if(active.length>1&&!concurrent.some(group=>Array.isArray(group)&&active.every(mode=>group.includes(mode)))){
     add('CM-MUX-002','Review','Multiple functions share one terminal without documented concurrent support.',extra)
    }
    if(capabilities.bootSensitive===true){
     add('CM-MUX-003','Review','A boot-sensitive pin is assigned. Verify the external state during reset.',extra)
    }
   }
  }
  const knownUnsupportedPwm=capabilities?.source&&!capabilities.conflict&&
   Array.isArray(capabilities.allowed)&&!capabilities.allowed.includes('pwm')
  if(active.includes('pwm')&&!knownUnsupportedPwm){
   const maximum=limits.pwmMaximumHz, frequency=terminal.frequencyHz
   if(!maximum?.source||maximum.conflict||!Number.isFinite(maximum.value)||maximum.value<=0||
      !Number.isFinite(frequency)||frequency<=0){
    add('CM-PWM-001','Unknown','Hardware PWM frequency requires a documented pin limit and a declared operating frequency.',
     {affected:[terminal.component],terminals:[terminal],verification:'unknown'})
   }else if(frequency>maximum.value){
    add('CM-PWM-001','Critical','Hardware PWM frequency exceeds the documented pin limit.',
     {affected:[terminal.component],terminals:[terminal],source:maximum.source})
   }
  }
  const verify=(rule,field,passes,label,actual=net.actualVoltage)=>{
   if(!field)return
   const extra={affected:[terminal.component],terminals:[terminal],source:field.source}
   if(!field.source||field.conflict||!Number.isFinite(field.value)||!Number.isFinite(actual)){
    add(rule,'Unknown',label+' cannot be verified from the net and rating evidence.',{...extra,verification:'unknown'})
   }else if(!passes(actual,field.value)){
    add(rule,'Critical',label+' falls outside the documented input limit.',extra)
   }
  }
  const upper=(volts,limit)=>volts<=limit, lower=(volts,limit)=>volts>=limit
  verify('CM-PIN-001',terminal.inputLimit,upper,'Terminal voltage')
  if(terminal.powerState==='off'&&(terminal.inputLimit||Object.keys(limits).length)){
   verify('CM-SEQUENCE-001',limits.unpoweredMaximum||{},upper,'Unpowered receiver terminal voltage')
  }else if(limits.unpoweredMaximum&&terminal.powerState!=='on'){
   add('CM-SEQUENCE-001','Unknown','Receiver power state is unknown for the declared operating scenario.',
    {affected:[terminal.component],terminals:[terminal],verification:'unknown'})
  }
  if(Number.isFinite(limits.adcMinimum?.value)&&Number.isFinite(limits.adcMaximum?.value)&&
     limits.adcMinimum.value>limits.adcMaximum.value){
   add('CM-ADC-002','Unknown','Documented ADC input bounds conflict.',{affected:[terminal.component],terminals:[terminal],verification:'unknown'})
  }else{
   verify('CM-ADC-002',limits.adcMinimum,lower,'ADC input voltage')
   verify('CM-ADC-002',limits.adcMaximum,upper,'ADC input voltage')
  }
  if(net.logicState==='high')verify('CM-LOGIC-001',limits.logicHighMinimum,lower,'Logic-high voltage')
  else if(net.logicState==='low')verify('CM-LOGIC-002',limits.logicLowMaximum,upper,'Logic-low voltage')
  else if(limits.logicHighMinimum||limits.logicLowMaximum) {
   add('CM-LOGIC-003','Unknown','Provide an explicit high or low operating scenario for the wired input.',
    {affected:[terminal.component],terminals:[terminal],verification:'unknown'})
  }
 }
 const powerTree=powerTreeAnalyzer(circuit)
  for(const finding of powerTree.findings||[])add(finding.rule,finding.severity,finding.message,{verification:finding.verification,classification:finding.classification,affected:finding.affected,terminals:finding.terminals,source:finding.source,correction:finding.recommendation,recommendation:finding.recommendation,calculation:finding.calculation,consequence:finding.consequence,missingComponent:finding.missingComponent})
 if(!loads.length&&!nets.length&&!powerTree.enabled)add('CM-COVERAGE-000','Unknown','No connected electrical topology was supplied; circuit safety is unverified.',{verification:'unknown'})
 const unique=[],seen=new Set();for(const finding of findings){const key=JSON.stringify([finding.rule,finding.severity,finding.message,finding.affected,finding.terminals]);if(seen.has(key))continue;seen.add(key);unique.push({...finding,id:key})}
 const coverageStatus=unique.some(f=>f.severity==='Unknown')?'unknown':unique.length?'reviewed':'unverified'
 return {findings:unique,powerTree,coverage:{rulesEvaluated:8+(powerTree.enabled?12:0),findings:unique.length,verified:coverageStatus==='reviewed',status:coverageStatus}}
}
if(typeof module!=='undefined')module.exports={inspectElectricalSafety,studioSafetyTopology};else window.inspectElectricalSafety=inspectElectricalSafety

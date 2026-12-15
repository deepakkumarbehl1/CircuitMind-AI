const stressFields = {
 resistor:['resistanceOhms','toleranceFraction','powerWatts'],
 capacitor:['voltageMax','capacitanceF'],
 diode:['forwardCurrentMaxA','reverseVoltageMax','surgeCurrentMaxA','surgeDurationS'],
 mosfet:['drainVoltageMax','drainCurrentMaxA','onResistanceOhms','powerWatts','soaDrainVoltage','soaPulseDurationS','soaCurrentMaxA',
  'gatePositiveVoltageMax','gateNegativeVoltageMagnitudeMax','onStateGateMagnitudeMin'],
 fuse:['continuousCurrentMaxA','voltageMax','interruptCurrentMaxA','clearingTestCurrentA','clearingTimeMaxS','downstreamWithstandTimeS'],
 motor:['motorOperatingVoltageMax'],
 'motor-driver':['continuousCurrentMaxA','peakCurrentMaxA','peakDurationMaxS'],
 battery:['chemistry','chargeMethod','seriesCells','chargeVoltageMin','chargeVoltageMax','chargeCurrentMaxA','cellVoltageMax','balanceCurrentMaxA'],
 balancer:['seriesCells','balanceActivationVoltageMax','balanceOutputCurrentMaxA'],
 'protection-switch':[],
 charger:['chemistry','chargeMethod','seriesCells','chargeVoltageMin','chargeVoltageMax','chargeCurrentMaxA']
}
const stressOperatingFields = {
 resistor:['resistorRmsCurrentA','resistorPowerCondition'],
 capacitor:['positiveExcursionV','negativeExcursionV','decouplingTransientCurrentA','decouplingTransientDurationS','decouplingAllowedRippleV'],
 diode:['forwardCurrentA','reversePeakVoltageV','surgePeakCurrentA','surgeDurationS','surgeCondition'],
 mosfet:['drainCurrentA','rmsCurrentA','pulseDrainVoltage','pulseDrainCurrentA','pulseDurationS','soaCondition','gateDrivePolarity'],
 fuse:['continuousCurrentA','openCircuitVoltage','prospectiveFaultCurrentA','faultVoltageUpperV',
  'faultLoopResistanceLowerOhms','faultBoundsSource','clearingCondition'],
 motor:['runningCurrentA','startupCurrentA','startupDurationS','stallCurrentA','stallDurationS','driverCondition']
}

// Only explicit, unconditional scalar ratings are eligible for automatic binding.
const documentStressFields = {
 resistor:{'nominal resistance':['resistanceOhms','Ω'],'resistance tolerance':['toleranceFraction','%']},
 capacitor:{'rated dc voltage':['voltageMax','V']},
 diode:{'maximum continuous forward current':['forwardCurrentMaxA','A'],'maximum dc reverse voltage':['reverseVoltageMax','V']},
 mosfet:{'maximum drain-source voltage':['drainVoltageMax','V']},
 fuse:{'maximum dc interrupt current':['interruptCurrentMaxA','A'],'maximum dc voltage':['voltageMax','V']}
}

function bindDocumentStress(load) {
 const profile = load.stressRatings
 const evidence = load.electricalEvidence
 const fields = documentStressFields[profile?.kind]
 if (!fields || !evidence?.source || evidence.identity !== (load.name || load.profile) ||
     evidence.conflicts?.length || !Array.isArray(evidence.evidence)) return profile
 const modelRows = evidence.evidence.filter(row => /^part number\s*:/i.test(row.text))
 if (!modelRows.length || modelRows.some(row => row.text.split(':').slice(1).join(':').trim() !== evidence.identity)) return profile
 const result = {...profile}
 const candidates = new Map()
 for (const row of evidence.evidence) {
  if (!Number.isInteger(row.page) || row.page < 1 || typeof row.text !== 'string') continue
  const match = row.text.trim().match(/^([a-z -]+):\s*(\d+(?:\.\d+)?)\s*(Ω|%|V|A)$/i)
  if (!match) continue
  const spec = fields[match[1].toLowerCase()]
  if (!spec || spec[1] !== match[3]) continue
  const value = Number(match[2]) / (spec[1] === '%' ? 100 : 1)
  if (!Number.isFinite(value)) continue
  const [key] = spec
  const previous = candidates.get(key)
  candidates.set(key,{value,source:evidence.source + ' · p. ' + row.page,
   conflict:Boolean(previous && (previous.conflict || previous.value !== value))})
 }
 for (const [key,field] of candidates) {
  if (result[key] && (field.conflict || result[key].value !== field.value)) {
   result[key]={...result[key],conflict:true}
  } else if (!result[key]) result[key]=field
 }
 return result
}

// Operating conditions are circuit inputs, never inferred from component ratings.
function inspectComponentStress(load, nets, add, loads = []) {
 const profile = load.stressRatings
 if (!profile) return
 const operating = load.stressOperating || {}
 const affected = [load.id || load.name]
 const number = value => typeof value === 'number' && Number.isFinite(value) && value >= 0
 const rating = (key, record = profile) => {
  const field = record?.[key]
  return field?.source && !field.conflict && number(field.value) ? field.value : undefined
 }
 const compare = (rule, actual, limit, label, key) => {
  if (!number(actual) || !number(limit)) {
   add(rule, 'Unknown', label + ' requires verified ratings and operating conditions.', {affected, verification:'unknown'})
  } else if (actual > limit) {
   add(rule, 'Critical', label + ' exceeds its limit (' + actual + ' > ' + limit + ').', {affected, source:profile[key]?.source})
  }
 }
 const terminalNet = (part, pin) => {
  if (!pin || !part.id) return
  const matching = nets.filter(net => (net.terminals || []).some(t => t.component === part.id && t.pin === pin))
  if (matching.length === 1) return matching[0]
 }
 const conductivePaths = (exclude,reverse=false) => {
  const links=new Map()
  const link=(from,to)=>{
   if(!links.has(from))links.set(from,[])
   links.get(from).push(to)
  }
  for(const part of loads){
   if(part===exclude)continue
   const path=part.stressRatings
   if(!path?.pathSource||path.pathConflict)continue
   const state=path.kind==='fuse'?'closed-bidirectional':
    path.kind==='protection-switch'?part.stressOperating?.switchState:null
   if(!['closed-bidirectional','conducts-first-to-second','conducts-second-to-first'].includes(state))continue
   const a=terminalNet(part,path.pins?.[0]),b=terminalNet(part,path.pins?.[1])
   if(!a||!b||a===b)continue
   const [from,to]=reverse?[b,a]:[a,b]
   if(state!=='conducts-second-to-first')link(from,to)
   if(state!=='conducts-first-to-second')link(to,from)
  }
  return start=>{
   const reachable=new Set([start]),pending=[start]
   while(pending.length)for(const next of links.get(pending.pop())||[]){
    if(!reachable.has(next)){reachable.add(next);pending.push(next)}
   }
   return reachable
  }
 }
 const chargingPaths = () => {
  const positive = terminalNet(load, profile.pins?.[0])
  const negative = terminalNet(load, profile.pins?.[1])
  if(!positive||!negative)return
  const forward=conductivePaths()
  const outbound=conductivePaths(undefined,true)(positive),returnPath=forward(negative)
  return {outbound,returnPath,bridged:forward(positive).has(negative),
   ambiguous:[...outbound].some(net=>returnPath.has(net))}
 }
 const connectedPeer = (kind, reversed = false, paths) => {
  const positive = terminalNet(load, profile.pins?.[0])
  const negative = terminalNet(load, profile.pins?.[1])
  if(!positive||!negative||positive===negative||paths?.bridged||paths?.ambiguous)return
  const outbound=paths?.outbound||new Set([positive])
  const returnPath=paths?.returnPath||new Set([negative])
  const matches = loads.filter(part => part !== load && part.stressRatings?.kind === kind &&
   outbound.has(terminalNet(part, part.stressRatings.pins?.[reversed?1:0])) &&
   returnPath.has(terminalNet(part, part.stressRatings.pins?.[reversed?0:1])))
  if (matches.length === 1) return matches[0].stressRatings
 }
 const potential = pin => {
  const net = terminalNet(load, pin)
  if (Number.isFinite(net?.actualVoltage) && operating.reference && net.reference === operating.reference) return net.actualVoltage
 }
 const inspectBalanceTaps=()=>{
  const count=rating('seriesCells')
  const ordered=(record,part)=>{
   const map=record?.balanceTaps
   if(!Number.isSafeInteger(count)||count<2||count>64||!map?.source||map.conflict||!map.byPad)return
   const entries=Object.entries(map.byPad)
   if(entries.length!==count+1||new Set(entries.map(([,index])=>index)).size!==count+1||
      entries.some(([,index])=>!Number.isInteger(index)||index<0||index>count))return
   return entries.sort((a,b)=>a[1]-b[1]).map(([pad])=>terminalNet(part,pad))
  }
  const pack=ordered(profile,load)
  if(!pack)return false
  if(new Set(pack.filter(Boolean)).size!==pack.filter(Boolean).length){
   add('CM-CHARGE-007','Critical','Different documented battery taps share a wire net.',{affected,source:profile.balanceTaps.source})
   return true
  }
  const candidates=loads.filter(part=>part!==load&&part.stressRatings?.kind==='balancer').flatMap(part=>{
   if(rating('seriesCells',part.stressRatings)!==count)return []
   const taps=ordered(part.stressRatings,part)
   return taps?.some(net=>net&&pack.includes(net))?[{part,taps}]:[]
  })
  if(candidates.length!==1)return false
  const [{part,taps}]=candidates
  const extra={affected:[...affected,part.id],source:part.stressRatings.balanceTaps.source}
  if(taps.some((net,index)=>net&&pack.includes(net)&&net!==pack[index])){
   add('CM-CHARGE-007','Critical','A balancer tap is wired to a different documented cell position.',extra)
  }else if(pack.some((net,index)=>!net||net!==taps[index])){
   add('CM-CHARGE-007','Unknown','One or more required balancing tap connections are unverified.',{...extra,verification:'unknown'})
  }else{
   const balancer=part.stressRatings
   const cellMaximum=rating('cellVoltageMax')
   compare('CM-CHARGE-006',rating('balanceActivationVoltageMax',balancer),cellMaximum,
    'Latest documented balancing activation voltage per cell (V)','cellVoltageMax')
   compare('CM-CHARGE-008',rating('balanceOutputCurrentMaxA',balancer),rating('balanceCurrentMaxA'),
    'Balancer maximum cell current (A)','balanceCurrentMaxA')
   for(let index=1;index<pack.length;index++){
    const low=pack[index-1],high=pack[index]
    const shareReference=low.reference&&low.reference===high.reference
    const actual=shareReference?high.actualVoltage-low.actualVoltage:NaN
    if(Number.isFinite(actual)&&actual<0){
     add('CM-CHARGE-009','Critical','Cell '+index+' has reversed voltage across its documented tap pair.',extra)
    }else{
     compare('CM-CHARGE-009',actual,cellMaximum,'Cell '+index+' voltage (V)','cellVoltageMax')
    }
   }
  }
  return true
 }
 const first = potential(profile.pins?.[0])
 const second = potential(profile.pins?.[1])
 const voltage = first - second
 let loss
 switch (profile.kind) {
 case 'protection-switch': {
  const a=terminalNet(load,profile.pins?.[0]),b=terminalNet(load,profile.pins?.[1])
  const extra={affected,source:profile.pathSource}
  const alternate=a&&b&&conductivePaths(load)
  if(alternate&&(alternate(a).has(b)||alternate(b).has(a))){
   add('CM-CHARGE-011','Critical','A separate conductive path bypasses the protection switch.',extra)
   break
  }
  if(!a||!b||!profile.pathSource||profile.pathConflict||
     !['open','closed-bidirectional','conducts-first-to-second','conducts-second-to-first'].includes(operating.switchState)){
   add('CM-CHARGE-011','Unknown','Protection switch path requires documented terminals and a declared conduction state.',
    {...extra,verification:'unknown'})
  }
  break
 }
 case 'fuse':
  {
   const input = terminalNet(load, profile.pins?.[0])
   const output = terminalNet(load, profile.pins?.[1])
   if (!input || !output) {
    add('CM-FUSE-005','Unknown','Fuse series connection requires two uniquely mapped, connected terminals.',{affected,verification:'unknown'})
   } else if (input === output) {
    add('CM-FUSE-005','Critical','Both fuse terminals share the same electrical net. The physical wiring bypasses this fuse.',{affected})
   } else {
    const parallel = loads.some(part => {
     const other = part.stressRatings
     if (part === load || !other || other.kind !== 'fuse') return false
     const a = terminalNet(part,other.pins?.[0])
     const b = terminalNet(part,other.pins?.[1])
     return (a === input && b === output) || (a === output && b === input)
    })
    if (parallel) add('CM-FUSE-006','Review','Parallel fuses require documented current sharing and coordinated clearing before branch protection can be verified.',{affected})
   }
  }
  compare('CM-FUSE-001', operating.continuousCurrentA, rating('continuousCurrentMaxA'), 'Continuous fuse current (A)', 'continuousCurrentMaxA')
  compare('CM-FUSE-002', operating.openCircuitVoltage, rating('voltageMax'), 'Fuse open-circuit voltage (V)', 'voltageMax')
  {
   const upperVoltage=operating.faultVoltageUpperV, lowerResistance=operating.faultLoopResistanceLowerOhms
   const derived=typeof operating.faultBoundsSource==='string'&&operating.faultBoundsSource.trim()&&
    number(upperVoltage)&&upperVoltage>0&&number(lowerResistance)&&lowerResistance>0
    ? upperVoltage/lowerResistance : undefined
   const measured=operating.prospectiveFaultCurrentA
   const available=[measured,derived].filter(number)
   const faultCurrent=available.length?Math.max(...available):undefined
   compare('CM-FUSE-003',faultCurrent,rating('interruptCurrentMaxA'),
    'Fuse prospective fault current or conservative upper bound (A)','interruptCurrentMaxA')
  }
  if (profile.clearingTimeMaxS || profile.downstreamWithstandTimeS) {
   const current = rating('clearingTestCurrentA')
   const condition = profile.clearingTimeMaxS?.condition
   const matches = number(current) && current > 0 && current === operating.prospectiveFaultCurrentA &&
    condition && condition === operating.clearingCondition && condition === profile.downstreamWithstandTimeS?.condition
   compare('CM-FUSE-004', matches ? rating('clearingTimeMaxS') : undefined,
    rating('downstreamWithstandTimeS'), 'Fuse clearing time versus downstream withstand (s)', 'downstreamWithstandTimeS')
  }
  break
 case 'motor': {
  const driver = connectedPeer('motor-driver')
  const driverRating = key => {
   const field=driver?.[key]
   return !field?.condition||field.condition===operating.driverCondition?rating(key,driver||{}):undefined
  }
  const continuous=driverRating('continuousCurrentMaxA')
  compare('CM-MOTOR-001', operating.runningCurrentA, continuous, 'Motor running current at the connected driver (A)')
  for (const mode of ['startup', 'stall']) {
   const duration = operating[mode + 'DurationS']
   const pulse = driverRating('peakDurationMaxS')
   const peak = driverRating('peakCurrentMaxA')
   const current=operating[mode + 'CurrentA']
   let limit
   if(number(continuous)&&number(current)&&current<=continuous)limit=continuous
   else if(number(duration)&&duration>0&&number(pulse)&&pulse>0)limit=duration<=pulse?peak:continuous
   else if(number(peak)&&number(current)&&current>peak)limit=peak
   compare('CM-MOTOR-' + (mode === 'startup' ? '002' : '003'), current, limit, 'Motor ' + mode + ' current at the connected driver (A)')
  }
  if(profile.motorOperatingVoltageMax)compare('CM-MOTOR-004',Math.abs(voltage),rating('motorOperatingVoltageMax'),
   'Motor terminal voltage (V)','motorOperatingVoltageMax')
  break
 }
 case 'battery': {
  const protection = profile.externalProtection
  if (protection?.source && !protection.conflict && protection.value === 'required') {
   if (operating.protectionStatus === 'absent') {
    add('CM-BATTERY-002','Critical','Documented external battery protection is absent.',{
     affected,source:protection.source,missingComponent:'battery-protection'
    })
   } else {
    add('CM-BATTERY-002','Unknown','Verify the documented external protection and its connection in the battery path.',{
     affected,source:protection.source,verification:'unknown'
    })
   }
  }
  if (operating.charging !== true) break
  const paths=chargingPaths()
  if(paths?.bridged)add('CM-CHARGE-010','Critical',
   'Battery positive and return are connected through the documented conductive paths.',{affected})
  else if(paths?.ambiguous)add('CM-CHARGE-010','Unknown',
   'Directional positive and return paths overlap. Charger compatibility cannot be established.',{affected,verification:'unknown'})
  const charger = connectedPeer('charger',false,paths)
  if (connectedPeer('charger',true,paths)) add('CM-CHARGE-004','Critical',
   'The charger output polarity is reversed at the battery terminals.',{affected})
  const documented = field => field?.source && !field.conflict && typeof field.value === 'string' && field.value.trim()
  for (const key of ['chemistry', 'chargeMethod', 'seriesCells']) {
   const pack = key === 'seriesCells' ? rating(key) : documented(profile[key])
   const output = key === 'seriesCells' ? rating(key, charger || {}) : documented(charger?.[key])
   if (!pack || !output) add('CM-CHARGE-001','Unknown','Charging compatibility requires verified pack and charger ' + key + '.',{affected,verification:'unknown'})
   else if (pack !== output) add('CM-CHARGE-001','Critical','Connected charger and battery differ in ' + key + '.',{affected,source:profile[key].source})
  }
  compare('CM-CHARGE-002', rating('chargeVoltageMax', charger || {}), rating('chargeVoltageMax'), 'Documented charger output voltage (V)', 'chargeVoltageMax')
  compare('CM-CHARGE-003', rating('chargeCurrentMaxA', charger || {}), rating('chargeCurrentMaxA'), 'Documented charger output current (A)', 'chargeCurrentMaxA')
  if(profile.chargeVoltageMin){
   const minimum=rating('chargeVoltageMin')
   const low=rating('chargeVoltageMin',charger||{})
   const high=rating('chargeVoltageMax',charger||{})
   const packMaximum=rating('chargeVoltageMax')
   if(!number(minimum)||!number(low)||!number(high)||!number(packMaximum)||low>high||minimum>packMaximum){
    add('CM-CHARGE-005','Unknown','Charge voltage windows require ordered, documented minimum and maximum regulation limits.',{affected,verification:'unknown'})
   }else if(low<minimum){
    add('CM-CHARGE-005','Review','The charger’s minimum regulated voltage is below the documented pack charge window.',{affected,source:profile.chargeVoltageMin.source})
   }
  }
  const balancing=profile.balancingRequirement
  if(balancing?.source&&!balancing.conflict&&balancing.value==='required'){
   const status=operating.balancingStatus
   if(status==='absent'){
    add('CM-CHARGE-006','Critical','Documented cell balancing is absent in the declared charging scenario.',
     {affected,source:balancing.source,missingComponent:'cell-balancing'})
   }else if(!inspectBalanceTaps()){
    add('CM-CHARGE-006','Unknown','Verify balancing connections and compatibility with the documented pack.',
     {affected,source:balancing.source,verification:'unknown'})
   }
  }
  break
 }
 case 'resistor': {
  const ohms = rating('resistanceOhms')
  const tolerance = rating('toleranceFraction')
  const minimum = ohms * (1 - tolerance)
  const maximum = ohms * (1 + tolerance)
  const dcLoss = minimum > 0 ? voltage ** 2 / minimum : NaN
  const rmsLoss = minimum > 0 && number(operating.resistorRmsCurrentA)
   ? operating.resistorRmsCurrentA ** 2 * maximum : NaN
  const losses = [dcLoss,rmsLoss].filter(number)
  loss = losses.length ? Math.max(...losses) : undefined
  const condition = profile.powerWatts?.condition
  const limit = !condition || condition === operating.resistorPowerCondition ? rating('powerWatts') : undefined
  compare('CM-RESISTOR-001', loss, limit, 'Worst-case resistor dissipation (W)', 'powerWatts')
  break
 }
 case 'capacitor': {
  compare('CM-CAPACITOR-001', Math.abs(voltage), rating('voltageMax'), 'Capacitor terminal voltage (V)', 'voltageMax')
  if (profile.polarized && Number.isFinite(voltage) && voltage < 0) add('CM-CAPACITOR-002', 'Critical', 'Polarized capacitor is reverse biased.', {affected})
  if(operating.positiveExcursionV!==undefined||operating.negativeExcursionV!==undefined){
   const upper=number(operating.positiveExcursionV)?voltage+operating.positiveExcursionV:NaN
   const lower=number(operating.negativeExcursionV)?voltage-operating.negativeExcursionV:NaN
   const known=[upper,lower].filter(Number.isFinite).map(Math.abs)
   const potentialPeak=known.length?Math.max(...known):undefined
   compare('CM-CAPACITOR-003',potentialPeak,rating('voltageMax'),'Capacitor peak terminal voltage (V)','voltageMax')
   if(Number.isFinite(potentialPeak)&&(!Number.isFinite(upper)||!Number.isFinite(lower))){
    add('CM-CAPACITOR-003','Unknown','One bound of the capacitor voltage excursion is missing.',{affected,verification:'unknown'})
   }
   if(profile.polarized&&Number.isFinite(lower)&&lower<0){
    add('CM-CAPACITOR-004','Critical','The declared voltage excursion reverses capacitor polarity.',{affected})
   }
  }
  if(operating.decouplingTransientCurrentA!==undefined||operating.decouplingTransientDurationS!==undefined||operating.decouplingAllowedRippleV!==undefined){
   const current=operating.decouplingTransientCurrentA,duration=operating.decouplingTransientDurationS,ripple=operating.decouplingAllowedRippleV
   const required=number(current)&&number(duration)&&duration>0&&number(ripple)&&ripple>0?current*duration/ripple:undefined
   const available=rating('capacitanceF')
   const calculation={transientCurrentA:current,transientDurationS:duration,allowedRippleV:ripple,requiredCapacitanceF:required,documentedCapacitanceF:available}
   if(required===undefined||available===undefined)add('CM-CAPACITOR-005','Unknown','Decoupling capacitance requires a documented transient current, duration, ripple limit and capacitor value.',{affected,verification:'unknown',calculation})
   else if(available<required)add('CM-CAPACITOR-005','Critical','Documented decoupling capacitance is below the calculated transient requirement.',{affected,source:profile.capacitanceF?.source,calculation})
  }
  break
 }
 case 'diode':
  compare('CM-DIODE-001', operating.forwardCurrentA, rating('forwardCurrentMaxA'), 'Diode forward current (A)', 'forwardCurrentMaxA')
  compare('CM-DIODE-002', Math.max(0, -voltage), rating('reverseVoltageMax'), 'Diode reverse voltage (V)', 'reverseVoltageMax')
  if(operating.reversePeakVoltageV!==undefined){
   compare('CM-DIODE-003',operating.reversePeakVoltageV,rating('reverseVoltageMax'),
    'Diode reverse-voltage peak (V)','reverseVoltageMax')
  }
  if(profile.surgeCurrentMaxA||operating.surgePeakCurrentA!==undefined){
   const duration=rating('surgeDurationS'),condition=profile.surgeCurrentMaxA?.condition
   const matches=number(duration)&&duration>0&&duration===operating.surgeDurationS&&
    condition&&condition===operating.surgeCondition
   compare('CM-DIODE-004',operating.surgePeakCurrentA,matches?rating('surgeCurrentMaxA'):undefined,
    'Diode forward surge current at the documented pulse point (A)','surgeCurrentMaxA')
  }
  break
 case 'mosfet': {
  compare('CM-MOSFET-001', Math.abs(voltage), rating('drainVoltageMax'), 'MOSFET drain-source voltage (V)', 'drainVoltageMax')
  compare('CM-MOSFET-002', operating.drainCurrentA, rating('drainCurrentMaxA'), 'MOSFET drain current (A)', 'drainCurrentMaxA')
  const gateVoltage=potential(profile.pins?.[2])-second
  if(profile.pins?.[2]||profile.gatePositiveVoltageMax||profile.gateNegativeVoltageMagnitudeMax){
   if(!Number.isFinite(gateVoltage)){
    add('CM-MOSFET-005','Unknown','Gate-source voltage requires gate and source terminal evidence with a common reference.',
     {affected,verification:'unknown'})
   }else if(gateVoltage>=0){
    compare('CM-MOSFET-005',gateVoltage,rating('gatePositiveVoltageMax'),'Positive MOSFET gate-source voltage (V)','gatePositiveVoltageMax')
   }else{
    compare('CM-MOSFET-005',-gateVoltage,rating('gateNegativeVoltageMagnitudeMax'),
     'Negative MOSFET gate-source voltage magnitude (V)','gateNegativeVoltageMagnitudeMax')
   }
  }
  let driveQualified=!profile.onStateGateMagnitudeMin
  if(profile.onStateGateMagnitudeMin){
   const minimum=rating('onStateGateMagnitudeMin')
   const polarity=operating.gateDrivePolarity
   const applied=polarity==='positive'?gateVoltage:polarity==='negative'?-gateVoltage:NaN
   const extra={affected,source:profile.onStateGateMagnitudeMin.source}
   if(!number(minimum)||minimum===0||!Number.isFinite(applied)){
    add('CM-MOSFET-006','Unknown','On-state gate drive requires a documented on-resistance test drive and sourced gate-to-source evidence.',
     {...extra,verification:'unknown'})
   }else if(applied<minimum){
    add('CM-MOSFET-006','Review','The declared on-state gate drive does not reach the documented on-resistance test drive.',extra)
   }else driveQualified=true
  }
  if (driveQualified&&profile.onResistanceOhms?.condition && profile.onResistanceOhms.condition === operating.onResistanceCondition && number(operating.rmsCurrentA)) loss = operating.rmsCurrentA ** 2 * rating('onResistanceOhms')
  compare('CM-MOSFET-003', loss, rating('powerWatts'), 'MOSFET conduction loss (W)', 'powerWatts')
  {
   const pulseDuration = rating('soaPulseDurationS'), pulseVoltage = rating('soaDrainVoltage')
   const condition = profile.soaCurrentMaxA?.condition
   const matches = number(pulseDuration) && pulseDuration > 0 && pulseDuration === operating.pulseDurationS &&
    number(pulseVoltage) && pulseVoltage === operating.pulseDrainVoltage &&
    condition && condition === operating.soaCondition
   compare('CM-MOSFET-004', operating.pulseDrainCurrentA, matches ? rating('soaCurrentMaxA') : undefined,
    'MOSFET pulse current at a matching SOA point (A)', 'soaCurrentMaxA')
  }
  break
 }
 }
 if (profile.thermalResistanceCPerW || operating.ambientC!==undefined || operating.totalDissipationW!==undefined) {
  const theta = profile.thermalResistanceCPerW
  const power = profile.kind === 'mosfet' ? operating.totalDissipationW : loss ?? operating.totalDissipationW
  const rise = theta?.condition && theta.condition === operating.thermalCondition && number(power)
   ? power * rating('thermalResistanceCPerW') : NaN
  const ambient = operating.ambientC
  const maximum = profile.junctionMaximumC
  if (Number.isFinite(ambient) && Number.isFinite(rise) && maximum?.source && !maximum.conflict && Number.isFinite(maximum.value)) {
   if (ambient + rise > maximum.value) add('CM-THERMAL-001', 'Critical', 'Estimated steady-state junction temperature exceeds its documented maximum.', {affected, source:maximum.source})
  } else add('CM-THERMAL-001', 'Unknown', 'Thermal assessment requires matching mounting conditions, ambient temperature and total dissipation.', {affected, verification:'unknown'})
 }
 if(profile.transientImpedanceCPerW||operating.thermalPulsePowerW!==undefined){
  const point=profile.transientImpedanceCPerW
  const duration=rating('thermalPulseDurationS')
  const documentedPoint=number(duration)&&duration>0&&duration===operating.thermalPulseDurationS&&
   point?.condition&&point.condition===operating.thermalPulseCondition
  const start=operating.initialJunctionC, maximum=profile.junctionMaximumC
  const impedance=documentedPoint?rating('transientImpedanceCPerW'):undefined
  if(!number(impedance)||!number(operating.thermalPulsePowerW)||!Number.isFinite(start)||
     !maximum?.source||maximum.conflict||!Number.isFinite(maximum.value)){
   add('CM-THERMAL-002','Unknown','Transient junction temperature requires a matching thermal impedance point and starting junction temperature.',
    {affected,verification:'unknown'})
  }else if(start+operating.thermalPulsePowerW*impedance>maximum.value){
   add('CM-THERMAL-002','Critical','Estimated transient junction temperature exceeds its documented maximum.',
    {affected,source:maximum.source})
  }
 }
}

if (typeof module !== 'undefined') module.exports = {inspectComponentStress,bindDocumentStress}

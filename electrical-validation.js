// Deterministic validation of extracted evidence. It reports uncertainty; it does not repair or invent ratings.
function validateElectricalProfile(profile){
 const findings=[]
 const fields=profile?.fields||{}
 const identity=String(profile?.identity||'unknown').trim()
 const evidenceText=[...(profile?.evidence||[])].map(x=>x.text||'').join(' ')
 if(identity&&identity!=='unknown'&&evidenceText&& !evidenceText.toLowerCase().includes(identity.toLowerCase()))findings.push({kind:'variant-not-explicit',field:'identity',detail:'Selected variant was not found verbatim in extracted document evidence; family applicability requires review.'})
 for(const [name,field] of Object.entries(fields)){
  if(field?.value!=null&&!field.source)findings.push({kind:'missing-source',field:name,detail:'Electrical value has no source reference.'})
  const n=field?.normalized
  if(!n)continue
  for(const key of ['minimum','typical','maximum'])if(Number.isFinite(n[key])&&!Number.isFinite(n[key]))findings.push({kind:'invalid-number',field:name,detail:'Non-finite numeric value.'})
  if(Number.isFinite(n.minimum)&&Number.isFinite(n.maximum)&&n.minimum>n.maximum)findings.push({kind:'contradictory-range',field:name,detail:'Minimum exceeds maximum.'})
  if(['operatingVoltage','logicVoltage','current','quiescentCurrent','peakCurrent','outputCurrent','resistance','resistanceOhms','capacitance','capacitanceF','powerRating','powerWatts','voltageMax','forwardCurrentMaxA','reverseVoltageMax','drainVoltageMax','drainCurrentMaxA','onResistanceOhms','motorOperatingVoltageMax','continuousCurrentMaxA','peakCurrentMaxA','chargeVoltageMax','chargeCurrentMaxA','interruptCurrentMaxA','junctionMaximumC','thermalResistance','thermalResistanceCPerW'].includes(name)&&[n.minimum,n.typical,n.maximum].some(v=>Number.isFinite(v)&&v<0))findings.push({kind:'implausible-negative',field:name,detail:'This electrical quantity cannot be negative.'})
  if(name==='toleranceFraction'&&[n.minimum,n.typical,n.maximum].some(v=>Number.isFinite(v)&&(v<0||v>100)))findings.push({kind:'implausible-tolerance',field:name,detail:'A resistance tolerance must be expressed as a percentage or fraction within its documented range.'})
 }
 const op=fields.operatingVoltage?.normalized,max=fields.absoluteMaximum?.normalized
 const opMax=op?.maximum??op?.typical,maxMax=max?.maximum??max?.typical
 if(Number.isFinite(opMax)&&Number.isFinite(maxMax)&&opMax>maxMax)findings.push({kind:'operating-exceeds-absolute',field:'operatingVoltage',detail:'Recommended operating maximum exceeds absolute maximum.'})
 return {valid:findings.length===0,findings}
}
if(typeof module!=='undefined')module.exports={validateElectricalProfile}

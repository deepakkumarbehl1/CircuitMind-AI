// Reusable, approval-gated physical correction engine.
function calculateDivider(sourceVolts,targetMaxVolts){if(!(sourceVolts>targetMaxVolts&&targetMaxVolts>0))return null;const rTop=10000,rBottom=Math.max(100,Math.floor(rTop*targetMaxVolts/(sourceVolts-targetMaxVolts))-1),actual=sourceVolts*rBottom/(rTop+rBottom);if(actual>targetMaxVolts)return null;return {rTop,rBottom,actualVolts:actual,tolerance:'nominal values; verify resistor tolerance and input transient'}}
function calculateBiasResistor({supplyVolts,highMinVolts,lowMaxVolts,leakageA,sinkCurrentA}={}){if(![supplyVolts,highMinVolts,lowMaxVolts,leakageA,sinkCurrentA].every(Number.isFinite)||supplyVolts<=0||leakageA<=0||sinkCurrentA<=0||!(lowMaxVolts<highMinVolts&&highMinVolts<supplyVolts))return null;const minimum=(supplyVolts-lowMaxVolts)/sinkCurrentA,maximum=(supplyVolts-highMinVolts)/leakageA;if(!(minimum>0&&maximum>=minimum))return null;const nominal=Math.sqrt(minimum*maximum);return {minimumOhms:minimum,maximumOhms:maximum,nominalOhms:nominal,calculation:{supplyVolts,highMinVolts,lowMaxVolts,leakageA,sinkCurrentA,method:'open-drain bias interval'}}}
const terminalKey = terminal => JSON.stringify([terminal.i,terminal.pad])
function correctionTopology(circuit, source, target, ground, edges=circuit.wires||[]) {
 const [from,to,reference]=[source,target,ground].map(terminalKey)
 if(new Set([from,to,reference]).size!==3)return null
 const isOriginal=pair=>{
  const [a,b]=pair.map(terminalKey)
  return (a===from && b===to)||(b===from && a===to)
 }
 if(!(circuit.wires||[]).some(isOriginal))return null
 const adjacency=new Map()
 for(const pair of edges){
  if(isOriginal(pair))continue
  const [a,b]=pair.map(terminalKey)
  if(a===to||b===to)return null
  if(!adjacency.has(a))adjacency.set(a,[])
  if(!adjacency.has(b))adjacency.set(b,[])
  adjacency.get(a).push(b)
  adjacency.get(b).push(a)
 }
 const pending=[from], visited=new Set(pending)
 while(pending.length){
  const node=pending.pop()
  if(node===reference)return null
  for(const next of adjacency.get(node)||[])if(!visited.has(next)){
   visited.add(next)
   pending.push(next)
  }
 }
 return JSON.stringify(edges.map(pair=>pair.map(terminalKey).sort()).sort())
}
const dividerInputs={
 highMin:'Minimum source high (V)',highMax:'Maximum source high (V)',lowMax:'Maximum source low (V)',
 inputMin:'Receiver operating minimum (V)',inputMax:'Receiver operating maximum (V)',vih:'Receiver minimum high threshold (V)',vil:'Receiver maximum low threshold (V)',
 driveA:'Guaranteed source drive (A)',sourceOhms:'Maximum source output resistance (Ω)',
 leakageA:'Maximum total input loading/leakage (A)',capacitanceF:'Maximum total input capacitance (F)',
 riseS:'Maximum allowed 10–90% rise time (s)',tolerance:'Resistor tolerance (fraction)',watts:'Resistor power rating (W)'
}
function qualifyDivider(evidence){
 if(!evidence?.source?.trim() || evidence.unidirectional!==true || evidence.sequenceSafe!==true)return null
 if(!Object.keys(dividerInputs).every(key=>Number.isFinite(evidence[key])&&(key==='inputMin'||evidence[key]>=0)))return null
 const {highMin,highMax,lowMax,inputMin,inputMax,vih,vil,driveA,sourceOhms,leakageA,capacitanceF,riseS,tolerance,watts}=evidence
 if(!(lowMax<highMin && highMin<=highMax && vil<vih && vih<inputMax && inputMax<highMax &&
      tolerance<1 && riseS>0 && capacitanceF>0 && watts>0))return null
 const rTop=10000, topLow=rTop*(1-tolerance), topHigh=rTop*(1+tolerance)+sourceOhms
 for(const rBottom of [1000,1500,2200,3300,4700,6800,8200,10000,12000,15000,18000,22000,33000,47000,68000]){
  const bottomLow=rBottom*(1-tolerance), bottomHigh=rBottom*(1+tolerance)
  const ratioMin=bottomLow/(topHigh+bottomLow), ratioMax=bottomHigh/(topLow+bottomHigh)
  const resistanceMax=topHigh*bottomHigh/(topHigh+bottomHigh)
  const error=leakageA*resistanceMax
  const minimumHigh=highMin*ratioMin-error, maximumHigh=highMax*ratioMax+error
  const maximumLow=lowMax*ratioMax+error
  const riseTime=Math.log(9)*resistanceMax*capacitanceF
  // Initial charging current can exceed steady-state divider current.
  const maximumCurrent=highMax/topLow+leakageA
  if(minimumHigh<vih || maximumHigh>inputMax || maximumLow>vil || -error<inputMin ||
     riseTime>riseS || maximumCurrent>driveA || maximumCurrent**2*(topHigh-sourceOhms)>watts ||
     maximumHigh**2/bottomLow>watts)continue
  return {rTop,rBottom,actualVolts:highMax*rBottom/(rTop+rBottom),minimumHigh,maximumHigh,maximumLow,riseTime}
 }
 return null
}
function planVoltageDivider(circuit,{source,target,ground,evidence,edges}={}){
 const topology=source&&target&&ground&&correctionTopology(circuit,source,target,ground,edges)
 if(!topology)return {approved:false,status:'insufficient-evidence',reason:'Select a direct physical signal wire, an isolated target and a separate return terminal.'}
 const values=qualifyDivider(evidence)
 if(!values)return {approved:false,status:'insufficient-evidence',reason:'Automatic insertion requires documented limits and a resistor pair that satisfies them. Review level translation manually if these limits are unknown or incompatible.'}
 return {kind:'voltage-divider',approved:false,status:'conditional',values,source,target,ground,topology,evidence:{...evidence},description:'Insert two series resistors between source and protected input'}
}
function stageCorrection(circuit,plan,parts){if(!plan||plan.approved!==true||plan.status!=='conditional')throw Error('Explicit approval and conditional plan required');const correctionFor=JSON.stringify([plan.source,plan.target,plan.ground]);if((circuit.loads||[]).some(l=>l.correctionKind==='voltage-divider'&&l.correctionFor===correctionFor))throw Error('This correction is already applied.');const before=structuredClone(circuit),base=circuit.loads.length,def=(name,w=80,h=28)=>({type:'module',name,art:'generic',w,h,pads:[{id:'P1',label:'1',kind:'passive',x:0,y:h/2},{id:'P2',label:'2',kind:'passive',x:w,y:h/2}],note:'Correction component; value documented in parent plan'});const r1={...parts.peripheral(def('Rdiv-top 10kΩ')),value:plan.values.rTop,correction:true,correctionKind:'voltage-divider',correctionFor,x:260,y:80},r2={...parts.peripheral(def('Rdiv-bottom '+plan.values.rBottom+'Ω')),value:plan.values.rBottom,correction:true,correctionKind:'voltage-divider',correctionFor,x:260,y:150};const source=plan.source,target=plan.target,ground=plan.ground;circuit.wires=(circuit.wires||[]).filter(([a,b])=>!((a.i===source.i&&a.pad===source.pad&&b.i===target.i&&b.pad===target.pad)||(b.i===source.i&&b.pad===source.pad&&a.i===target.i&&a.pad===target.pad)));circuit.loads.push(r1,r2);const i1=base,i2=base+1;parts.connect(circuit,source,{i:i1,pad:'P1'});parts.connect(circuit,{i:i1,pad:'P2'},{i:i2,pad:'P1'});parts.connect(circuit,{i:i2,pad:'P2'},ground);parts.connect(circuit,{i:i1,pad:'P2'},target);return {before,after:structuredClone(circuit),inserted:[i1,i2],values:plan.values}}

function applyCorrection(circuit, plan, parts) {
 if(!plan?.approved || plan.status!=='conditional')throw Error('Explicit approval and conditional plan required')
 const topology=correctionTopology(circuit,plan.source,plan.target,plan.ground,parts.edges?.(circuit))
 if(!topology || topology!==plan.topology)throw Error('Correction topology changed or is ambiguous. Refresh the preview.')
 const values=qualifyDivider(plan.evidence)
 if(!values || values.rTop!==plan.values?.rTop || values.rBottom!==plan.values?.rBottom)throw Error('Divider limits no longer support this correction.')
 const draft = structuredClone(circuit)
 const result = stageCorrection(draft, plan, parts)
 const same = (a,b) => a.i === b.i && a.pad === b.pad
 const wired = (a,b) => draft.wires.some(([x,y]) => (same(x,a) && same(y,b)) || (same(x,b) && same(y,a)))
 const [top,bottom] = result.inserted
 const midpoint = {i:top,pad:'P2'}
 if (!wired(plan.source,{i:top,pad:'P1'}) || !wired(midpoint,{i:bottom,pad:'P1'}) ||
     !wired({i:bottom,pad:'P2'},plan.ground) || !wired(midpoint,plan.target)) {
  throw Error('Correction wiring was incomplete. The circuit was left unchanged.')
 }
 const projected = parts.edges?.(draft) || draft.wires
 if (projected.some(([a,b]) => (same(a,plan.source) && same(b,plan.target)) ||
     (same(b,plan.source) && same(a,plan.target)))) {
  throw Error('The original connection still exists as a pin assignment. The circuit was left unchanged.')
 }
 circuit.loads = draft.loads
 circuit.wires = draft.wires
 return result
}
if(typeof module!=='undefined')module.exports={calculateDivider,calculateBiasResistor,planVoltageDivider,applyCorrection,qualifyDivider};else window.CircuitMindCorrections={calculateDivider,calculateBiasResistor,planVoltageDivider,applyCorrection,dividerInputs}

// Reusable, approval-gated physical correction engine.
function calculateDivider(sourceVolts,targetMaxVolts){if(!(sourceVolts>targetMaxVolts&&targetMaxVolts>0))return null;const rTop=10000,rBottom=Math.max(100,Math.floor(rTop*targetMaxVolts/(sourceVolts-targetMaxVolts))-1),actual=sourceVolts*rBottom/(rTop+rBottom);if(actual>targetMaxVolts)return null;return {rTop,rBottom,actualVolts:actual,tolerance:'nominal values; verify resistor tolerance and input transient'}}
function planVoltageDivider(circuit,{source,target,ground,sourceVolts=5,targetMaxVolts=3.3}={}){const values=calculateDivider(sourceVolts,targetMaxVolts);if(!values||!source||!target||!ground)return {approved:false,status:'insufficient-evidence',reason:'Need source, protected target, ground and documented voltage limits'};return {kind:'voltage-divider',approved:false,status:'conditional',values,source,target,ground,description:'Insert two series resistors between source and protected input'} }
function stageCorrection(circuit,plan,parts){if(!plan||plan.approved!==true||plan.status!=='conditional')throw Error('Explicit approval and conditional plan required');const correctionFor=JSON.stringify([plan.source,plan.target,plan.ground]);if((circuit.loads||[]).some(l=>l.correctionKind==='voltage-divider'&&l.correctionFor===correctionFor))throw Error('This correction is already applied.');const before=structuredClone(circuit),base=circuit.loads.length,def=(name,w=80,h=28)=>({type:'module',name,art:'generic',w,h,pads:[{id:'P1',label:'1',kind:'passive',x:0,y:h/2},{id:'P2',label:'2',kind:'passive',x:w,y:h/2}],note:'Correction component; value documented in parent plan'});const r1={...parts.peripheral(def('Rdiv-top 10kΩ')),value:plan.values.rTop,correction:true,correctionKind:'voltage-divider',correctionFor,x:260,y:80},r2={...parts.peripheral(def('Rdiv-bottom '+plan.values.rBottom+'Ω')),value:plan.values.rBottom,correction:true,correctionKind:'voltage-divider',correctionFor,x:260,y:150};const source=plan.source,target=plan.target,ground=plan.ground;circuit.wires=(circuit.wires||[]).filter(([a,b])=>!((a.i===source.i&&a.pad===source.pad&&b.i===target.i&&b.pad===target.pad)||(b.i===source.i&&b.pad===source.pad&&a.i===target.i&&a.pad===target.pad)));circuit.loads.push(r1,r2);const i1=base,i2=base+1;parts.connect(circuit,source,{i:i1,pad:'P1'});parts.connect(circuit,{i:i1,pad:'P2'},{i:i2,pad:'P1'});parts.connect(circuit,{i:i2,pad:'P2'},ground);parts.connect(circuit,{i:i1,pad:'P2'},target);return {before,after:structuredClone(circuit),inserted:[i1,i2],values:plan.values}}

function applyCorrection(circuit, plan, parts) {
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
 circuit.loads = draft.loads
 circuit.wires = draft.wires
 return result
}
if(typeof module!=='undefined')module.exports={calculateDivider,planVoltageDivider,applyCorrection};else window.CircuitMindCorrections={calculateDivider,planVoltageDivider,applyCorrection}

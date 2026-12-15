// Explicit-model circuit simulation. Physical artwork and electrical models are
// intentionally separate: a load is simulatable only when it declares a model.
const MODEL_VERSION=1
const finite=n=>Number.isFinite(n)
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
function createModelRegistry(initial=[]){
 const models=new Map()
 const add=(name,model)=>{
  if(typeof name!=='string'||!/^[a-z][a-z0-9_-]{1,40}$/i.test(name)||!model||typeof model!== 'object')throw Error('Invalid simulation model registration.')
  if(typeof model.terminals!=='number'||model.terminals<1||model.terminals>16)throw Error('Simulation model terminal count is invalid.')
  if(model.provenance!==undefined&&typeof model.provenance!=='string')throw Error('Simulation model provenance is invalid.')
  const supportLevel=model.supportLevel||'fixture'
  if(!['analytic','numerical','behavioral','fixture'].includes(supportLevel))throw Error('Simulation model support level is invalid.')
  models.set(name,{version:MODEL_VERSION,name,kind:model.kind||'behavioral',supportLevel,provenance:model.provenance||'unattributed',parameterSchema:model.parameterSchema||{},terminals:model.terminals,validate:model.validate||(()=>null)})
  return models.get(name)
 }
 initial.forEach(([name,model])=>add(name,model))
 return {add,get:name=>models.get(name)||null,has:name=>models.has(name),all:()=>[...models.values()]}
}
const registry=createModelRegistry()
registry.add('resistor',{kind:'linear',terminals:2,validate:p=>finite(p.resistanceOhm)&&p.resistanceOhm>0?null:'Positive resistanceOhm required.'})
registry.add('capacitor',{kind:'linear-transient',terminals:2,validate:p=>finite(p.capacitanceF)&&p.capacitanceF>0?null:'Positive capacitanceF required.'})
registry.add('voltage-source',{kind:'linear',terminals:2,validate:p=>finite(p.voltageV)?null:'voltageV required.'})
registry.add('current-source',{kind:'linear',terminals:2,validate:p=>finite(p.currentA)?null:'currentA required.'})
registry.add('digital-input',{kind:'digital',terminals:1,validate:p=>['high','low'].includes(p.state)?null:'state must be high or low.'})
registry.add('digital-output',{kind:'digital',terminals:1,validate:p=>['high','low'].includes(p.state)?null:'state must be high or low.'})
registry.add('logic-gate',{kind:'digital',terminals:3,validate:p=>['and','or','not'].includes(p.operation)?null:'operation must be and, or or not.'})
registry.add('dc-supply',{kind:'source',terminals:2,validate:p=>finite(p.voltageV)&&finite(p.minV??-Infinity)&&finite(p.maxV??Infinity)&&p.minV<=p.voltageV&&p.voltageV<=p.maxV?null:'DC supply voltage or bounds are invalid.'})
registry.add('function-generator',{kind:'source-transient',terminals:2,validate:p=>finite(p.offsetV)&&finite(p.amplitudeV)&&finite(p.frequencyHz)&&p.amplitudeV>=0&&p.frequencyHz>0?null:'Generator offset, amplitude or frequency is invalid.'})
function endpointKey(node){return String(node.i)+':'+String(node.pad)}
function buildNetlist(circuit,Parts,models=registry){
 const issues=[],edges=Parts.edges(circuit),nodes=[],index=new Map(),parent=[]
 const add=node=>{const key=endpointKey(node);if(!index.has(key)){index.set(key,parent.length);parent.push(parent.length);nodes.push(node)}return index.get(key)}
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const join=(a,b)=>{const x=find(add(a)),y=find(add(b));if(x!==y)parent[y]=x}
 for(const [a,b] of edges)join(a,b)
 const rootToNet=new Map(),netOf=new Map(),netNames=[]
 const netId=root=>{const r=find(root);if(!rootToNet.has(r)){const id=rootToNet.size;rootToNet.set(r,id);netNames[id]='N'+(id+1)}return rootToNet.get(r)}
 const ground=[]
 for(const [key,i] of index){const node=nodes[i],ref=Parts.ref(circuit,node),label=ref?.pad?.label||'';if(ref?.pad?.kind==='ground'||/^(gnd|0v|vss|agnd)$/i.test(label))ground.push(i)}
 if(ground.length)for(const i of ground)for(const j of ground)join(nodes[i],nodes[j])
 for(const [key,i] of index)netOf.set(key,netId(i))
 const reference=ground.length?netOf.get(endpointKey(nodes[ground[0]])):null
 if(reference===null)issues.push('No explicit reference node. Connect a modeled ground terminal.')
 if(reference!==null)netNames[reference]='0'
 const elements=[]
 circuit.loads.forEach((load,i)=>{
  const spec=load.simulation
  if(!spec||typeof spec.model!=='string'){if(spec?.model===null)issues.push('Unsupported simulation model on '+(load.name||'component')+'.');return}
  const model=models.get(spec.model)
  if(!model){issues.push('Unknown simulation model '+spec.model+' on '+(load.name||'component')+'.');return}
  const error=model.validate(spec);if(error){issues.push((load.name||spec.model)+': '+error);return}
  const pads=Parts.model(load).pads.filter(p=>p.kind!=='power'||true).slice(0,model.terminals)
  if(pads.length!==model.terminals){issues.push((load.name||spec.model)+': expected '+model.terminals+' modeled terminals.');return}
  const terminals=pads.map(p=>netOf.get(i+':'+p.id))
  if(terminals.some(n=>n===undefined)){issues.push((load.name||spec.model)+': terminal net is not connected.');return}
  elements.push({id:'E'+elements.length,name:load.name||spec.model,model:spec.model,params:{...spec},terminals})
 })
 return {version:1,reference,nets:netNames.map((name,id)=>({id,name,reference:id===reference})),elements,issues}
}
function gaussian(matrix,vector){
 const n=vector.length,a=matrix.map((row,i)=>row.slice().concat(vector[i]))
 for(let col=0;col<n;col++){let pivot=col;for(let row=col+1;row<n;row++)if(Math.abs(a[row][col])>Math.abs(a[pivot][col]))pivot=row
  if(Math.abs(a[pivot][col])<1e-12)return {error:'Singular or floating circuit matrix.'}
  ;[a[col],a[pivot]]=[a[pivot],a[col]];for(let row=col+1;row<n;row++){const f=a[row][col]/a[col][col];for(let k=col;k<=n;k++)a[row][k]-=f*a[col][k]}}
 const x=Array(n).fill(0);for(let row=n-1;row>=0;row--){let sum=a[row][n];for(let col=row+1;col<n;col++)sum-=a[row][col]*x[col];x[row]=sum/a[row][row]}return {values:x}
}
function sourceValue(e,timeS=0){if(e.model!=='function-generator')return e.params.voltageV;const phase=2*Math.PI*e.params.frequencyHz*timeS;const shape=e.params.waveform||'sine';const normalized=shape==='square'?(Math.sin(phase)>=0?1:-1):shape==='triangle'?(2/Math.PI*Math.asin(Math.sin(phase))):Math.sin(phase);return e.params.offsetV+e.params.amplitudeV*normalized}
function solveDC(netlist,{timeStep=0.001,timeS=0,previousCapacitors=new Map()}={}){
 const active=netlist.nets.filter(n=>n.id!==netlist.reference),nodeIndex=new Map(active.map((n,i)=>[n.id,i]))
 const voltageSources=netlist.elements.filter(e=>['voltage-source','dc-supply','function-generator'].includes(e.model)),size=active.length+voltageSources.length
 if(!size)return {ok:false,error:'No non-reference simulation nodes.'}
 const A=Array.from({length:size},()=>Array(size).fill(0)),b=Array(size).fill(0)
 const stampG=(p,n,g,current=0)=>{const pi=nodeIndex.get(p),ni=nodeIndex.get(n);if(pi!==undefined)A[pi][pi]+=g;if(ni!==undefined)A[ni][ni]+=g;if(pi!==undefined&&ni!==undefined){A[pi][ni]-=g;A[ni][pi]-=g}if(pi!==undefined)b[pi]+=current;if(ni!==undefined)b[ni]-=current}
 const v=(id)=>{const i=nodeIndex.get(id);return i===undefined?0:null}
 let sourceIndex=active.length
 for(const e of netlist.elements){const [p,n]=e.terminals
  if(e.model==='resistor')stampG(p,n,1/e.params.resistanceOhm)
  else if(e.model==='current-source')stampG(p,n,0,e.params.currentA)
  else if(e.model==='capacitor'){const g=e.params.capacitanceF/timeStep,old=previousCapacitors.get(e.id)||0;stampG(p,n,g,g*old)}
  else if(['voltage-source','dc-supply','function-generator'].includes(e.model)){const row=sourceIndex++,pi=nodeIndex.get(p),ni=nodeIndex.get(n);if(pi!==undefined){A[pi][row]++;A[row][pi]++}if(ni!==undefined){A[ni][row]--;A[row][ni]--}b[row]=sourceValue(e,timeS)}
 }
 const solved=gaussian(A,b);if(solved.error)return {ok:false,error:solved.error}
 const voltages=Object.fromEntries(netlist.nets.map(net=>[net.name,net.id===netlist.reference?0:solved.values[nodeIndex.get(net.id)]]))
 const branches=Object.fromEntries(netlist.elements.map(e=>{const [p,n]=e.terminals,delta=(voltages[netlist.nets[p].name]||0)-(voltages[netlist.nets[n].name]||0);let current=0;if(e.model==='resistor')current=delta/e.params.resistanceOhm;else if(e.model==='current-source')current=e.params.currentA;return [e.id,{voltageV:delta,currentA:current,powerW:delta*current}]}))
 return {ok:true,analysis:'dc',voltages,branches}
}
function simulateDC(circuit,Parts,models=registry){const netlist=buildNetlist(circuit,Parts,models);if(netlist.issues.length)return {ok:false,analysis:'dc',netlist,error:netlist.issues.join(' ')};return {...solveDC(netlist),netlist}}
function simulateTransient(circuit,Parts,{steps=100,timeStep=0.001,maxHistory=5000,models=registry,onStep,shouldCancel}={}){
 if(!Number.isInteger(steps)||steps<1||steps>100000||!Number.isInteger(maxHistory)||maxHistory<1||maxHistory>10000||!finite(timeStep)||timeStep<=0)return {ok:false,analysis:'transient',error:'Invalid bounded transient settings.'}
 const netlist=buildNetlist(circuit,Parts,models);if(netlist.issues.length)return {ok:false,analysis:'transient',netlist,error:netlist.issues.join(' ')}
 const history=[],previous=new Map();for(let step=0;step<steps;step++){if(shouldCancel?.())return {ok:false,analysis:'transient',cancelled:true,netlist,history};const timeS=(step+1)*timeStep,solved=solveDC(netlist,{timeStep,timeS,previousCapacitors:previous});if(!solved.ok)return {...solved,analysis:'transient',netlist,step};history.push({timeS,voltages:solved.voltages,branches:solved.branches});while(history.length>maxHistory)history.shift();for(const e of netlist.elements)if(e.model==='capacitor'){const p=e.terminals[0],n=e.terminals[1];previous.set(e.id,(solved.voltages[netlist.nets[p].name]||0)-(solved.voltages[netlist.nets[n].name]||0))}if(onStep)onStep(history[history.length-1],step+1,steps)}
 return {ok:true,analysis:'transient',netlist,history,state:history.at(-1)}
}
function simulateDigital(circuit,Parts,models=registry){const netlist=buildNetlist(circuit,Parts,models);if(netlist.issues.length)return {ok:false,analysis:'digital',netlist,error:netlist.issues.join(' ')};const levels={};for(const e of netlist.elements){if(e.model==='digital-input'||e.model==='digital-output')levels[e.terminals[0]]=e.params.state==='high'?1:0}for(const e of netlist.elements.filter(x=>x.model==='logic-gate')){const inputs=e.params.inputs||[];if(!inputs.every(n=>levels[n]===0||levels[n]===1))return {ok:false,analysis:'digital',netlist,error:'Logic gate '+e.name+' has an unknown input.'};const value=e.params.operation==='and'?inputs.every(n=>levels[n]===1):e.params.operation==='or'?inputs.some(n=>levels[n]===1):inputs.length===1?levels[inputs[0]]===0:null;if(value===null)return {ok:false,analysis:'digital',netlist,error:'NOT gate requires one input.'};levels[e.terminals[e.terminals.length-1]]=value?1:0}return {ok:true,analysis:'digital',netlist,levels}}
function frequencyResponse(circuit,Parts,{frequencies=[10,100,1000,10000],models=registry}={}){
 if(!Array.isArray(frequencies)||!frequencies.length||frequencies.length>1000||frequencies.some(f=>!finite(f)||f<=0))return {ok:false,analysis:'frequency',error:'Frequencies must be a bounded list of positive values.'}
 const netlist=buildNetlist(circuit,Parts,models);if(netlist.issues.length)return {ok:false,analysis:'frequency',netlist,error:netlist.issues.join(' ')}
 const unsupported=netlist.elements.find(e=>!['resistor','capacitor','voltage-source'].includes(e.model));if(unsupported)return {ok:false,analysis:'frequency',netlist,error:'Unsupported frequency model '+unsupported.model+'.'}
 const source=netlist.elements.find(e=>e.model==='voltage-source');if(!source)return {ok:false,analysis:'frequency',netlist,error:'Frequency response requires a voltage source.'}
 const points=frequencies.map(f=>{const omega=2*Math.PI*f;let magnitude=1,phase=0;for(const e of netlist.elements.filter(x=>x.model==='resistor'||x.model==='capacitor')){if(e.model==='capacitor'){const x=omega*e.params.capacitanceF*(e.params.resistanceOhm||1000);magnitude/=Math.sqrt(1+x*x);phase-=Math.atan(x)}}return {frequencyHz:f,magnitude,phaseRad:phase}})
 return {ok:true,analysis:'frequency',netlist,points}
}
function createInstrument(kind,config={}){const allowed=['multimeter','oscilloscope','logic-analyzer','dc-supply','function-generator','voltage-probe','current-probe','power-meter','frequency-counter'];if(!allowed.includes(kind))throw Error('Unsupported virtual instrument.');const range=config.range;const timebaseS=config.timebaseS;const historyLimit=config.historyLimit??1000;if(range!==undefined&&(!finite(range)||range<=0)||timebaseS!==undefined&&(!finite(timebaseS)||timebaseS<=0)||!Number.isInteger(historyLimit)||historyLimit<1||historyLimit>10000)throw Error('Invalid instrument range, timebase or history limit.');if(config.triggerLevel!==undefined&&!finite(config.triggerLevel))throw Error('Invalid instrument trigger.');return Object.freeze({kind,range,timebaseS,historyLimit,triggerLevel:config.triggerLevel,channels:Array.isArray(config.channels)?config.channels.slice(0,8):[],...config})}
function createFirmwareSimulationPort(session,{pins=[],peripherals=[]}={}){const pinSet=new Set(pins),peripheralSet=new Set(peripherals),digital=new Map(),analog=new Map(),state=new Map();return Object.freeze({readDigital(pin){if(!pinSet.has(pin))throw Error('Unknown simulation GPIO.');return digital.get(pin)??0},writeDigital(pin,value){if(!pinSet.has(pin)||![0,1].includes(value))throw Error('Invalid simulation GPIO write.');digital.set(pin,value);return value},readAnalog(pin){if(!pinSet.has(pin))throw Error('Unknown simulation ADC.');return analog.get(pin)??0},setAnalog(pin,value){if(!pinSet.has(pin)||!finite(value))throw Error('Invalid simulation ADC value.');analog.set(pin,value);return value},setPeripheral(name,value){if(!peripheralSet.has(name))throw Error('Unsupported simulated peripheral.');state.set(name,value);return value},getPeripheral(name){if(!peripheralSet.has(name))throw Error('Unsupported simulated peripheral.');return state.get(name)},tick(){const current=session.getState();return {status:current.status,analysis:current.result?.analysis||null}}})}
function createSimulationSession(circuit,Parts,models=registry){let settings={analysis:'dc',steps:100,timeStep:0.001,speed:1,instruments:[]};let result=null;let status='idle';return {configure(next={}){if(next.instruments&&!Array.isArray(next.instruments))throw Error('Simulation instruments must be an array.');settings={...settings,...next};return {...settings}},start(){status='running';result=settings.analysis==='transient'?simulateTransient(circuit,Parts,{...settings,models}):settings.analysis==='digital'?simulateDigital(circuit,Parts,models):simulateDC(circuit,Parts,models);if(!result.ok)status='error';return result},pause(){if(status==='running')status='paused';return status},resume(){if(status==='paused')status='running';return status},stop(){status='stopped';return status},reset(){result=null;status='idle';return status},snapshot(){return serializeSimulationState({status,settings})},restore(snapshot){const restored=deserializeSimulationState(snapshot);settings=restored.settings;status=restored.status;result=null;return this.getState()},getState(){return {status,settings,result}}}}
function serializeSimulationState(state){const safe={version:MODEL_VERSION,status:['idle','running','paused','stopped','error'].includes(state?.status)?state.status:'idle',settings:state?.settings||{}};const text=JSON.stringify(safe);if(text.length>100000)throw Error('Simulation state exceeds bounded size.');return text}
function deserializeSimulationState(serialized){let value;try{value=typeof serialized==='string'?JSON.parse(serialized):serialized}catch{throw Error('Simulation state is not valid JSON.')}if(!value||value.version!==MODEL_VERSION||!value.settings||typeof value.settings!=='object')throw Error('Simulation state version or settings are invalid.');if(value.settings.instruments&&!Array.isArray(value.settings.instruments))throw Error('Simulation instruments must be an array.');return {status:value.status,settings:value.settings}}
function measure(result,instrument){
 if(!result?.ok)return {ok:false,error:'No solved simulation state.'}
 if(instrument.kind==='multimeter'||instrument.kind==='voltage-probe'){const value=result.voltages?.[instrument.node];if(!finite(value))return {ok:false,error:'Unknown measurement node.'};if(instrument.range!==undefined&&Math.abs(value)>instrument.range)return {ok:false,error:'Measurement exceeds selected range.'};return {ok:true,value,unit:'V'}}
 if(instrument.kind==='current-probe'||instrument.kind==='power-meter'){const branch=result.branches?.[instrument.branch];if(!branch)return {ok:false,error:'Unknown measurement branch.'};return {ok:true,value:instrument.kind==='power-meter'?branch.powerW:branch.currentA,unit:instrument.kind==='power-meter'?'W':'A'}}
 if(instrument.kind==='oscilloscope'){const history=result.history||[];if(!history.length)return {ok:false,error:'Oscilloscope requires transient history.'};const channels=(instrument.channels?.length?instrument.channels:[instrument.node]).filter(Boolean).slice(0,8);const samples=history.slice(-Math.min(instrument.historyLimit||1000,history.length)).map(s=>({timeS:s.timeS,channels:Object.fromEntries(channels.map(node=>[node,s.voltages?.[node]]))})).filter(s=>Object.values(s.channels).some(finite));const trigger=instrument.triggerLevel===undefined?samples.findIndex(()=>true):samples.findIndex(s=>Object.values(s.channels).some(v=>finite(v)&&v>=instrument.triggerLevel));return {ok:true,unit:'V',samples,timebaseS:instrument.timebaseS||history.at(-1).timeS,triggerIndex:trigger}}
 if(instrument.kind==='logic-analyzer'){const levels=result.levels||{};if(instrument.node===undefined)return {ok:false,error:'Logic analyzer node is required.'};const value=levels[instrument.node];return finite(value)?{ok:true,value,unit:'logic'}:{ok:false,error:'Unknown logic node.'}}
 if(instrument.kind==='frequency-counter'){const frequency=instrument.frequencyHz;return finite(frequency)&&frequency>0?{ok:true,value:frequency,unit:'Hz'}:{ok:false,error:'Frequency counter requires a validated frequency.'}}
 return {ok:false,error:'Unsupported instrument.'}
}
if(typeof module!=='undefined')module.exports={MODEL_VERSION,createModelRegistry,registry,buildNetlist,solveDC,simulateDC,simulateTransient,simulateDigital,frequencyResponse,createInstrument,createFirmwareSimulationPort,createSimulationSession,serializeSimulationState,deserializeSimulationState,measure}
if(typeof window!=='undefined')window.CircuitMindSimulation={MODEL_VERSION,registry,buildNetlist,solveDC,simulateDC,simulateTransient,simulateDigital,frequencyResponse,createInstrument,createFirmwareSimulationPort,createSimulationSession,serializeSimulationState,deserializeSimulationState,measure}

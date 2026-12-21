// Explicit-model circuit simulation. Physical artwork and electrical models are
// intentionally separate: a load is simulatable only when it declares a model.
const MODEL_VERSION=1
const finite=n=>Number.isFinite(n)
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const boardPassiveLookup=typeof module!=='undefined'?require('./board-passive-lookup'):window.CircuitMindBoardPassiveLookup
// Bind a partial model only to the exact documented board and its mapped pins.
// A matching family name or a user-provided simulation property is insufficient.
function boardPassiveFor(definition){return boardPassiveLookup?.find(definition)||null}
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
registry.add('dc-supply',{kind:'source',terminals:2,validate:p=>finite(p.voltageV)&&(p.minV===undefined||finite(p.minV))&&(p.maxV===undefined||finite(p.maxV))&&(p.minV===undefined||p.minV<=p.voltageV)&&(p.maxV===undefined||p.voltageV<=p.maxV)&&(p.currentLimitA===undefined||finite(p.currentLimitA)&&p.currentLimitA>0)?null:'DC supply voltage, bounds or current limit are invalid.'})
registry.add('function-generator',{kind:'source-transient',terminals:2,validate:p=>finite(p.offsetV)&&finite(p.amplitudeV)&&finite(p.frequencyHz)&&p.amplitudeV>=0&&p.frequencyHz>0?null:'Generator offset, amplitude or frequency is invalid.'})
function endpointKey(node){return String(node.i)+':'+String(node.pad)}
function buildNetlist(circuit,Parts,models=registry){
 const issues=[],warnings=[],unsupportedLoads=[],edges=Parts.electricalEdges?Parts.electricalEdges(circuit):Parts.edges(circuit),nodes=[],index=new Map(),parent=[]
 const add=node=>{const key=endpointKey(node);if(!index.has(key)){index.set(key,parent.length);parent.push(parent.length);nodes.push(node)}return index.get(key)}
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const join=(a,b)=>{const x=find(add(a)),y=find(add(b));if(x!==y)parent[y]=x}
 for(const [a,b] of edges)join(a,b)
 const touched=new Set(edges.flatMap(pair=>pair.map(endpointKey))),passiveBoards=new Map()
 circuit.loads.forEach((load,i)=>{
  if(load.simulation)return
  const model=boardPassiveFor(Parts.model(load))
  if(!model)return
  const nets=new Map()
  for(const pin of model.pins){
   const node={i,pad:pin.id}
   if(!touched.has(endpointKey(node)))continue
   if(nets.has(pin.net))join(nets.get(pin.net),node)
   else nets.set(pin.net,node)
  }
  passiveBoards.set(i,{model,nets})
 })
 const rootToNet=new Map(),netOf=new Map(),netNames=[]
 const netId=root=>{const r=find(root);if(!rootToNet.has(r)){const id=rootToNet.size;rootToNet.set(r,id);netNames[id]='N'+(id+1)}return rootToNet.get(r)}
 const ground=[]
 for(const [key,i] of index){const node=nodes[i],ref=Parts.ref(circuit,node),label=ref?.pad?.label||'';if(ref?.pad?.kind==='ground'||/^(gnd|0v|vss|agnd)$/i.test(label))ground.push(i)}
 const groundRoots=new Set(ground.map(find))
 if(groundRoots.size>1)warnings.push('Disconnected ground domains remain separate; connect an explicit physical return path before combining measurements.')
 for(const [key,i] of index)netOf.set(key,netId(i))
 const reference=ground.length?netOf.get(endpointKey(nodes[ground[0]])):null
 if(reference===null)issues.push('No explicit reference node. Connect a modeled ground terminal.')
 if(reference!==null)netNames[reference]='0'
 const elements=[]
 circuit.loads.forEach((load,i)=>{
  const spec=load.simulation
  const partial=passiveBoards.get(i)
  if(partial){
   let modeled=0
   for(const part of partial.model.elements){
    const [a,b]=part.nets.map(net=>partial.nets.get(net))
    if(!a||!b)continue
    const terminals=[netOf.get(endpointKey(a)),netOf.get(endpointKey(b))]
    if(terminals.some(n=>n===undefined))continue
    elements.push({id:'E'+elements.length,name:(load.name||'Board')+' · '+part.name,model:part.model,
     params:{...part,source:partial.model.source,sourceSha256:partial.model.sha256},terminals})
    modeled++
   }
   unsupportedLoads.push({index:i,name:load.name||'component',modeledPassives:modeled,
    reason:'Source-backed external passive connections only; active circuitry and unmapped connections remain unmodeled.'})
   return
  }
  if(!spec||typeof spec.model!=='string'){unsupportedLoads.push({index:i,name:load.name||'component',reason:'No validated simulation model declared.'});return}
  const model=models.get(spec.model)
  if(!model){issues.push('Unknown simulation model '+spec.model+' on '+(load.name||'component')+'.');return}
  const error=model.validate(spec);if(error){issues.push((load.name||spec.model)+': '+error);return}
  const definition=Parts.model(load),requested=Array.isArray(spec.terminals)?spec.terminals:(spec.terminalMap&&typeof spec.terminalMap==='object'?Object.values(spec.terminalMap):null)
  const pads=requested?requested.map(id=>definition.pads.find(p=>p.id===id)).filter(Boolean):definition.pads.filter(p=>p.kind!=='power'||true).slice(0,model.terminals)
  if(pads.length!==model.terminals){issues.push((load.name||spec.model)+': expected '+model.terminals+' modeled terminals.');return}
  const terminals=pads.map(p=>netOf.get(i+':'+p.id))
  if(terminals.some(n=>n===undefined)){issues.push((load.name||spec.model)+': terminal net is not connected.');return}
  elements.push({id:'E'+elements.length,name:load.name||spec.model,model:spec.model,params:{...spec},terminals})
 })
 const status=issues.length?'unsupported':unsupportedLoads.length?'partial':'complete'
 return {version:1,reference,nets:netNames.map((name,id)=>({id,name,reference:id===reference})),endpointNets:Object.fromEntries([...netOf].map(([key,id])=>[key,netNames[id]])),elements,issues,warnings,unsupportedLoads,status}
}
function gaussian(matrix,vector){
 const n=vector.length,a=matrix.map((row,i)=>row.slice().concat(vector[i]))
 for(let col=0;col<n;col++){let pivot=col;for(let row=col+1;row<n;row++)if(Math.abs(a[row][col])>Math.abs(a[pivot][col]))pivot=row
  if(Math.abs(a[pivot][col])<1e-12)return {error:'Singular or floating circuit matrix.'}
  ;[a[col],a[pivot]]=[a[pivot],a[col]];for(let row=col+1;row<n;row++){const f=a[row][col]/a[col][col];for(let k=col;k<=n;k++)a[row][k]-=f*a[col][k]}}
 const x=Array(n).fill(0);for(let row=n-1;row>=0;row--){let sum=a[row][n];for(let col=row+1;col<n;col++)sum-=a[row][col]*x[col];x[row]=sum/a[row][row]}return {values:x}
}
function sourceValue(e,timeS=0,override){const params=override&&typeof override==='object'?{...e.params,...override}:e.params;if(e.model!=='function-generator')return params.voltageV;const phase=2*Math.PI*params.frequencyHz*timeS,shape=params.waveform||'sine',duty=clamp(params.dutyCycle??50,1,99)/100,fraction=((phase/(2*Math.PI))%1+1)%1;const normalized=shape==='square'?(fraction<duty?1:-1):shape==='triangle'?(2/Math.PI*Math.asin(Math.sin(phase))):Math.sin(phase);return params.offsetV+params.amplitudeV*normalized}
function solveDC(netlist,{timeStep=0.001,timeS=0,previousCapacitors=new Map(),sourceOverrides={},steadyState=true}={}){
 const active=netlist.nets.filter(n=>n.id!==netlist.reference),nodeIndex=new Map(active.map((n,i)=>[n.id,i]))
 const voltageSources=netlist.elements.filter(e=>['voltage-source','dc-supply','function-generator'].includes(e.model)),size=active.length+voltageSources.length
 if(!size)return {ok:false,error:'No non-reference simulation nodes.'}
 const A=Array.from({length:size},()=>Array(size).fill(0)),b=Array(size).fill(0)
 const stampG=(p,n,g,current=0)=>{const pi=nodeIndex.get(p),ni=nodeIndex.get(n);if(pi!==undefined)A[pi][pi]+=g;if(ni!==undefined)A[ni][ni]+=g;if(pi!==undefined&&ni!==undefined){A[pi][ni]-=g;A[ni][pi]-=g}if(pi!==undefined)b[pi]+=current;if(ni!==undefined)b[ni]-=current}
 const v=(id)=>{const i=nodeIndex.get(id);return i===undefined?0:null}
 let sourceIndex=active.length,sourceRows=new Map()
 for(const e of netlist.elements){const [p,n]=e.terminals
  if(e.model==='resistor')stampG(p,n,1/e.params.resistanceOhm)
  else if(e.model==='current-source')stampG(p,n,0,e.params.currentA)
  else if(e.model==='capacitor'&&!steadyState){const g=e.params.capacitanceF/timeStep,old=previousCapacitors.get(e.id)||0;stampG(p,n,g,g*old)}
  else if(['voltage-source','dc-supply','function-generator'].includes(e.model)){const row=sourceIndex++,pi=nodeIndex.get(p),ni=nodeIndex.get(n);sourceRows.set(e.id,row);if(pi!==undefined){A[pi][row]++;A[row][pi]++}if(ni!==undefined){A[ni][row]--;A[row][ni]--}b[row]=sourceValue(e,timeS,sourceOverrides[e.id])}
 }
 const solved=gaussian(A,b);if(solved.error)return {ok:false,error:solved.error}
 const voltages=Object.fromEntries(netlist.nets.map(net=>[net.name,net.id===netlist.reference?0:solved.values[nodeIndex.get(net.id)]]))
 const branches=Object.fromEntries(netlist.elements.map(e=>{const [p,n]=e.terminals,delta=(voltages[netlist.nets[p].name]||0)-(voltages[netlist.nets[n].name]||0);let current=0;if(e.model==='resistor')current=delta/e.params.resistanceOhm;else if(e.model==='capacitor'&&!steadyState)current=e.params.capacitanceF*(delta-(previousCapacitors.get(e.id)||0))/timeStep;else if(e.model==='current-source')current=e.params.currentA;else if(sourceRows.has(e.id))current=solved.values[sourceRows.get(e.id)];return [e.id,{voltageV:delta,currentA:current,powerW:delta*current,model:e.model,name:e.name}]}))
 const energized=netlist.elements.some(e=>['voltage-source','dc-supply','function-generator'].includes(e.model)&&Math.abs(sourceValue(e,timeS,sourceOverrides[e.id])||0)>1e-12)
 return {ok:true,analysis:'dc',voltages,branches,energized}
}
function applyElementOverrides(netlist,overrides={}){for(const [id,values] of Object.entries(overrides||{})){const element=netlist.elements.find(item=>item.id===id);if(element&&values&&typeof values==='object')Object.assign(element.params,values)}return netlist}
function simulateDC(circuit,Parts,models=registry,options={}){if(!models?.get&&models&&typeof models==='object'){options=models;models=registry}const netlist=applyElementOverrides(buildNetlist(circuit,Parts,models),options.elementOverrides);if(netlist.issues.length)return {ok:false,analysis:'dc',netlist,error:netlist.issues.join(' ')};const initial=solveDC(netlist,options);if(!initial.ok)return {...initial,netlist};const supplies=netlist.elements.filter(e=>e.model==='dc-supply'&&Number.isFinite(e.params.currentLimitA)&&e.params.currentLimitA>0);if(!supplies.length)return {...initial,netlist};const limited=initial.branches&&supplies.find(e=>Math.abs(initial.branches[e.id]?.currentA||0)>e.params.currentLimitA);if(!limited)return {...initial,netlist,powerSupplies:supplies.map(e=>({id:e.id,mode:'constant-voltage',limited:false,currentA:initial.branches[e.id]?.currentA||0,currentLimitA:e.params.currentLimitA}))};const allLinear=netlist.elements.every(e=>['resistor','dc-supply'].includes(e.model));if(!allLinear)return {...initial,netlist,powerSupplies:[{id:limited.id,mode:'current-limited',limited:true,currentA:initial.branches[limited.id]?.currentA||0,currentLimitA:limited.params.currentLimitA,verification:'unknown'}],findings:[{rule:'CM-SIM-PSU-001',severity:'Unknown',message:'Power-supply current limit is exceeded, but this topology is not supported for current-limited recomputation.',recommendation:'Use a supported linear load or verify the supply with a current-limited model.'}]};const demand=Math.abs(initial.branches[limited.id]?.currentA||0),scale=limited.params.currentLimitA/demand,override={...(options.sourceOverrides||{}),[limited.id]:{voltageV:limited.params.voltageV*scale}},rerun=solveDC(netlist,{...options,sourceOverrides:override});if(!rerun.ok)return {...initial,netlist,powerSupplies:[{id:limited.id,mode:'current-limited',limited:true,currentA:demand,currentLimitA:limited.params.currentLimitA,verification:'unknown'}]};return {...rerun,netlist,powerSupplies:[{id:limited.id,mode:'constant-current',limited:true,currentA:Math.abs(rerun.branches[limited.id]?.currentA||0),currentLimitA:limited.params.currentLimitA,outputVoltageV:rerun.voltages[netlist.nets[limited.terminals[0]]?.name]||0,verification:'linear-load-recomputed'}],findings:[{rule:'CM-SIM-PSU-001',severity:'Review',message:'Power supply entered current-limited mode for a supported linear load.',consequence:'The output voltage is lower than the configured setpoint.',recommendation:'Reduce the load or raise the documented current limit.'}]}}
function simulateTransient(circuit,Parts,{steps=100,timeStep=0.001,maxHistory=5000,models=registry,onStep,shouldCancel,sourceOverrides={},elementOverrides={}}={}){
 if(!Number.isInteger(steps)||steps<1||steps>100000||!Number.isInteger(maxHistory)||maxHistory<1||maxHistory>10000||!finite(timeStep)||timeStep<=0)return {ok:false,analysis:'transient',error:'Invalid bounded transient settings.'}
 const netlist=applyElementOverrides(buildNetlist(circuit,Parts,models),elementOverrides);if(netlist.issues.length)return {ok:false,analysis:'transient',netlist,error:netlist.issues.join(' ')}
 const history=[],previous=new Map();for(let step=0;step<steps;step++){if(shouldCancel?.())return {ok:false,analysis:'transient',cancelled:true,netlist,history};const timeS=(step+1)*timeStep,solved=solveDC(netlist,{timeStep,timeS,previousCapacitors:previous,sourceOverrides,steadyState:false});if(!solved.ok)return {...solved,analysis:'transient',netlist,step};history.push({timeS,voltages:solved.voltages,branches:solved.branches});while(history.length>maxHistory)history.shift();for(const e of netlist.elements)if(e.model==='capacitor'){const p=e.terminals[0],n=e.terminals[1];previous.set(e.id,(solved.voltages[netlist.nets[p].name]||0)-(solved.voltages[netlist.nets[n].name]||0))}if(onStep)onStep(history[history.length-1],step+1,steps)}
 return {ok:true,analysis:'transient',netlist,history,state:history.at(-1)}
}
function simulateDigital(circuit,Parts,models=registry){const netlist=buildNetlist(circuit,Parts,models);if(netlist.issues.length)return {ok:false,analysis:'digital',netlist,error:netlist.issues.join(' ')};const levels={};for(const e of netlist.elements){if(e.model==='digital-input'||e.model==='digital-output')levels[e.terminals[0]]=e.params.state==='high'?1:0}for(const e of netlist.elements.filter(x=>x.model==='logic-gate')){const inputs=e.params.inputs||[];if(!inputs.every(n=>levels[n]===0||levels[n]===1))return {ok:false,analysis:'digital',netlist,error:'Logic gate '+e.name+' has an unknown input.'};const value=e.params.operation==='and'?inputs.every(n=>levels[n]===1):e.params.operation==='or'?inputs.some(n=>levels[n]===1):inputs.length===1?levels[inputs[0]]===0:null;if(value===null)return {ok:false,analysis:'digital',netlist,error:'NOT gate requires one input.'};levels[e.terminals[e.terminals.length-1]]=value?1:0}return {ok:true,analysis:'digital',netlist,levels}}
function complexGaussian(matrix,vector){const n=vector.length,a=matrix.map((row,i)=>row.map(value=>[value[0],value[1]]).concat([[vector[i][0],vector[i][1]]]));const abs=value=>Math.hypot(value[0],value[1]),mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div=(a,b)=>{const den=b[0]*b[0]+b[1]*b[1];return [ (a[0]*b[0]+a[1]*b[1])/den,(a[1]*b[0]-a[0]*b[1])/den ]},sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];for(let col=0;col<n;col++){let pivot=col;for(let row=col+1;row<n;row++)if(abs(a[row][col])>abs(a[pivot][col]))pivot=row;if(abs(a[pivot][col])<1e-12)return {error:'Singular or floating frequency-domain matrix.'};[a[col],a[pivot]]=[a[pivot],a[col]];for(let row=col+1;row<n;row++){const factor=div(a[row][col],a[col][col]);for(let k=col;k<=n;k++)a[row][k]=sub(a[row][k],mul(factor,a[col][k]))}}const x=Array(n);for(let row=n-1;row>=0;row--){let sum=a[row][n];for(let col=row+1;col<n;col++)sum=sub(sum,mul(a[row][col],x[col]));x[row]=div(sum,a[row][row])}return {values:x}}
function frequencyResponse(circuit,Parts,{frequencies=[10,100,1000,10000],models=registry,outputNode}={}){
 if(!Array.isArray(frequencies)||!frequencies.length||frequencies.length>1000||frequencies.some(f=>!finite(f)||f<=0))return {ok:false,analysis:'frequency',error:'Frequencies must be a bounded list of positive values.'}
 const netlist=buildNetlist(circuit,Parts,models);if(netlist.issues.length)return {ok:false,analysis:'frequency',netlist,error:netlist.issues.join(' ')}
 const unsupported=netlist.elements.find(e=>!['resistor','capacitor','voltage-source'].includes(e.model));if(unsupported)return {ok:false,analysis:'frequency',netlist,error:'Unsupported frequency model '+unsupported.model+'.'}
 const sources=netlist.elements.filter(e=>e.model==='voltage-source');if(sources.length!==1)return {ok:false,analysis:'frequency',netlist,error:'Frequency response requires exactly one voltage source.'}
 const source=sources[0],chosen=outputNode||netlist.nets.find(net=>net.id!==netlist.reference)?.name;if(!chosen||!netlist.nets.some(net=>net.name===chosen))return {ok:false,analysis:'frequency',netlist,error:'Select a documented output node for frequency response.'}
 const active=netlist.nets.filter(net=>net.id!==netlist.reference),nodeIndex=new Map(active.map((net,index)=>[net.id,index])),sourceRow=active.length,add=(matrix,p,n,value)=>{const pi=nodeIndex.get(p),ni=nodeIndex.get(n);if(pi!==undefined){matrix[pi][pi][0]+=value[0];matrix[pi][pi][1]+=value[1]}if(ni!==undefined){matrix[ni][ni][0]+=value[0];matrix[ni][ni][1]+=value[1]}if(pi!==undefined&&ni!==undefined){matrix[pi][ni][0]-=value[0];matrix[pi][ni][1]-=value[1];matrix[ni][pi][0]-=value[0];matrix[ni][pi][1]-=value[1]}}
 const points=frequencies.map(f=>{const size=active.length+1,A=Array.from({length:size},()=>Array.from({length:size},()=>[0,0])),b=Array.from({length:size},()=>[0,0]),omega=2*Math.PI*f;for(const element of netlist.elements){const [p,n]=element.terminals;if(element.model==='resistor')add(A,p,n,[1/element.params.resistanceOhm,0]);else if(element.model==='capacitor')add(A,p,n,[0,omega*element.params.capacitanceF]);else if(element.model==='voltage-source'){const pi=nodeIndex.get(p),ni=nodeIndex.get(n);if(pi!==undefined){A[pi][sourceRow][0]+=1;A[sourceRow][pi][0]+=1}if(ni!==undefined){A[ni][sourceRow][0]-=1;A[sourceRow][ni][0]-=1}b[sourceRow]=[element.params.voltageV||1,0]}}const solved=complexGaussian(A,b);if(solved.error)return {frequencyHz:f,error:solved.error};const output=netlist.nets.find(net=>net.name===chosen),value=output.id===netlist.reference?[0,0]:solved.values[nodeIndex.get(output.id)];return {frequencyHz:f,magnitude:Math.hypot(value[0],value[1]),phaseRad:Math.atan2(value[1],value[0]),realV:value[0],imaginaryV:value[1]}});const failure=points.find(point=>point.error);if(failure)return {ok:false,analysis:'frequency',netlist,error:failure.error};return {ok:true,analysis:'frequency',netlist,outputNode:chosen,points}
}
function createInstrument(kind,config={}){const allowed=['multimeter','oscilloscope','logic-analyzer','dc-supply','function-generator','voltage-probe','current-probe','power-meter','frequency-counter'];if(!allowed.includes(kind))throw Error('Unsupported virtual instrument.');const range=config.range;const timebaseS=config.timebaseS;const historyLimit=config.historyLimit??1000;if(range!==undefined&&(!finite(range)||range<=0)||timebaseS!==undefined&&(!finite(timebaseS)||timebaseS<=0)||!Number.isInteger(historyLimit)||historyLimit<1||historyLimit>10000)throw Error('Invalid instrument range, timebase or history limit.');if(config.triggerLevel!==undefined&&!finite(config.triggerLevel))throw Error('Invalid instrument trigger.');return Object.freeze({kind,range,timebaseS,historyLimit,triggerLevel:config.triggerLevel,channels:Array.isArray(config.channels)?config.channels.slice(0,8):[],...config})}
function createFirmwareSimulationPort(session,{pins=[],peripherals=[]}={}){const pinSet=new Set(pins),peripheralSet=new Set(peripherals),digital=new Map(),analog=new Map(),state=new Map();return Object.freeze({readDigital(pin){if(!pinSet.has(pin))throw Error('Unknown simulation GPIO.');return digital.get(pin)??0},writeDigital(pin,value){if(!pinSet.has(pin)||![0,1].includes(value))throw Error('Invalid simulation GPIO write.');digital.set(pin,value);return value},readAnalog(pin){if(!pinSet.has(pin))throw Error('Unknown simulation ADC.');return analog.get(pin)??0},setAnalog(pin,value){if(!pinSet.has(pin)||!finite(value))throw Error('Invalid simulation ADC value.');analog.set(pin,value);return value},setPeripheral(name,value){if(!peripheralSet.has(name))throw Error('Unsupported simulated peripheral.');state.set(name,value);return value},getPeripheral(name){if(!peripheralSet.has(name))throw Error('Unsupported simulated peripheral.');return state.get(name)},tick(){const current=session.getState();return {status:current.status,analysis:current.result?.analysis||null}}})}
function createSimulationSession(circuit,Parts,models=registry){let settings={analysis:'dc',steps:100,timeStep:0.001,speed:1,instruments:[],sourceOverrides:{},elementOverrides:{}};let result=null;let status='idle';return {configure(next={}){if(next.instruments&&!Array.isArray(next.instruments))throw Error('Simulation instruments must be an array.');if(next.sourceOverrides&&(typeof next.sourceOverrides!=='object'||Array.isArray(next.sourceOverrides)))throw Error('Simulation source overrides are invalid.');settings={...settings,...next};return {...settings}},start(){status='running';result=settings.analysis==='transient'?simulateTransient(circuit,Parts,{...settings,models}):settings.analysis==='digital'?simulateDigital(circuit,Parts,models):simulateDC(circuit,Parts,models,settings);if(!result.ok)status='error';return result},pause(){if(status==='running')status='paused';return status},resume(){if(status==='paused')status='running';return status},stop(){status='stopped';return status},reset(){result=null;status='idle';return status},snapshot(){return serializeSimulationState({status,settings})},restore(snapshot){const restored=deserializeSimulationState(snapshot);settings=restored.settings;status=restored.status;result=null;return this.getState()},getState(){return {status,settings,result}}}}
function serializeSimulationState(state){const safe={version:MODEL_VERSION,status:['idle','running','paused','stopped','error'].includes(state?.status)?state.status:'idle',settings:state?.settings||{}};const text=JSON.stringify(safe);if(text.length>100000)throw Error('Simulation state exceeds bounded size.');return text}
function deserializeSimulationState(serialized){let value;try{value=typeof serialized==='string'?JSON.parse(serialized):serialized}catch{throw Error('Simulation state is not valid JSON.')}if(!value||value.version!==MODEL_VERSION||!value.settings||typeof value.settings!=='object')throw Error('Simulation state version or settings are invalid.');if(value.settings.instruments&&!Array.isArray(value.settings.instruments))throw Error('Simulation instruments must be an array.');return {status:value.status,settings:value.settings}}
function measuredNode(result,node){if(node===undefined||node===null||node==='')return undefined;if(node==='COM'||node==='0'||node==='0V')return 0;return result?.voltages?.[node]}
function branchResistance(branch){if(!branch||!finite(branch.voltageV)||!finite(branch.currentA))return undefined;if(Math.abs(branch.currentA)<1e-12)return Math.abs(branch.voltageV)<1e-12?0:Infinity;return Math.abs(branch.voltageV/branch.currentA)}
function measureMultimeter(result,instrument={}){
 if(!result?.ok)return {ok:false,error:'No solved simulation state.'}
 const mode=instrument.mode||'voltage',positive=instrument.positive??instrument.node,negative=instrument.negative??'0'
 if(mode==='voltage'){
  const p=measuredNode(result,positive),n=measuredNode(result,negative);if(!finite(p)||!finite(n))return {ok:false,error:'Connect both voltage probes to documented simulation nodes.'};const value=p-n;if(instrument.range!==undefined&&(!finite(instrument.range)||instrument.range<=0))return {ok:false,error:'Select a positive voltage range.'};if(instrument.range!==undefined&&Math.abs(value)>instrument.range)return {ok:false,error:'Measurement exceeds selected voltage range.',value,unit:'V',overRange:true};return {ok:true,mode,value,unit:'V',polarity:value<0?'-':'+',positive,negative}}
 if(mode==='current'){
  if(!instrument.branch)return {ok:false,error:'Connect the current probe in series with a simulated branch.'};if(instrument.series!==true)return {ok:false,error:'Current measurement across a powered supply is unsafe; use a series branch probe.'};const branch=result.branches?.[instrument.branch];if(!branch)return {ok:false,error:'Unknown current branch.'};const value=branch.currentA;if(!finite(value))return {ok:false,error:'Current is not supported by this model.'};return {ok:true,mode,value,unit:'A',polarity:value<0?'-':'+',branch:instrument.branch}}
  if(mode==='resistance'||mode==='continuity'){
  if(result.energized&&!instrument.allowEnergized)return {ok:false,error:'Resistance and continuity measurements are disabled while the simulated circuit is energized.'};if(!instrument.branch)return {ok:false,error:'Connect resistance probes across a modeled branch.'};const branch=result.branches?.[instrument.branch],element=result.netlist?.elements?.find(item=>item.id===instrument.branch),value=element?.model==='resistor'&&finite(element.params.resistanceOhm)?element.params.resistanceOhm:branchResistance(branch);if(value===undefined||!finite(value)&&value!==Infinity)return {ok:false,error:'Resistance is not available from this model.'};if(mode==='continuity'){const threshold=finite(instrument.continuityOhm)&&instrument.continuityOhm>0?instrument.continuityOhm:50;return {ok:true,mode,value,unit:'Ω',continuity:value<=threshold,thresholdOhm:threshold}}return {ok:true,mode,value,unit:'Ω'}}
 return {ok:false,error:'Unsupported multimeter mode.'}
}
function waveformStats(samples,channel,triggerLevel=0){
 const points=(samples||[]).map((sample,index)=>({timeS:Number(sample.timeS),value:Number(sample.channels?.[channel]),index})).filter(point=>finite(point.timeS)&&finite(point.value));if(points.length<2)return {ok:false,error:'At least two finite waveform samples are required.'};const values=points.map(point=>point.value),min=Math.min(...values),max=Math.max(...values),mean=values.reduce((a,b)=>a+b,0)/values.length,rms=Math.sqrt(values.reduce((a,b)=>a+b*b,0)/values.length),pp=max-min;const rising=[],falling=[];for(let i=1;i<points.length;i++){if(points[i-1].value<triggerLevel&&points[i].value>=triggerLevel)rising.push(points[i].timeS);if(points[i-1].value>=triggerLevel&&points[i].value<triggerLevel)falling.push(points[i].timeS)}const crossings=rising.length>=2?rising:falling,periods=crossings.slice(1).map((time,index)=>time-crossings[index]).filter(period=>period>0),period=periods.length?periods.reduce((a,b)=>a+b,0)/periods.length:undefined,frequency=period?1/period:undefined,high=points.filter(point=>point.value>=triggerLevel).length/points.length;return {ok:true,channel,samples:points,min,max,mean,rms,peakToPeak:pp,periodS:period||null,frequencyHz:frequency||null,dutyCycle:finite(high)?high:null,crossings:rising.length>=2?'rising':falling.length>=2?'falling':'insufficient'}
}
function measureOscilloscope(result,instrument={}){
 if(!result?.ok)return {ok:false,error:'No solved simulation state.'};const history=result.history||[];if(!history.length)return {ok:false,error:'Oscilloscope requires a supported transient simulation history.'};const channel=instrument.channel||instrument.node||instrument.channels?.[0];if(!channel)return {ok:false,error:'Select an oscilloscope channel.'};const samples=history.slice(-Math.min(instrument.historyLimit||1000,history.length)).map(s=>({timeS:s.timeS,channels:{[channel]:s.voltages?.[channel]}}));const stats=waveformStats(samples,channel,finite(instrument.triggerLevel)?instrument.triggerLevel:0);if(!stats.ok)return stats;const triggerIndex=instrument.triggerEdge==='falling'?stats.samples.findIndex((p,i)=>i>0&&stats.samples[i-1].value>=stats.samples[i].value&&stats.samples[i].value<=(instrument.triggerLevel??0)):stats.samples.findIndex(p=>p.value>=(instrument.triggerLevel??0));return {...stats,unit:'V',timebaseS:instrument.timebaseS||history.at(-1).timeS,triggerLevel:instrument.triggerLevel??0,triggerEdge:instrument.triggerEdge||'rising',triggerIndex}}
function diagnoseMeasurement(measurement,result,context={}){const findings=[];if(!measurement?.ok){findings.push({rule:'CM-LAB-001',severity:'Review',message:measurement?.error||'Measurement unavailable.',consequence:'The instrument does not have enough supported topology or model evidence.',recommendation:'Reconnect probes to documented terminals and rerun the supported simulation.'})}if(measurement?.overRange)findings.push({rule:'CM-LAB-002',severity:'Warning',message:'The selected instrument range is exceeded.',consequence:'The displayed value is clipped or unsafe for the selected range.',recommendation:'Select a higher range or investigate the circuit before probing again.'});if(result?.findings)for(const finding of result.findings)findings.push(finding);if(context?.audit?.findings)for(const finding of context.audit.findings)findings.push(finding);return {findings,mentorContext:{measurement,result,context}}
}
function measure(result,instrument){
 if(instrument?.kind==='multimeter'){if(!instrument.mode&&!instrument.positive&&!instrument.negative){const value=result?.voltages?.[instrument.node];if(!result?.ok)return {ok:false,error:'No solved simulation state.'};if(!finite(value))return {ok:false,error:'Unknown measurement node.'};if(instrument.range!==undefined&&Math.abs(value)>instrument.range)return {ok:false,error:'Measurement exceeds selected range.'};return {ok:true,value,unit:'V'}}return measureMultimeter(result,instrument)}
 if(instrument?.kind==='oscilloscope')return measureOscilloscope(result,instrument)
 if(!result?.ok)return {ok:false,error:'No solved simulation state.'}
 if(instrument.kind==='voltage-probe'){const value=result.voltages?.[instrument.node];if(!finite(value))return {ok:false,error:'Unknown measurement node.'};if(instrument.range!==undefined&&Math.abs(value)>instrument.range)return {ok:false,error:'Measurement exceeds selected range.'};return {ok:true,value,unit:'V'}}
 if(instrument.kind==='current-probe'||instrument.kind==='power-meter'){const branch=result.branches?.[instrument.branch];if(!branch)return {ok:false,error:'Unknown measurement branch.'};return {ok:true,value:instrument.kind==='power-meter'?branch.powerW:branch.currentA,unit:instrument.kind==='power-meter'?'W':'A'}}
 if(instrument.kind==='oscilloscope'){const history=result.history||[];if(!history.length)return {ok:false,error:'Oscilloscope requires transient history.'};const channels=(instrument.channels?.length?instrument.channels:[instrument.node]).filter(Boolean).slice(0,8);const samples=history.slice(-Math.min(instrument.historyLimit||1000,history.length)).map(s=>({timeS:s.timeS,channels:Object.fromEntries(channels.map(node=>[node,s.voltages?.[node]]))})).filter(s=>Object.values(s.channels).some(finite));const trigger=instrument.triggerLevel===undefined?samples.findIndex(()=>true):samples.findIndex(s=>Object.values(s.channels).some(v=>finite(v)&&v>=instrument.triggerLevel));return {ok:true,unit:'V',samples,timebaseS:instrument.timebaseS||history.at(-1).timeS,triggerIndex:trigger}}
 if(instrument.kind==='logic-analyzer'){const levels=result.levels||{};if(instrument.node===undefined)return {ok:false,error:'Logic analyzer node is required.'};const value=levels[instrument.node];return finite(value)?{ok:true,value,unit:'logic'}:{ok:false,error:'Unknown logic node.'}}
 if(instrument.kind==='frequency-counter'){const frequency=instrument.frequencyHz;return finite(frequency)&&frequency>0?{ok:true,value:frequency,unit:'Hz'}:{ok:false,error:'Frequency counter requires a validated frequency.'}}
 return {ok:false,error:'Unsupported instrument.'}
}
if(typeof module!=='undefined')module.exports={MODEL_VERSION,createModelRegistry,registry,boardPassiveFor,buildNetlist,solveDC,simulateDC,simulateTransient,simulateDigital,frequencyResponse,createInstrument,createFirmwareSimulationPort,createSimulationSession,serializeSimulationState,deserializeSimulationState,measure,measureMultimeter,measureOscilloscope,waveformStats,diagnoseMeasurement}
if(typeof window!=='undefined')window.CircuitMindSimulation={MODEL_VERSION,registry,buildNetlist,solveDC,simulateDC,simulateTransient,simulateDigital,frequencyResponse,createInstrument,createFirmwareSimulationPort,createSimulationSession,serializeSimulationState,deserializeSimulationState,measure,measureMultimeter,measureOscilloscope,waveformStats,diagnoseMeasurement}

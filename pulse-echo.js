// Ideal pulse-width behavior only. Profiles bind source-documented variants;
// voltage, acoustic propagation, latency and MCU execution remain unverified.
(function(root){
 const source='https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2014/08/edited_HC-SR04-User-Manual-1.pdf#page=7'
 const profiles=[
  {id:'physical:d8f1f3a1ef3d990af2c8',variant:'hc-sr0489a24442a28f4051a3a8757dd4825d87',art:'8ee8c20122c9008fc6a54f4d1d5e2a9c993347f6cb7b0c9cf8519e772a5ce719',pins:['connector0','connector1','connector2','connector3']},
  {id:'physical:13959_HC-SR04_TopVie',variant:'13959_HC-SR04_TopView_9267501b49355ea243ab03c892e650bf_3',art:'36faef8ba3db81b4da0bf2b5e05ea36681a5f2cb50c20232527d2ac913d1c69b',pins:['connector1','connector2','connector3','connector4']},
  {id:'physical:HC-SR04 ultrasonic d',variant:'HC-SR04 ultrasonic distance sensor_833917b6a1ab6dc57ad08a1d6458c0c5_3',art:'e556fc1925c4d2b1a6b91a85c014c6077d4a2872921a6f4eaed71862056ed4e1',pins:['connector0','connector1','connector2','connector3']}
 ].map(p=>({...p,roles:['VCC','TRIG','ECHO','GND'],minimumTriggerUs:10,usPerCm:58,minCm:2,maxCm:400,source}))
 function profile(part){
  const p=profiles.find(p=>p.id===part?.id&&p.variant===part.variant&&part.asset==='/assets/parts/'+p.art+'.svg')
  if(!p||part.pads?.length!==p.pins.length)return null
  const labels=new Map(part.pads.map(pin=>[pin.id,String(pin.label).toUpperCase()]))
  return p.pins.every((id,i)=>labels.get(id)===p.roles[i])?p:null
 }
 function evaluate(circuit,Parts,{index,distanceCm,triggerUs,assumePowered=false}={}){
  if(!Number.isInteger(index)||index<0)return {ok:false,error:'Select a valid sensor instance.'}
  const part=circuit?.loads?.[index]&&Parts.model(circuit.loads[index]),p=profile(part)
  if(!p)return {ok:false,error:'No documented pulse model for this exact variant.'}
  if(!Number.isFinite(distanceCm)||distanceCm<p.minCm||distanceCm>p.maxCm)return {ok:false,error:'Distance must be between 2 and 400 cm.'}
  if(!Number.isFinite(triggerUs)||triggerUs<p.minimumTriggerUs||triggerUs>60000)return {ok:false,error:'Trigger must be 10–60,000 µs.'}
  if(!assumePowered)return {ok:false,error:'Confirm the powered assumption for this ideal signal test.'}
  const edges=Parts.electricalEdges(circuit),key=n=>n.i+':'+n.pad,parent=new Map()
  if(edges.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(n=>
   !n||!Number.isInteger(n.i)||n.i< -1||n.i>=circuit.loads.length||typeof n.pad!=='string'||!Parts.ref(circuit,n)?.pad||Parts.ref(circuit,n).pad.locked)))
   return {ok:false,error:'The circuit contains an invalid or reserved wire terminal. Repair the wiring first.'}
  const find=k=>{if(!parent.has(k))parent.set(k,k);while(parent.get(k)!==k)k=parent.get(k);return k}
  for(const [a,b] of edges){const x=find(key(a)),y=find(key(b));if(x!==y)parent.set(x,y)}
  const terminals=p.pins.map(id=>index+':'+id)
  const external=new Set(edges.filter(([a,b])=>a.i!==b.i).flatMap(pair=>pair.map(key)))
  if(terminals.some(k=>!external.has(k)))return {ok:false,error:'Connect VCC, GND, TRIG and ECHO to the circuit first.'}
  const nets=terminals.map(find)
  if(new Set(nets).size!==4)return {ok:false,error:'Power and signal terminals must be on four distinct nets.'}
  return {ok:true,model:'ideal-pulse-echo',distanceCm,triggerUs,echoUs:distanceCm*p.usPerCm,
   pins:Object.fromEntries(p.roles.map((role,i)=>[role,p.pins[i]])),source:p.source,
   limitations:'Ideal single-pulse response. Supply voltage, logic levels, trigger direction, acoustic conditions, latency and firmware execution are unverified.'}
 }
 const api={profile,evaluate}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindPulseEcho=api
})(typeof window!=='undefined'?window:globalThis)

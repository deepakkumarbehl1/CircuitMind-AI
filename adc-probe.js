// Ideal single-shot conversion of a wired ADS1115 breakout. This is a
// functional probe, not a simulation of the ADC's analog front end or I²C timing.
(function(root){
 const source='https://www.ti.com/lit/ds/symlink/ads1115.pdf'
 const ranges=[6.144,4.096,2.048,1.024,0.512,0.256,0.256,0.256]
 const rates=[8,16,32,64,128,250,475,860]
 function config(channel=0,gain=2,rate=4){
  if(![channel,gain,rate].every(Number.isInteger)||channel<0||channel>3||gain<0||gain>7||rate<0||rate>7)return null
  return 0x8000|((4+channel)<<12)|(gain<<9)|0x100|(rate<<5)|3
 }
 function convert(word,inputV,supplyV){
  if(!Number.isInteger(word)||word<0||word>65535||!(word&0x8000)||!(word&0x100)||((word>>12)&7)<4||(word&3)!==3)
   return {ok:false,error:'Use a single-shot, single-ended configuration with the comparator disabled.'}
  if(!Number.isFinite(supplyV)||supplyV<2||supplyV>5)
   return {ok:false,error:'The documented breakout supply must be between 2 V and 5 V.'}
  if(!Number.isFinite(inputV)||inputV<0||inputV>supplyV)
   return {ok:false,error:'The analog input must be between ground and the actual supply voltage.'}
  const channel=((word>>12)&7)-4,fullScaleV=ranges[(word>>9)&7],samplesPerSecond=rates[(word>>5)&7]
  const lsbV=fullScaleV/32768,code=Math.max(0,Math.min(32767,Math.round(inputV/lsbV)))
  return {ok:true,channel,code,registerHex:'0x'+code.toString(16).padStart(4,'0').toUpperCase(),
   inputV,supplyV,fullScaleV,lsbV,quantizedV:code*lsbV,samplesPerSecond,nominalConversionS:1/samplesPerSecond,
   saturated:inputV>=fullScaleV,source}
 }
 function evaluate(c,Parts,simulation,probe,evidence,{index,word}={}){
  const fail=error=>({ok:false,error})
  if(!Number.isInteger(index)||!c?.loads?.[index])return fail('Select a supported ADS1115 breakout.')
  const part=Parts.model(c.loads[index]),e=evidence.evidenceFor(part)
  if(!e||part.name!=='Adafruit ADS1115 16Bit I2C ADC')return fail('No verified ADS1115 breakout mapping for this variant.')
  const initial=convert(word,0,3.3)
  if(!initial.ok)return initial
  const scan=probe.scan(c,Parts,index,{assumeDefaults:true})
  const device=scan.devices?.find(d=>d.i===index)
  if(!scan.ok||!device||device.address===null||scan.conflicts.some(x=>x.devices.some(d=>d.i===index)))
   return fail('Connect separate SDA and SCL nets with a known, unique address before probing.')
  const id=label=>part.pads.find(p=>p.label===label)?.id
  const labels=['GND','VDD','AIN'+initial.channel,'SDA','SCL']
  const edges=Parts.electricalEdges(c),endpoint=(pad)=>index+':'+pad
  const externallyConnected=pad=>edges.some(pair=>pair.some(n=>n.i===index&&n.pad===pad)&&pair.some(n=>n.i!==index))
  if(labels.some(label=>!id(label)||!externallyConnected(id(label))))return fail('Wire GND, VDD, the selected analog input, SDA and SCL first.')
  const net=simulation.buildNetlist(c,Parts)
  if(net.issues.length)return fail(net.issues.join(' '))
  const byLabel=label=>net.endpointNets[endpoint(id(label))]
  const ground=byLabel('GND'),supply=byLabel('VDD'),analog=byLabel('AIN'+initial.channel)
  if(ground!=='0'||!supply||!analog||supply===ground||byLabel('SDA')===byLabel('SCL'))
   return fail('Connect the ADC ground to the simulation reference and use distinct signal and supply nets.')
  // Exclude floating digital-only nodes and DC-open capacitors from the
  // numerical solve. Include every reachable supported DC element.
  const linear=net.elements.filter(x=>['resistor','voltage-source','dc-supply','current-source'].includes(x.model))
  const reached=new Set([net.reference])
  let changed=true
  while(changed){changed=false;for(const x of linear)if(x.terminals.some(n=>reached.has(n)))for(const n of x.terminals)if(!reached.has(n)){reached.add(n);changed=true}}
  const number=name=>net.nets.find(n=>n.name===name)?.id
  if(!reached.has(number(supply))||!reached.has(number(analog)))return fail('Supply and analog input need a supported DC path to ground.')
  const solved=simulation.solveDC({...net,nets:net.nets.filter(n=>reached.has(n.id)),elements:linear.filter(x=>x.terminals.every(n=>reached.has(n)))})
  if(!solved.ok)return fail(solved.error||'The connected DC network could not be solved.')
  if(linear.some(x=>x.model==='dc-supply'&&Number.isFinite(x.params.currentLimitA)&&Math.abs(solved.branches[x.id]?.currentA||0)>x.params.currentLimitA))
   return fail('A virtual supply exceeds its current limit. Run the DC simulation and correct the load first.')
  const result=convert(word,solved.voltages[analog]-solved.voltages[ground],solved.voltages[supply]-solved.voltages[ground])
  return result.ok?{...result,address:device.address,configWord:word,
   limitation:'Ideal high-impedance, single-shot conversion. Unmodeled loads, noise, input settling, I²C timing and comparator behavior are excluded.'}:result
 }
 const api={config,convert,evaluate,ranges,rates,source}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindADCProbe=api
})(typeof window!=='undefined'?window:globalThis)

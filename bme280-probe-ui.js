(function(root){
 function install(){
  const panel=document.getElementById('simulationPanel'),api=root.CircuitMindBMEProbe
  if(!panel||!api)return
  const box=document.createElement('details');box.id='bmeProbeLab';box.className='pulse-echo-lab'
  box.innerHTML='<summary>BME280 register probe</summary><p>Read an ideal I²C conversion from a wired Adafruit BME280 breakout. Raw counts and calibration are simulated.</p><label>Breakout <select id="bmeProbePart"></select></label><label>Temperature raw (20 bit) <input id="bmeProbeTemp" type="number" min="0" max="1048575" step="1"></label><label>Pressure raw (20 bit) <input id="bmeProbePressure" type="number" min="0" max="1048575" step="1"></label><label>Humidity raw (16 bit) <input id="bmeProbeHumidity" type="number" min="0" max="65535" step="1"></label><button type="button" id="bmeProbeRun">Read registers</button><div id="bmeProbeResult" role="status" aria-live="polite"></div>'
  panel.append(box)
  const get=id=>document.getElementById(id),part=get('bmeProbePart'),result=get('bmeProbeResult')
  const fields={temperature:get('bmeProbeTemp'),pressure:get('bmeProbePressure'),humidity:get('bmeProbeHumidity')}
  const context=()=>({c:root.CircuitMindStudio?.getCircuit(),parts:root.CircuitMindStudio?.getParts()})
  function restore(){
   const {c}=context(),saved=part.value!==''&&c?.loads[Number(part.value)]?.bmeTest
   for(const [key,input] of Object.entries(fields))input.value=String(saved?.[key]??api.sample[key])
  }
  function refresh(){
   const {c,parts}=context();if(!c||!parts)return
   const previous=part.value,options=c.loads.flatMap((load,i)=>{
    const p=parts.model(load),e=root.CircuitMindModuleEvidence?.evidenceFor(p)
    return e&&p.name==='Adafruit BME280'?[new Option(p.name+' · '+(i+1),String(i))]:[]
   })
   part.replaceChildren(...(options.length?options:[new Option('Place a supported breakout first','')]))
   if([...part.options].some(o=>o.value===previous))part.value=previous
   get('bmeProbeRun').disabled=!options.length
   if(previous!==part.value)restore()
  }
  box.addEventListener('toggle',()=>{if(box.open){refresh();restore()}})
  root.addEventListener('circuitmind:project-changed',()=>{if(box.open)refresh();result.replaceChildren()})
  for(const el of [part,...Object.values(fields)])el.addEventListener('input',()=>{result.replaceChildren();if(el===part)restore()})
  get('bmeProbeRun').onclick=async()=>{
   result.textContent='Reading connected sensor…'
   try{
    if(!root.CircuitMindSimulation)await root.loadCircuitMindScript('simulation.js')
    const {c,parts}=context(),index=part.value===''?NaN:Number(part.value)
    const raw=Object.fromEntries(Object.entries(fields).map(([key,input])=>[key,input.value===''?NaN:Number(input.value)]))
    const r=api.evaluate(c,parts,root.CircuitMindSimulation,root.CircuitMindI2CProbe,root.CircuitMindModuleEvidence,{index,raw})
    result.replaceChildren()
    if(!r.ok){result.textContent=r.error;return}
    const title=document.createElement('strong'),text=document.createElement('p'),link=document.createElement('a')
    title.textContent=r.temperatureC.toFixed(2)+' °C · '+(r.pressurePa/100).toFixed(2)+' hPa · '+r.humidityRH.toFixed(2)+'% RH'
    text.textContent='Chip ID 0x'+r.chipId.toString(16)+' · I²C 0x'+r.address.toString(16)+' · '+r.supplyV.toFixed(2)+' V. '+r.limitation
    link.href=r.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Bosch BME280 datasheet'
    result.append(title,text,link);c.loads[index].bmeTest=raw;root.CircuitMindStudio?.save?.()
   }catch{result.textContent='Sensor read unavailable. Check the circuit and try again.'}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install()
})(window)

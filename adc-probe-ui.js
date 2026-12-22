(function(root){
 function install(){
  const panel=document.getElementById('simulationPanel'),api=root.CircuitMindADCProbe
  if(!panel||!api)return
  const box=document.createElement('details');box.className='pulse-echo-lab';box.id='adcProbeLab'
  box.innerHTML='<summary>ADS1x15 conversion probe</summary><p>Read an ideal single-shot conversion from the wired breakout. Connect VDD, GND, SDA, SCL and the selected input to a supported DC network.</p><label>Breakout <select id="adcProbePart"></select></label><label>Input <select id="adcProbeChannel"></select></label><label>Full-scale range <select id="adcProbeGain"></select></label><label>Sample rate <select id="adcProbeRate"></select></label><button type="button" id="adcProbeRun">Read conversion</button><div id="adcProbeResult" role="status" aria-live="polite"></div>'
  panel.append(box)
  const get=id=>document.getElementById(id),part=get('adcProbePart'),channel=get('adcProbeChannel'),gain=get('adcProbeGain'),rate=get('adcProbeRate'),result=get('adcProbeResult')
  channel.replaceChildren(...Array.from({length:4},(_,i)=>new Option('AIN'+i,String(i))))
  gain.replaceChildren(...api.ranges.slice(0,6).map((v,i)=>new Option('±'+v+' V',String(i))))
  const model=()=>part.selectedOptions[0]?.dataset.model||'ADS1115'
  function rates(){const previous=rate.value;rate.replaceChildren(...api.models[model()].rates.map((v,i)=>new Option(v+' samples/s',String(i))));rate.value=previous||'4'}
  gain.value='2';rates()
  const context=()=>({c:root.CircuitMindStudio?.getCircuit(),parts:root.CircuitMindStudio?.getParts()})
  function restore(){
   const {c,parts}=context(),saved=c?.loads[Number(part.value)]?.adcTest
   if(saved){channel.value=String(saved.channel);gain.value=String(saved.gain);rate.value=String(saved.rate)}
  }
  function refresh(){
   const {c,parts}=context();if(!c||!parts)return
   const previous=part.value
   const choices=c.loads.flatMap((l,i)=>{
    const p=parts.model(l),e=root.CircuitMindModuleEvidence?.evidenceFor(p)
    const model=p.name==='Adafruit ADS1115 16Bit I2C ADC'?'ADS1115':p.name==='Adafruit ADS1015 12Bit I2C ADC'?'ADS1015':null
    if(!e||!model)return []
    const option=new Option(p.name+' · '+(i+1),String(i));option.dataset.model=model;return [option]
   })
   part.replaceChildren(...(choices.length?choices:[new Option('Place a supported breakout first','')]))
   if([...part.options].some(o=>o.value===previous))part.value=previous
   get('adcProbeRun').disabled=!choices.length
   rates();if(part.value!==previous)restore()
  }
  box.addEventListener('toggle',()=>{if(box.open){refresh();restore()}})
  root.addEventListener('circuitmind:project-changed',()=>{if(box.open)refresh();result.replaceChildren()})
  for(const el of [part,channel,gain,rate])el.addEventListener('input',()=>{result.replaceChildren();if(el===part){rates();restore()}})
  get('adcProbeRun').onclick=async()=>{
   result.textContent='Reading connected DC network…'
   try{
    if(!root.CircuitMindSimulation)await root.loadCircuitMindScript('simulation.js')
    const {c,parts}=context(),index=part.value===''?NaN:Number(part.value)
    const settings={channel:Number(channel.value),gain:Number(gain.value),rate:Number(rate.value)}
    const r=api.evaluate(c,parts,root.CircuitMindSimulation,root.CircuitMindI2CProbe,root.CircuitMindModuleEvidence,{index,word:api.config(settings.channel,settings.gain,settings.rate)})
    result.replaceChildren()
    if(!r.ok){result.textContent=r.error;return}
    const title=document.createElement('strong'),text=document.createElement('p'),link=document.createElement('a')
    title.textContent=r.registerHex+' · '+r.code+' counts'
    text.textContent='AIN'+r.channel+' = '+r.inputV.toFixed(4)+' V · quantized '+r.quantizedV.toFixed(4)+' V · I²C 0x'+r.address.toString(16)+(r.saturated?' · full-scale saturation':'')+'. '+r.limitation
    link.href=r.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='TI '+r.model+' datasheet'
    result.append(title,text,link)
    c.loads[index].adcTest=settings;root.CircuitMindStudio?.save?.()
   }catch(error){result.textContent='Conversion unavailable. Check the connected circuit and try again.'}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true})
 else install()
})(window)

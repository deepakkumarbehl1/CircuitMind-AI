// Dedicated ideal signal test in the real Simulation Lab.
(function(root){
 'use strict'
 function install(){
  const panel=document.getElementById('simulationPanel'),api=root.CircuitMindPulseEcho
  if(!panel||!api||document.getElementById('pulseEchoLab'))return
  const box=document.createElement('details');box.id='pulseEchoLab';box.className='pulse-echo-lab'
  box.innerHTML='<summary>Pulse-echo signal test</summary><p>Test documented pulse timing on a wired sensor. Power and logic levels require separate verification.</p><label>Sensor <select id="pulseEchoPart"></select></label><label>Target distance (cm) <input id="pulseEchoDistance" type="number" min="2" max="400" value="50"></label><label>Trigger high (µs) <input id="pulseEchoTrigger" type="number" min="10" max="60000" value="10"></label><label><input id="pulseEchoPowered" type="checkbox"> Assume the sensor is powered for this ideal test</label><button type="button" id="pulseEchoRun">Run pulse test</button><div id="pulseEchoResult" role="status" aria-live="polite"></div>'
  panel.append(box)
  const get=id=>document.getElementById(id),select=get('pulseEchoPart'),result=get('pulseEchoResult')
  const context=()=>({c:root.CircuitMindStudio?.getCircuit(),parts:root.CircuitMindStudio?.getParts()})
  function pulseTrace(label,width){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
   svg.setAttribute('viewBox','0 0 260 58');svg.setAttribute('role','img')
   svg.setAttribute('aria-label',label+' high for '+width+' microseconds')
   const line=document.createElementNS(ns,'path')
   line.setAttribute('d','M 8 40 H 48 V 13 H 210 V 40 H 252')
   line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2.5')
   const caption=document.createElementNS(ns,'text')
   caption.setAttribute('x','129');caption.setAttribute('y','10');caption.setAttribute('text-anchor','middle')
   caption.setAttribute('font-size','10');caption.setAttribute('fill','currentColor');caption.textContent=label+' · '+width+' µs'
   svg.append(line,caption);return svg
  }
  function refresh(){
   const {c,parts}=context();if(!c||!parts)return
   const choices=c.loads.flatMap((load,i)=>{const p=api.profile(parts.model(load));return p?[{i,name:load.name||p.variant}]:[]})
   const previous=select.value
   select.replaceChildren(...(choices.length?choices.map(p=>new Option(p.name+' · '+(p.i+1),String(p.i))):[new Option('Place a supported sensor first','')]))
   if(choices.some(p=>String(p.i)===previous))select.value=previous
   get('pulseEchoRun').disabled=!choices.length
  }
  function restore(){
   const {c}=context(),saved=c?.loads?.[Number(select.value)]?.pulseTest
   get('pulseEchoDistance').value=saved?.distanceCm??50
   get('pulseEchoTrigger').value=saved?.triggerUs??10
   get('pulseEchoPowered').checked=false
   result.replaceChildren()
  }
  select.addEventListener('change',restore)
  // A result belongs to the exact stimulus and power assumption used to run it.
  // Clear it immediately when those inputs change.
  for(const id of ['pulseEchoDistance','pulseEchoTrigger','pulseEchoPowered']){
   get(id).addEventListener('input',()=>result.replaceChildren())
  }
  box.addEventListener('toggle',()=>{
   if(box.open){const previous=select.value;refresh();if(select.value!==previous)restore()}
  })
  root.addEventListener('circuitmind:project-changed',()=>{if(box.open){refresh();restore()}})
  get('pulseEchoRun').onclick=()=>{
   if(select.value===''){result.textContent='Place a supported sensor first.';return}
   const {c,parts}=context(),index=Number(select.value),distanceCm=Number(get('pulseEchoDistance').value),triggerUs=Number(get('pulseEchoTrigger').value)
   const r=api.evaluate(c,parts,{index,distanceCm,triggerUs,assumePowered:get('pulseEchoPowered').checked})
   result.replaceChildren()
   if(!r.ok){result.textContent=r.error;return}
   const heading=document.createElement('strong');heading.textContent='Ideal echo width · '+r.echoUs.toLocaleString()+' µs'
   const text=document.createElement('p');text.textContent='TRIG '+r.triggerUs+' µs → ECHO '+r.echoUs+' µs. '+r.limitations
   const link=document.createElement('a');link.href=r.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Timing reference'
   const traces=document.createElement('div');traces.className='pulse-traces'
   traces.append(pulseTrace('TRIG',r.triggerUs),pulseTrace('ECHO',r.echoUs))
   const scale=document.createElement('small');scale.textContent='Each pulse is shown on its own time scale. Response latency is unknown.'
   result.append(heading,text,traces,scale,link)
   c.loads[index].pulseTest={distanceCm,triggerUs}
   root.CircuitMindStudio?.save?.()
  }
  refresh()
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true})
 else install()
})(window)

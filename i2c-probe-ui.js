(function(root){
 function install(){
  const panel=document.getElementById('simulationPanel'),api=root.CircuitMindI2CProbe
  if(!panel||!api)return
  const box=document.createElement('details')
  box.innerHTML='<summary>I²C address probe</summary><p>Compare documented addresses on a physically connected bus.</p><label>Device <select></select></label><label><input type="checkbox"> Assume powered devices and default addresses when straps are open</label><button type="button">Probe bus</button><div role="status" aria-live="polite"></div>'
  panel.append(box)
  const select=box.querySelector('select'),assume=box.querySelector('input'),result=box.querySelector('[role=status]')
  function refresh(){
   const c=root.CircuitMindStudio?.getCircuit(),parts=root.CircuitMindStudio?.getParts()
   if(!c||!parts)return
   select.replaceChildren(...c.loads.flatMap((l,i)=>{
    const p=parts.model(l),e=root.CircuitMindModuleEvidence.evidenceFor(p)
    return e?.i2cDefaultAddress!==undefined?[new Option(p.name+' · '+(i+1),String(i))]:[]
   }))
   box.querySelector('button').disabled=!select.options.length
  }
  box.addEventListener('toggle',()=>{if(box.open)refresh()})
  root.addEventListener('circuitmind:project-changed',()=>{refresh();result.replaceChildren();assume.checked=false})
  for(const el of [select,assume])el.addEventListener('input',()=>result.replaceChildren())
  box.querySelector('button').onclick=()=>{
   const c=root.CircuitMindStudio?.getCircuit(),parts=root.CircuitMindStudio?.getParts()
   const r=api.scan(c,parts,select.value===''?NaN:Number(select.value),{assumeDefaults:assume.checked})
   result.replaceChildren()
   if(!r.ok){result.textContent=r.error;return}
   for(const d of r.devices){
    const row=document.createElement('p'),link=document.createElement('a')
    link.href=d.addressSource||d.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Source'
    row.append(d.name+' · '+(d.address===null?'Address unknown':'0x'+d.address.toString(16))+' · ',link);result.append(row)
   }
   const note=document.createElement('p')
   note.textContent=(r.conflicts.length?'Address conflicts: '+r.conflicts.map(c=>'0x'+c.address.toString(16)).join(', ')+'. ':'No duplicate documented default addresses. ')+r.limitation
   result.append(note)
  }
  refresh()
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install()
})(window)

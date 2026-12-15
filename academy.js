// Data-driven Engineering Academy engine.
// Lessons assess the shared circuit shape and optional engine snapshots; they
// never invent electrical ratings or certify an unsafe design.
(function(root,factory){
 const api=factory()
 if(typeof module!=='undefined'&&module.exports)module.exports=api
 if(root)root.CircuitMindAcademy=api
})(typeof window!=='undefined'?window:globalThis,()=>{
 const clone=value=>typeof structuredClone==='function'?structuredClone(value):JSON.parse(JSON.stringify(value))
 const arr=value=>Array.isArray(value)?value:[]
 const text=value=>typeof value==='string'?value.trim():''
 const finite=value=>typeof value==='number'&&Number.isFinite(value)
 const countWires=circuit=>arr(circuit?.wires).length+arr(circuit?.edges).length
 const findings=context=>arr(context?.audit?.safety?.findings).concat(arr(context?.audit?.supporting)).concat(arr(context?.findings))
 const hasRule=(context,rules)=>findings(context).some(item=>rules.includes(item?.rule)||rules.includes(item?.code)||rules.some(rule=>String(item?.message||'').toLowerCase().includes(String(rule).toLowerCase())))
 const topology=circuit=>({loads:arr(circuit?.loads).length,wires:countWires(circuit),links:arr(circuit?.links).length,ports:arr(circuit?.ports).length,hasBoard:Boolean(circuit?.board),budget:finite(circuit?.budget),limit:finite(circuit?.limit)})
 const baseChecks=[
  {id:'placed-component',label:'a placed component',test:t=>t.loads>0,fail:'Place at least one documented component on the shared canvas.'},
  {id:'physical-wire',label:'a physical terminal connection',test:t=>t.wires>0,fail:'Connect two documented terminals before evaluating this exercise.'},
  {id:'controller',label:'a controller context',test:t=>t.hasBoard,fail:'Open a controller variant so the lesson can reason about its pins.'},
  {id:'project-rail',label:'documented rail evidence',test:t=>t.budget||t.limit,fail:'Enter the documented rail or input limit; unknown values stay unresolved.'}
 ]
 const lessons=[
  {id:'foundations-nets',title:'Electronics · Trace a complete net',domain:'electronics',difficulty:'beginner',objectives:['Identify a component terminal','Create a physical net','Explain why topology matters'],requirements:['At least one placed component','At least one physical wire'],hints:['Open Architect and place a component from the shared registry.','Connect two stable terminals on the canvas.','Select the wire and inspect both endpoint labels.'],checks:baseChecks.slice(0,2),feedback:t=>t.wires?'Good: the exercise sees placed hardware and a physical connection.':'Place a component and connect two terminals on the shared canvas.',faults:[]},
  {id:'voltage-current-power',title:'Foundations · Compare voltage, current and power',domain:'power systems',difficulty:'beginner',objectives:['Separate documented ratings from operating values','Recognize a current-budget finding','Explain why P = V × I is conditional'],requirements:['A documented rail','A load with current evidence'],hints:['Open Build and record the rail voltage and current budget.','Use a source-backed load profile; do not guess missing current.','Run CircuitGuard and read the consequence, not just the severity.'],checks:[baseChecks[2],baseChecks[3]],requiresEvidence:true,feedback:(t,c)=>t.budget&&hasRule(c,['CM-POWER-TREE-007','CM-POWER-006'])?'CircuitGuard found a documented capacity comparison. Unknown or conflicting ratings remain review findings.':t.budget?'The rail budget is present; add source-backed load evidence and rerun CircuitGuard.':'Document the rail budget before calculating power.',faults:['over-budget-rail']},
  {id:'component-compatibility',title:'Compatibility · Match a component to its limits',domain:'electronics',difficulty:'beginner',objectives:['Select an exact variant','Compare operating and absolute limits','Keep unknown fields explicit'],requirements:['Exact component variant','A completed Review pass'],hints:['Inspect the selected variant and its evidence pages.','Compare operating conditions with limits, not the other way around.','Treat conflicting evidence as a review item.'],checks:[baseChecks[0]],requiresAudit:true,feedback:(t,c)=>c?.audit||findings(c).length?'The review context is available. Explain each finding using its documented source.':'Run Review/CircuitGuard so the lesson has evidence to assess.',faults:['wrong-variant']},
  {id:'analog-inputs',title:'Analog · Protect an ADC input',domain:'digital electronics',difficulty:'intermediate',objectives:['Identify ADC voltage limits','Distinguish a divider from a power supply','Explain uncertain measurements'],requirements:['A wired analog input','Documented receiver limit'],hints:['Choose a documented ADC-capable pin.','Use the source and receiver limits to assess the signal.','A divider is not a universal bidirectional level translator.'],checks:[baseChecks[1]],requiresAudit:true,feedback:(t,c)=>hasRule(c,['CM-ADC-001','ADC'])?'The ADC compatibility finding is visible; describe the input limit and the safe correction type.':'Connect an analog signal and rerun CircuitGuard to obtain a source-backed comparison.',faults:['adc-overvoltage']},
  {id:'embedded-controller',title:'Embedded · Allocate a safe controller signal',domain:'embedded systems',difficulty:'intermediate',objectives:['Reserve boot-sensitive pins','Detect GPIO multiplexing conflicts','Use a documented PWM capability'],requirements:['Controller variant','Two signal assignments'],hints:['Inspect the board pin detail before assigning a signal.','Reserve boot-sensitive and input-only pins.','Run the GPIO allocation review before generating firmware.'],checks:[baseChecks[2]],requiresAudit:true,feedback:(t,c)=>hasRule(c,['CM-GPIO-002','CM-GPIO-003','boot','multiplex'])?'The controller review found a pin capability or reservation issue. Fix the assignment and reassess.':'Assign two documented signals and run the GPIO review.',faults:['gpio-multiplex']},
  {id:'communication-buses',title:'Buses · Wire UART, I²C and SPI intentionally',domain:'digital electronics',difficulty:'intermediate',objectives:['Cross UART TX to RX','Reserve an SPI chip-select','Avoid duplicate I²C addresses'],requirements:['A declared bus','Documented bus pins'],hints:['UART connects one transmitter to the other receiver.','Each SPI device needs its own verified chip-select.','I²C devices sharing a bus need distinct documented addresses.'],checks:[baseChecks[1]],requiresAudit:true,feedback:(t,c)=>hasRule(c,['CM-UART-001','CM-SPI-001','CM-I2C-001','UART','SPI','I2C'])?'The bus audit exposed a concrete compatibility issue. Explain the signal direction or addressing consequence.':'Declare a bus and connect its documented pins before evaluating.',faults:['uart-tx-contention','spi-missing-cs','i2c-address-collision']},
  {id:'sensors-actuators',title:'Mechatronics · Connect a sensor and actuator',domain:'robotics',difficulty:'intermediate',objectives:['Separate signal and power paths','Check motor-driver capacity','Trace sensor return paths'],requirements:['A sensor','An actuator or motor driver'],hints:['Place the driver between the controller and motor.','Check startup and stall current, not only nominal current.','Verify common ground and supporting protection.'],checks:[baseChecks[0],baseChecks[1]],requiresAudit:true,feedback:(t,c)=>hasRule(c,['CM-MOTOR-001','CM-POWER-004','ground','stall'])?'The actuator review has a source-backed finding to explain before enabling motion.':'Place and wire the sensor/driver path, then run CircuitGuard.',faults:['motor-stall-current','missing-ground']},
  {id:'power-protection',title:'Power · Build a protected rail',domain:'power systems',difficulty:'advanced',objectives:['Trace a power path','Check fuse and battery protection','Identify missing supporting components'],requirements:['Source and regulator','Protection path'],hints:['Trace positive and return paths through physical terminals.','Check fuse rating, interrupt capacity and battery charging architecture independently.','Open the supporting-component BOM and verify each item recursively.'],checks:[baseChecks[3]],requiresAudit:true,feedback:(t,c)=>hasRule(c,['CM-FUSE','CM-BATTERY','CM-POWER','missing'])?'The protection audit has a concrete finding and a supporting-component consequence.':'Connect the source/regulator path and run the protection audit.',faults:['missing-fuse','battery-bypass']},
  {id:'robotics-architecture',title:'Robotics · Split a multi-controller system',domain:'robotics',difficulty:'advanced',objectives:['Separate subsystem circuits','Declare controller links','Keep shared dependencies explicit'],requirements:['Two circuits','A controller link'],hints:['Create separate power, motion and sensing circuits.','Connect controllers with a declared UART or bus link.','Re-run the system review after changing a subsystem.'],checks:[baseChecks[2]],feedback:(t,c)=>t.links>0?'A controller link is present. Inspect reservations and cross-controller contracts before firmware generation.':'Create two circuits and a declared controller link.',faults:['cross-controller-uart']},
  {id:'debugging-firmware',title:'Debug · Explain a failing circuit before coding',domain:'IoT and troubleshooting',difficulty:'advanced',objectives:['Use a controlled fault','Explain consequence and remedy','Run firmware preflight after correction'],requirements:['A controlled fault','A firmware preflight'],hints:['Start with the finding and affected terminal, not a random GPIO change.','Use Mentor for an explanation, then inspect the physical correction proposal.','Generate firmware only after the electrical preflight is reviewable.'],checks:[baseChecks[0]],requiresAudit:true,feedback:(t,c)=>hasRule(c,['CM-','Critical','Unknown','Conflict'])?'A finding is available for explanation; resolve it and run firmware preflight again.':'Introduce one documented fault in a template, then run Review.',faults:['controlled-unknown']}
 ]
 const byId=new Map(lessons.map(lesson=>[lesson.id,lesson]))
 const storage=()=>{try{return typeof localStorage==='undefined'?{}:JSON.parse(localStorage.cmAcademyProgress||'{}')||{}}catch{return {}}}
 const save=progress=>{try{if(typeof localStorage!=='undefined')localStorage.cmAcademyProgress=JSON.stringify(progress)}catch{}}
 function evaluate(id,circuit={},context={}){
  const lesson=byId.get(id)
  if(!lesson)return {ok:false,status:'unavailable',score:0,message:'Lesson unavailable.',lessonId:id}
  const t=topology(circuit),checks=arr(lesson.checks),passed=checks.filter(check=>check.test(t)),missing=checks.filter(check=>!check.test(t))
  const evidenceOk=!lesson.requiresEvidence||t.budget||context?.audit?.powerTree||context?.powerTree
  const auditOk=!lesson.requiresAudit||Boolean(context?.audit||findings(context).length)
  const all=missing.length===0&&Boolean(evidenceOk)&&Boolean(auditOk)
  const progress=storage(),attempt=(progress[id]?.attempts||0)+1
  const record={attempts:attempt,completed:Boolean(all||progress[id]?.completed),lastScore:checks.length?Math.round(passed.length/checks.length*100):0,updatedAt:new Date().toISOString()}
  if(all)record.completed=true
  progress[id]=record;save(progress)
  const explanation=all?lesson.feedback(t,context):missing[0]?.fail||(!evidenceOk?'Add source-backed electrical evidence before treating the exercise as assessed.':!auditOk?'Run CircuitGuard or Review before assessing this exercise.':lesson.feedback(t,context))
  return {ok:all,status:all?'completed':'incomplete',lessonId:id,score:record.lastScore,attempts:attempt,completed:record.completed,passed:passed.map(check=>check.id),missing:missing.map(check=>check.id),message:explanation,explanation,findings:findings(context).slice(0,12),nextHint:lesson.hints[Math.min(Math.max(attempt-1,0),lesson.hints.length-1)]||null}
 }
 // Legacy consumers expect each lesson to expose a direct evaluator. Keep that
 // small adapter while the richer Academy.evaluate method supplies context,
 // evidence and progress to the current Studio integration.
 lessons.forEach(item=>{item.evaluate=(circuit,context={})=>evaluate(item.id,circuit,context)})
 function hint(id,index=0){const item=byId.get(id);if(!item)return null;const i=Math.max(0,Math.min(Number(index)||0,item.hints.length-1));return {lessonId:id,index:i,text:item.hints[i]}}
 function reset(id){const progress=storage();if(id)delete progress[id];else Object.keys(progress).forEach(key=>delete progress[key]);save(progress);return progress}
 function lesson(id){return byId.get(id)||null}
 function start(id){const item=lesson(id);return item?{lessonId:id,title:item.title,objectives:[...item.objectives],requirements:[...item.requirements],difficulty:item.difficulty,domain:item.domain,faults:[...item.faults]}:null}
 function buildExercise(id,universe){const item=lesson(id);if(!item||!universe?.open)return null;const templateId=item.faults[0]&&universe.getByFault?universe.getByFault(item.faults[0]):universe.search?.(item.domain)?.[0]?.id;return templateId?universe.open(templateId):null}
 const api={version:2,lessons,academyLessons:lessons,lesson,start,hint,evaluate,reset,progress:storage,buildExercise,topology}
 // Preserve the original named export used by existing consumers while the
 // browser global remains the richer API object.
 api.Academy=api
 return api
})

// The coordinated Architect UI owns the shared shell. This small adapter
// mounts the learner-facing Universe browser inside the existing Academy card
// without modifying index.html, studio.js or the Architect canvas.
;(function mountUniverseBrowser(root){
 if(!root||!root.document)return
 const doc=root.document
 const loadUniverse=done=>{
  if(root.CircuitMindCircuitUniverse)return done(root.CircuitMindCircuitUniverse)
  let script=doc.querySelector('script[data-circuit-universe]')
  if(!script){script=doc.createElement('script');script.src='circuit-universe.js';script.dataset.circuitUniverse='true';script.onload=()=>done(root.CircuitMindCircuitUniverse);script.onerror=()=>done(null);doc.head.append(script)}
  else {script.addEventListener('load',()=>done(root.CircuitMindCircuitUniverse),{once:true});script.addEventListener('error',()=>done(null),{once:true})}
 }
 const workspaceFromStorage=()=>{
  try{
   const raw=root.localStorage?.cmWorkspace
   if(!raw)return {active:0,projects:[]}
   if(typeof root.decodeWorkspace==='function')return root.decodeWorkspace(raw)
   return JSON.parse(raw,(key,value)=>value==='unknown'?NaN:value)
  }catch{return {active:0,projects:[]}}
 }
 const openCopy=(universe,id,status)=>{
  try{
   const opened=universe.open(id)
   const workspace=workspaceFromStorage()
   if(!Array.isArray(workspace.projects))workspace.projects=[]
   const original=opened.project.name,existing=new Set(workspace.projects.map(project=>String(project?.name||'').toLowerCase()))
   let name=original
   for(let n=2;existing.has(name.toLowerCase());n++)name=original+' '+n
   opened.project.name=name
   workspace.projects.push(opened.project);workspace.active=workspace.projects.length-1
   const encoded=typeof root.encodeWorkspace==='function'?root.encodeWorkspace(workspace):JSON.stringify(workspace)
   root.localStorage.cmWorkspace=encoded
   status.textContent='Opened '+name+' as an independent project. Reloading Circuit Studio…'
   root.setTimeout(()=>root.location.reload(),120)
   return opened
  }catch(error){
   status.textContent='This browser could not persist the student copy: '+(error.message||'storage unavailable')
   root.dispatchEvent(new CustomEvent('circuitmind:universe-open',{detail:{id}}))
   return null
  }
 }
 const mount=()=>{
  const academy=doc.getElementById('academy')
  if(!academy||doc.getElementById('circuitUniverseBrowser'))return
  const details=doc.createElement('details');details.id='circuitUniverseBrowser';details.dataset.integration='circuit-universe'
  const summary=doc.createElement('summary');summary.textContent='Circuit Universe · original editable examples';details.append(summary)
  const intro=doc.createElement('p');intro.textContent='Search a validated example, inspect its wiring and open an independent copy in Circuit Studio.';details.append(intro)
  const controls=doc.createElement('section'),search=doc.createElement('input'),category=doc.createElement('select'),difficulty=doc.createElement('select')
  search.type='search';search.placeholder='Search projects, components or objectives';search.setAttribute('aria-label','Search Circuit Universe')
  category.setAttribute('aria-label','Filter Circuit Universe category');difficulty.setAttribute('aria-label','Filter Circuit Universe difficulty')
  category.append(new Option('All categories',''));difficulty.append(new Option('All levels',''))
  controls.append(search,category,difficulty);details.append(controls)
  const list=doc.createElement('div');list.id='circuitUniverseList';list.setAttribute('role','list');details.append(list)
  const preview=doc.createElement('article');preview.id='circuitUniversePreview';preview.hidden=true;details.append(preview)
  const status=doc.createElement('p');status.id='circuitUniverseStatus';status.setAttribute('role','status');details.append(status)
  academy.append(details)
  loadUniverse(universe=>{
   if(!universe){status.textContent='Circuit Universe is unavailable in this session.';return}
   const stats=universe.stats()
   for(const value of stats.categories)category.append(new Option(value,value))
   for(const value of ['beginner','intermediate','advanced'])difficulty.append(new Option(value,value))
   let selected=null
   const render=()=>{
    const rows=universe.search(search.value,{category:category.value,difficulty:difficulty.value})
    list.replaceChildren()
    if(!rows.length){const empty=doc.createElement('small');empty.textContent='No original project matches this search.';list.append(empty);return}
    rows.forEach(row=>{
     const card=doc.createElement('button');card.type='button';card.dataset.template=row.id;card.setAttribute('role','listitem');card.textContent=row.title+' · '+row.difficulty+' · '+row.category
     card.onclick=()=>{
      selected=universe.get(row.id);preview.hidden=false;preview.replaceChildren()
      const heading=doc.createElement('h3');heading.textContent=selected.title
      const description=doc.createElement('p');description.textContent=selected.description
      const metadata=doc.createElement('small');metadata.textContent=selected.objectives.join(' · ')+' · '+selected.components.map(item=>item.quantity+' × '+item.name).join(', ')
      const open=doc.createElement('button');open.type='button';open.dataset.openTemplate=selected.id;open.textContent='Open independent copy in Circuit Studio';open.onclick=()=>openCopy(universe,selected.id,status)
      preview.append(heading,description,metadata,open)
     }
     list.append(card)
    })
   }
   search.oninput=render;category.onchange=render;difficulty.onchange=render;render()
  })
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',mount,{once:true});else root.setTimeout(mount,0)
})(typeof window!=='undefined'?window:null)

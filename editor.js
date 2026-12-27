const codeBox=$('sketch'),buildButton=$('compileCode')
let generated,firmwareProject,editorKey,original,building=false,editEpoch=0
const drafts=new Map()
function persistFirmwareDraft(){
 const saved={...(project.firmware?.drafts||{}),[editorKey]:{code:codeBox.value,base:original}}
 project.firmware={schemaVersion:1,controllers:firmwareProject?.firmware?.map(item=>({name:item.name,target:item.target,platform:item.platform,protocols:item.protocols,libraries:item.libraries,errors:item.errors,warnings:item.warnings}))||[],contracts:firmwareProject?.contracts||[],drafts:saved}
 try{localStorage.cmWorkspace=encodeWorkspace(workspace)}catch{}
}
function changedLines(before,after){
 const a=String(before||'').split(/\r?\n/),b=String(after||'').split(/\r?\n/),limit=Math.max(a.length,b.length),changes=[]
 for(let i=0;i<limit&&changes.length<12;i++)if(a[i]!==b[i])changes.push('Line '+(i+1)+': '+(a[i]||'∅')+' → '+(b[i]||'∅'))
 return {count:a.reduce((n,v,i)=>n+(v!==b[i]?1:0),0),preview:changes}
}
function cursorInfo(){
 const before=codeBox.value.slice(0,codeBox.selectionStart)
 $('cursor').textContent='Line '+before.split('\n').length+' · Column '+(before.length-before.lastIndexOf('\n'))
}
function highlightCode(code){
 const target=$('syntaxHighlight');if(!target)return
 const escape=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
 const token=/(\/\/.*|"(?:\\.|[^"])*"|\b(?:void|const|unsigned|long|int|bool|if|else|return|true|false|include|Serial|Wire)\b)/g
 target.innerHTML=String(code||'').split('\n').map(line=>escape(line).replace(token,match=>{const kind=match.startsWith('//')?'com':match.startsWith('&quot;')?'str':'kw';return '<span class="'+kind+'">'+match+'</span>'})).join('\n')||' '
 target.scrollTop=codeBox.scrollTop;target.scrollLeft=codeBox.scrollLeft
}
function drawCode(){
 const code=codeBox.value
 highlightCode(code)
 $('lineNumbers').textContent=code.split('\n').map((_,i)=>i+1).join('\n')
 codeBox.onscroll()
 cursorInfo()
 const stale=original!==generated.code
 buildButton.disabled=building||code!==original||!generated.target||!code.trim()||stale||!!generated.errors.length
 $('compileProject').disabled=building||!firmwareProject?.ready||code!==original
 $('downloadCode').disabled=!code.trim()
 $('codeState').textContent=!generated.target&&!d.board?'Place a supported controller in Circuit Studio to generate a sketch.':stale?'Circuit changed. Download your edits before regenerating.':generated.errors.length?'Generation blocked. Review the assignments.':code===original?'Generated from the active circuit.':'Edited draft · Changes stay in this browser.'
}
function renderCompilerCorrections(proposals=[]){
 const host=$('codeWarnings');if(!host)return
 for(const proposal of proposals){const line=document.createElement('p');line.textContent='Correction proposal · '+proposal.kind+' · '+proposal.action;line.dataset.correctionId=proposal.id;if(proposal.manual){const detail=document.createElement('small');detail.textContent='Dependency: '+(proposal.dependency||'manual')+' · Source: '+proposal.manual.source+' · PowerShell: '+proposal.manual.powershell+' · Verify: '+proposal.manual.verify;line.append(document.createElement('br'),detail)}host.append(line)}
 const normalized=codeBox.value.replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'')
 if(normalized!==codeBox.value){const preview=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Preview safe formatting correction';preview.append(summary);const detail=document.createElement('small');detail.textContent='Only line endings and trailing whitespace change; user code is not overwritten until approval.';preview.append(detail);const approve=document.createElement('button');approve.type='button';approve.textContent='Approve formatting correction';approve.onclick=()=>{codeBox.value=normalized;drafts.set(editorKey,{code:normalized,base:original});persistFirmwareDraft();drawCode();preview.open=false};preview.append(approve);host.append(preview)}
 if(proposals.length){const note=document.createElement('p');note.textContent='These proposals are review-only. Approve a specific change after checking the source and target; dependencies and unsupported APIs require manual intervention.';host.append(note)}
}
function openEditor(){
 window.CircuitMindWarningUI?.evaluate('firmware-readiness')
 editEpoch++
 editorKey='cmSketch.'+workspace.active+'.'+project.current
 firmwareProject=typeof generateFirmwareProject==='function'?generateFirmwareProject(project):null
 generated=generateSketch(d,reservations(project,project.current))
 let draft=drafts.get(editorKey)
 if(!draft)draft=project.firmware?.drafts?.[editorKey]
 try{draft??=JSON.parse(localStorage.getItem(editorKey))}catch{}
 original=draft?.base??generated.code
 codeBox.value=draft?.code??generated.code
 const controllers=d.loads.filter(load=>Parts.isController?.(load)||load.controller)
 const boardName=d.board||controllers[0]?.board||controllers[0]?.name||physicalFirmwareCircuit(d)?.board
 $('targetName').textContent=generated.target?((boardName||'Controller')+' · '+generated.target):boardName?('Unsupported build target · '+boardName):'No controller selected'
 if(controllers.length>1)$('targetName').append(' · '+controllers.length+' controllers in this circuit')
 const dependencies=$('dependencies');dependencies.replaceChildren()
 if(!boardName)dependencies.textContent='Choose a controller first.'
 else{
  const unique=new Map()
  for(const library of generated.libraries.length?generated.libraries:['Arduino core']){
   const key=library.toLowerCase().replace(/[_ -]/g,'').replace(/library$/,'')
   if(!unique.has(key)||/ library$/i.test(library))unique.set(key,library)
  }
  for(const library of unique.values()){const chip=document.createElement('span');chip.className='dependency-chip';chip.textContent=library.replace(/_/g,' ');dependencies.append(chip)}
 }
 const box=$('codeWarnings')
 box.replaceChildren()
 const findings=currentAudit().issues
 const contractNotes=(firmwareProject?.contracts||[]).map(contract=>contract.id+' · '+contract.protocol+' '+contract.tx+' → '+contract.rx+' · '+contract.status)
 for(const msg of [...generated.errors,...generated.warnings,...contractNotes]){
 const p=document.createElement('p');p.textContent=msg;box.append(p)
 }
 if(findings.length){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='CircuitGuard findings ('+findings.length+')';details.append(summary);for(const [kind,text] of findings){const row=document.createElement('p');row.textContent=kind+' · '+text;details.append(row)}box.append(details)}
 if(!box.children.length)box.textContent='No modeled conflicts.'
 $('buildOutput').textContent=building?'Build in progress…':!generated.target?'Select a supported controller to enable local compilation.':generated.errors.length?'Resolve generation checks before compiling.':'Local build available with the installed board toolchain.'
 const serial=$('connectSerial')
 if(serial){serial.hidden=!('serial' in navigator);serial.onclick=connectSerial}
 drawCode()
}
let serialPort,serialReader
async function connectSerial(){
 const state=$('serialState'),output=$('serialOutput');$('firmwareSerial').open=true
 try{
  if(serialReader){await serialReader.cancel();serialReader=null;state.textContent='Serial monitor stopped.';return}
  serialPort=await navigator.serial.requestPort();await serialPort.open({baudRate:115200});state.textContent='Connected at 115200 baud. Hardware results are observational only.'
  const decoder=new TextDecoderStream();serialPort.readable.pipeTo(decoder.writable).catch(()=>{});serialReader=decoder.readable.getReader()
  while(serialReader){const {value,done}=await serialReader.read();if(done)break;if(value){output.textContent=(output.textContent+value).slice(-20000);output.scrollTop=output.scrollHeight}}
 }catch(error){state.textContent=error?.name==='NotFoundError'?'Serial selection cancelled.':'Serial monitor unavailable: '+(error?.message||'permission or device error')}
 finally{if(serialReader===null&&serialPort){await serialPort.close().catch(()=>{});serialPort=null}}
}
codeBox.onscroll=()=>{$('lineNumbers').scrollTop=codeBox.scrollTop;$('syntaxHighlight').scrollTop=codeBox.scrollTop;$('syntaxHighlight').scrollLeft=codeBox.scrollLeft}
codeBox.onkeyup=codeBox.onclick=cursorInfo
codeBox.oninput=()=>{
 editEpoch++
 const draft={code:codeBox.value,base:original}
 drafts.set(editorKey,draft)
 persistFirmwareDraft()
 $('buildOutput').textContent='Export edited drafts to your IDE. Local builds accept generated sketches only.'
 drawCode()
 try{localStorage.setItem(editorKey,JSON.stringify(draft))}catch{$('codeState').textContent='Browser storage unavailable · Session only'}
}
codeBox.onkeydown=e=>{
 if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();codeBox.setRangeText('  ',codeBox.selectionStart,codeBox.selectionEnd,'end');codeBox.oninput()}
}
 $('regenerate').onclick=async()=>{
 if(codeBox.value!==original){
  const next=generateSketch(d,reservations(project,project.current)),diff=changedLines(codeBox.value,next.code)
  $('buildOutput').textContent='Regeneration preview · '+diff.count+' changed lines\n'+diff.preview.join('\n')+'\n\nYour draft remains unchanged.'
  if(!(await window.CircuitMindConfirm?.('Replace your edited draft with the current circuit sketch? Review the preview shown first.',{acceptLabel:'Replace draft'})))return
 }
 drafts.delete(editorKey)
 try{localStorage.removeItem(editorKey)}catch{}
 openEditor()
}
$('downloadCode').onclick=()=>{
 const a=document.createElement('a')
 a.download='CircuitMind.ino'
 a.href=URL.createObjectURL(new Blob([codeBox.value],{type:'text/plain'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const exportButton=$('exportFirmware')
if(exportButton)exportButton.onclick=()=>{
 const plan=typeof generateFirmwareProject==='function'?generateFirmwareProject(project):null
 const payload={schemaVersion:1,project:{name:project.name,active:project.current},controllers:plan?.firmware?.map(item=>({name:item.name,target:item.target,platform:item.platform,code:item.index===project.current?codeBox.value:item.code,errors:item.errors,warnings:item.warnings,libraries:item.libraries,protocols:item.protocols}))||[],contracts:plan?.contracts||[],generatedAt:new Date().toISOString()}
 const base=(project.name||'circuitmind-firmware').replace(/[^a-z0-9_-]+/gi,'-'),manifest=JSON.stringify(payload,null,2);let data=new Blob([manifest],{type:'application/json'}),name=base+'-firmware.json';
 if(window.fflate?.zipSync){const files={'manifest.json':new TextEncoder().encode(manifest)};for(const [index,item] of (payload.controllers||[]).entries())files['controllers/'+(index+1)+'-'+(item.name||'controller').replace(/[^a-z0-9_-]+/gi,'-')+'/'+(item.name||'controller').replace(/[^a-z0-9_-]+/gi,'-')+'.ino']=new TextEncoder().encode(item.code||'');data=new Blob([window.fflate.zipSync(files)],{type:'application/zip'});name=base+'-firmware.zip'}
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
buildButton.onclick=async()=>{
 const epoch=editEpoch
 const output=$('buildOutput')
 if(!window.CircuitMindRuntime?.canUseServer?.()){output.textContent='Open CircuitMind through its web server for compilation.';return}
 building=true;drawCode()
 output.textContent='Compiling for '+generated.target+'… First builds may take several minutes.'
 try{
 const response=await fetch('/compile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({circuit:d,links:reservations(project,project.current),code:codeBox.value})})
 const result=await response.json()
 if(epoch!==editEpoch)return
 const toolchain=result.toolchain?('\nToolchain · '+(result.toolchain.configured?'configured':'command fallback')+' · package index '+(result.toolchain.packageIndex?'present':'missing')+' · libraries '+(result.toolchain.libraries?'present':'missing')):''
 output.textContent=result.error||((result.ok?'Build passed · No upload':'Build failed')+'\n'+result.log+toolchain)
 renderCompilerCorrections(result.compilerCorrections||[])
 const hit=result.log?.match(/CircuitMind\.ino:(\d+):\d+:\s*(?:fatal )?error:/)
 if(hit){
 const lines=codeBox.value.split('\n')
 const n=Number(hit[1])-1,start=lines.slice(0,n).reduce((a,b)=>a+b.length+1,0)
 codeBox.focus();codeBox.setSelectionRange(start,start+(lines[n]?.length||0));cursorInfo()
 }
 }catch{if(epoch===editEpoch)output.textContent='Local compiler unavailable. Check that the CircuitMind server is running.'}
 finally{
 building=false;drawCode()
 if(output.textContent==='Build in progress…')output.textContent='An earlier build finished. Compile this version to see its results.'
 }
}
const projectBuildButton=$('compileProject')
if(projectBuildButton)projectBuildButton.onclick=async()=>{
 const output=$('buildOutput')
 if(codeBox.value!==original){output.textContent='Save or export the edited current sketch before compiling all generated controllers.';return}
 const plan=typeof generateFirmwareProject==='function'?generateFirmwareProject(project):null
 if(!plan||!plan.ready){output.textContent=(plan?.errors||['Project firmware preflight failed.']).join('\n');return}
 if(!window.CircuitMindRuntime?.canUseServer?.()){output.textContent='Open CircuitMind through its web server for compilation.';return}
 projectBuildButton.disabled=true;output.textContent='Compiling all controller sketches…'
 try{const response=await fetch('/compile-project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project})});const result=await response.json();output.textContent=result.error||result.results.map(item=>item.name+' · '+(item.ok?'Build passed · No upload':'Build failed')+'\n'+(item.log||item.diagnostics?.map(d=>d.message).join('\n')||'')).join('\n\n')}
 catch{output.textContent='Local project compiler unavailable. Check that the CircuitMind server is running.'}
 finally{drawCode()}
}

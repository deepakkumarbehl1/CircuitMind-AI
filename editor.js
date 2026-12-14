const codeBox=$('sketch'),buildButton=$('compileCode')
let generated,editorKey,original,building=false,editEpoch=0
const drafts=new Map()
function cursorInfo(){
 const before=codeBox.value.slice(0,codeBox.selectionStart)
 $('cursor').textContent='Line '+before.split('\n').length+' · Column '+(before.length-before.lastIndexOf('\n'))
}
function drawCode(){
 const code=codeBox.value
 $('lineNumbers').textContent=code.split('\n').map((_,i)=>i+1).join('\n')
 codeBox.onscroll()
 cursorInfo()
 const stale=original!==generated.code
 buildButton.disabled=building||code!==original||!generated.target||!code.trim()||stale||!!generated.errors.length
 $('downloadCode').disabled=!code.trim()
 $('codeState').textContent=stale?'Circuit changed. Download your edits before regenerating.':generated.errors.length?'Generation blocked. Review the assignments.':code===original?'Generated from the active circuit.':'Edited draft · Changes stay in this browser.'
}
function openEditor(){
 editEpoch++
 editorKey='cmSketch.'+workspace.active+'.'+project.current
 generated=generateSketch(d,reservations(project,project.current))
 let draft=drafts.get(editorKey)
 try{draft??=JSON.parse(localStorage.getItem(editorKey))}catch{}
 original=draft?.base??generated.code
 codeBox.value=draft?.code??generated.code
 $('targetName').textContent=d.board+' · '+(generated.target||'Export only')
 $('dependencies').textContent=generated.libraries.join('\n')||'Arduino core'
 const box=$('codeWarnings')
 box.replaceChildren()
 const findings=currentAudit().issues
 for(const msg of [...generated.errors,...generated.warnings,...findings.map(([kind,text])=>kind+' · '+text)]){
 const p=document.createElement('p');p.textContent=msg;box.append(p)
 }
 if(!box.children.length)box.textContent='No modeled conflicts.'
 $('buildOutput').textContent=building?'Build in progress…':'Ready for a local build. Save your sketch before changing assignments.'
 drawCode()
}
codeBox.onscroll=()=>{$('lineNumbers').scrollTop=codeBox.scrollTop}
codeBox.onkeyup=codeBox.onclick=cursorInfo
codeBox.oninput=()=>{
 editEpoch++
 const draft={code:codeBox.value,base:original}
 drafts.set(editorKey,draft)
 $('buildOutput').textContent='Export edited drafts to your IDE. Local builds accept generated sketches only.'
 drawCode()
 try{localStorage.setItem(editorKey,JSON.stringify(draft))}catch{$('codeState').textContent='Browser storage unavailable · Session only'}
}
codeBox.onkeydown=e=>{
 if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();codeBox.setRangeText('  ',codeBox.selectionStart,codeBox.selectionEnd,'end');codeBox.oninput()}
}
$('regenerate').onclick=()=>{
 if(codeBox.value!==original&&!confirm('Replace your edited draft with the current circuit sketch?'))return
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
buildButton.onclick=async()=>{
 const epoch=editEpoch
 const output=$('buildOutput')
 if(location.origin!=='http://127.0.0.1:4178'){output.textContent='Run node server.js and open http://127.0.0.1:4178 for compilation.';return}
 building=true;drawCode()
 output.textContent='Compiling for '+generated.target+'… First builds may take several minutes.'
 try{
 const response=await fetch('/compile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({circuit:d,links:reservations(project,project.current),code:codeBox.value})})
 const result=await response.json()
 if(epoch!==editEpoch)return
 output.textContent=result.error||((result.ok?'Build passed · No upload':'Build failed')+'\n'+result.log)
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

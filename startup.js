
library()
edit()
fit()
go('Studio')

$('scanProject').onclick=()=>{
 const report=reportFor(project)
 $('scanDetails').replaceChildren()
 let count=0
 report.audits.forEach((audit,i)=>{
  const {circuit,issues,scan,checks}=auditStudioCircuit(project.circuits[i],i,audit)
  const button=document.createElement('button')
  button.textContent=circuit+' · '+checks.length+' checks · '+issues.length+' findings ↗'
  button.onclick=()=>{$('scanDialog').close();selectCircuit(i);go('Studio')}
  $('scanDetails').append(button)
  for(const [kind,text] of issues)reviewLine('scanDetails',kind,text)
  for(const item of scan.requirements)reviewLine('scanDetails',item.state+' · '+item.id,item.detail)
  for(const warning of scan.warnings)reviewLine('scanDetails','Incomplete',warning)
  const extra=typeof reviewCircuit==='function'?reviewCircuit(project.circuits[i]):[]
  extra.forEach(f=>reviewLine('scanDetails',f.severity+' · '+f.kind,f.component+': '+f.reason))
  count+=scan.requirements.length+extra.length
 })
 $('scanSummary').textContent=report.audits.length+' circuits reviewed · '+count+' dependency checks. Ratings and return paths are user inputs. Battery protection, transients and actual wiring remain unverified.'
 $('scanDialog').showModal()
}

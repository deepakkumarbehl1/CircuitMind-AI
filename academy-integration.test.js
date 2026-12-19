const assert=require('node:assert/strict')
const fs=require('node:fs')
const test=require('node:test')
const {Academy}=require('./academy')
const {buildMentorResponse}=require('./mentor')
const {createHardwareAdvisor}=require('./hardware-advisor')
const {inspectElectricalSafety}=require('./electrical-safety')
const {analyzePowerTree}=require('./power-tree')
const {resolveDependencies}=require('./dependency-rules')

test('Academy evaluation is connected to the real CircuitGuard, Mentor and Advisor engines',()=>{
 const circuit={name:'Academy ADC exercise',board:'ESP32-S3',loads:[{name:'HC-SR04 ECHO',adcInput:true,actualVoltage:5,adcMaximum:3.3}],wires:[[{i:-1,pad:'J1.1'},{i:0,pad:'P0'}]],budget:500,limit:3.3}
 const audit=inspectElectricalSafety(circuit)
 assert.ok(audit.findings.some(item=>item.rule==='CM-ADC-001'))
 const studioAudit={safety:audit,supporting:[]}
 const mentor=buildMentorResponse({prompt:'Explain the ADC fault',circuit,audit:studioAudit})
 assert.equal(mentor.source,'local-rule-based')
 const advisor=createHardwareAdvisor({inspectElectricalSafety,analyzePowerTree,resolveDependencies}).analyze({circuit})
 assert.ok(advisor.findings.some(item=>item.rule==='CM-ADC-001'))
 const result=Academy.evaluate('analog-inputs',circuit,{audit:studioAudit,mentor,advisor})
 assert.equal(result.ok,true)
 assert.ok(result.findings.some(item=>item.rule==='CM-ADC-001'))
})

test('Studio passes live engine snapshots into Academy evaluation',()=>{
 const studio=fs.readFileSync('studio.js','utf8')
 assert.match(studio,/audit=currentAudit\(\)/)
 assert.match(studio,/buildMentorResponse/)
 assert.match(studio,/createHardwareAdvisor/)
 assert.match(studio,/academy\.evaluate\(lesson\.id,d,\{audit,mentor,advisor\}\)/)
})

test('lazy Academy loading hydrates Learn after a late script response',()=>{
 const studio=fs.readFileSync('studio.js','utf8')
 assert.match(studio,/script\.addEventListener\('load',\(\)=>\{if\(typeof renderAcademy==='function'\)renderAcademy\(\)\}/)
 assert.match(studio,/Engineering Academy is unavailable for this session/)
})

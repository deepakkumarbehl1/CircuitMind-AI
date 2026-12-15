const test=require('node:test')
const assert=require('node:assert/strict')
const mentor=require('./mentor')
const {extractRequirements,recommendComponents,pinSnapshot,buildMentorResponse,summarizeSimulation}=mentor
const {inspectElectricalSafety}=require('./electrical-safety')
const createServer=require('./server')

test('mentor extracts bounded engineering requirements from a natural-language brief',()=>{
 const result=extractRequirements('Build a 2S battery rover with an ESP32-S3, four HC-SR04 sensors, a DRV8833 motor driver, I2C and PWM telemetry.')
 assert.equal(result.boards[0],'ESP32-S3')
 assert.equal(result.quantities['HC-SR04'],4)
 assert.ok(result.components.some(item=>item.name==='DRV8833'))
 assert.deepEqual(result.interfaces.sort(),['I²C','PWM'])
 assert.ok(result.goals.includes('robotics'))
})

test('mentor recommends only registry-backed variants and flags unknown parts for discovery',()=>{
 const registry={search:query=>query==='ESP32-S3'?[{name:'ESP32-S3-DevKitC-1',variant:'ESP32-S3-DevKitC-1',source:'https://vendor.example/esp32-s3',license:'CC BY-SA',asset:'/assets/parts/'+('a'.repeat(64))+'.svg',pads:[{id:'G0'}]}]:[]}
 const result=recommendComponents({components:[{name:'ESP32-S3',quantity:1},{name:'ESP32-P4',quantity:1}]},registry)
 assert.equal(result[0].status,'available')
 assert.equal(result[1].status,'discovery-needed')
})

test('mentor reports GPIO conflicts, unassigned signals and free documented ports',()=>{
 const result=pinSnapshot({ports:[1,2,3,4],links:[{tx:1,rx:2}],loads:[{name:'sensor',pin:1},{name:'motor',signals:[{name:'PWM',pin:3},{name:'DIR',pin:undefined}]}]})
 assert.equal(result.conflicts.length,1)
 assert.equal(result.conflicts[0].pin,1)
 assert.equal(result.unassigned.length,1)
 assert.deepEqual(result.free,[4])
})

test('mentor explains CircuitGuard findings and produces actionable artifacts without certifying safety',()=>{
 const circuit={name:'demo',board:'ESP32-S3',ports:[1,2,3],loads:[{name:'HC-SR04 echo',pin:1,volts:5}],links:[]}
 const audit={safety:inspectElectricalSafety({loads:[{name:'HC-SR04 echo',actualVoltage:5,absoluteMaximum:3.6,terminals:[{role:'input',connected:true}]}]}),supporting:[]}
 const result=buildMentorResponse({prompt:'Review my ESP32-S3 HC-SR04 wiring',circuit,audit,registry:{search:()=>[]}})
 assert.equal(result.source,'local-rule-based')
 assert.match(result.beginner,/ESP32-S3/i)
 assert.ok(result.advanced.findings.some(item=>item.severity==='Critical'))
 assert.match(result.disclaimer,/not replace/i)
 assert.ok(Array.isArray(result.advanced.artifacts.wiring))
})

test('mentor exposes existing corrections as approval-gated reversible proposals',()=>{
 const result=buildMentorResponse({prompt:'Review my circuit',circuit:{board:'ESP32-S3',ports:[1,2]},audit:{safety:{findings:[]},supporting:[]},correctionPlan:{candidate:{},changes:['GPIO 1 → GPIO 2'],before:{issues:[['Critical','bad']]},after:{issues:[]}},registry:{search:()=>[]}})
 const proposal=result.advanced.proposals.find(item=>item.kind==='validated-circuit-correction')
 assert.equal(proposal.status,'awaiting-approval')
 assert.equal(proposal.requiresApproval,true)
 assert.equal(proposal.reversible,true)
})

test('mentor reports simulation absence or explicit readings without inventing measurements',()=>{
 assert.equal(summarizeSimulation(null).status,'not-run')
 assert.equal(summarizeSimulation({ok:false,error:'singular'}).status,'failed')
 assert.equal(summarizeSimulation({ok:true,analysis:'dc',nodeVoltages:{N1:3.3}}).status,'available')
})

test('mentor exposes stable UI-independent context, architecture, troubleshooting and approved-action interfaces',()=>{
 const context=mentor.createProjectContext({circuit:{board:'ESP32-S3'},audit:{safety:{findings:[]},supporting:[]}})
 assert.equal(context.version,1)
 assert.equal(mentor.architectureProposal({brief:'ESP32-S3 I2C sensor',circuit:context.circuit,registry:{search:()=>[]}}).controller,'ESP32-S3')
 assert.equal(mentor.troubleshooting(context).simulation.status,'not-run')
 assert.deepEqual(mentor.approvedActions(context),[])
 assert.equal(typeof mentor.hardwarePurchasingRecommendations,'function')
})

test('mentor API is available through the closed local static resource path',async()=>{
 const handler=createServer('',()=>{},()=>true).listeners('request')[0]
 const request={url:'/mentor.js',method:'GET',headers:{host:'127.0.0.1:4178'}}
 let code,body=''
 await handler(request,{writeHead(status){code=status},end(value){body=String(value)}})
 assert.equal(code,200)
 assert.match(body,/CircuitMindMentor/)
})

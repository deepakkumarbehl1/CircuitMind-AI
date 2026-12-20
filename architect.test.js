const test=require('node:test')
const assert=require('node:assert/strict')
const {createArchitecture,escapeHtml}=require('./architect')

test('architecture renderer escapes imported names and attribute delimiters',()=>{
 const payload='<img src=x onerror=alert(1)> "quoted" & unsafe'
 assert.equal(escapeHtml(payload),'&lt;img src=x onerror=alert(1)&gt; &quot;quoted&quot; &amp; unsafe')
 const a=createArchitecture({nodes:[{id:'n',name:payload,type:'module',properties:{voltageDomain:payload}}]})
 assert.equal(a.findNode('n').name,payload)
 assert.equal(a.findNode('n').properties.voltageDomain,payload)
})

test('architecture graph supports diverse embedded topology editing and persistence',()=>{
 const a=createArchitecture()
 const power=a.addNode({id:'power-5v',type:'power',name:'5 V rail',properties:{voltage:5,capacity:500}})
 const controller=a.addNode({id:'controller',type:'controller',name:'Main controller',properties:{voltage:3.3,gpio:[4,5]}})
 const sensor=a.addNode({id:'imu',type:'sensor',name:'IMU sensor',properties:{voltage:3.3,gpio:[4]}})
 const motor=a.addNode({id:'motor',type:'actuator',name:'Motor driver',properties:{voltage:5,current:650}})
 a.connect({from:controller.id,to:sensor.id,protocol:'I2C'})
 a.connect({from:controller.id,to:motor.id,protocol:'PWM'})
 const report=a.analyze()
 assert.equal(report.summary.nodes,4);assert.ok(report.findings.some(f=>f.kind==='gpio-conflict'));assert.ok(report.findings.some(f=>f.kind==='power-capacity'))
 a.layout();const saved=a.serialize();const reopened=a.restore(saved);assert.deepEqual(reopened.snapshot(),a.snapshot())
})

test('architecture transfer is exact-variant and approval-gated',()=>{
 const a=createArchitecture({nodes:[{id:'imu',type:'sensor',name:'BME280',physical:{query:'BME280'}}]})
 let placed=0
 const registry={search(query){assert.equal(query,'BME280');return[{id:'physical:bme280',name:'BME280 breakout',sourceName:'Local fixture',pads:[{},{}],asset:'/assets/bme.svg'}]}}
 const proposal=a.transfer('imu',registry);assert.equal(proposal.status,'approval-required');assert.equal(proposal.candidates[0].terminals,2)
 const result=a.approveTransfer('imu',proposal.candidates[0],candidate=>{placed++;return {id:candidate.id}})
 assert.equal(result.status,'placed');assert.equal(placed,1);assert.equal(a.findNode('imu').physical.id,'physical:bme280')
})

test('diagnostics preserve unverified assumptions and accept CircuitGuard evidence',()=>{
 const a=createArchitecture({nodes:[{id:'uart',type:'interface',name:'UART bridge'}]})
 const report=a.analyze({audit:{safety:{findings:[{detail:'Documented logic threshold is missing',source:'CircuitGuard'}]}}})
 assert.ok(report.findings.some(f=>f.kind==='unverified-controller'||f.kind==='missing-power'))
 assert.ok(report.findings.some(f=>f.kind==='circuitguard'&&f.evidence==='CircuitGuard'))
})

test('selected identities feed deduplicated BOM and firmware context without wiring invention',()=>{
 const a=createArchitecture({nodes:[
  {id:'mcu',type:'controller',name:'MCU',physical:{id:'physical:mcu',name:'MCU',source:'fixture'},properties:{gpio:[4]}},
  {id:'s1',type:'sensor',name:'Sensor A',physical:{id:'physical:sensor',name:'Sensor',source:'fixture'},properties:{quantity:2}},
  {id:'s2',type:'sensor',name:'Sensor B',physical:{id:'physical:sensor',name:'Sensor',source:'fixture'},properties:{quantity:1}}
 ]})
 const bill=a.bom();assert.equal(bill.length,2);assert.equal(bill.find(row=>row.id==='physical:sensor').quantity,3)
 const fw=a.firmware();assert.equal(fw.status,'ready');assert.deepEqual(fw.interfaces,[])
 assert.equal(a.mentorContext().edges.length,0)
})

test('multi-controller shared buses and power domains remain explicit',()=>{
 const a=createArchitecture()
 const p3=a.addNode({type:'power',name:'3V3 domain',properties:{voltage:3.3,capacity:800}})
 const p5=a.addNode({type:'power',name:'5V domain',properties:{voltage:5,capacity:1200}})
 const c1=a.addNode({type:'controller',name:'Flight controller',properties:{voltageDomain:p3.id,gpio:[10,11]}})
 const c2=a.addNode({type:'controller',name:'Motor controller',properties:{voltageDomain:p5.id,gpio:[10,11]}})
 const s1=a.addNode({type:'sensor',name:'IMU A',properties:{voltageDomain:p3.id}})
 const s2=a.addNode({type:'sensor',name:'IMU B',properties:{voltageDomain:p3.id}})
 a.connect({from:c1.id,to:s1.id,protocol:'I2C'});a.connect({from:c1.id,to:s2.id,protocol:'I2C'});a.connect({from:c1.id,to:c2.id,protocol:'UART'})
 const group=a.group('Flight subsystem',[c1.id,s1.id,s2.id]);assert.equal(group.nodes.length,3)
 const report=a.analyze();assert.ok(report.findings.some(f=>f.kind==='gpio-conflict'));assert.ok(report.findings.some(f=>f.kind==='unverified-bus'));assert.equal(a.firmware().controllers.length,2);assert.equal(a.snapshot().edges.length,3)
})


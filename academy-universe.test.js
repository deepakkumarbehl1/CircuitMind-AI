const assert=require('node:assert/strict')
const test=require('node:test')
const {Academy,academyLessons}=require('./academy')
const Universe=require('./circuit-universe')

test('academy exposes progressive objectives across the complete learning domains',()=>{
 assert.ok(academyLessons.length>=10)
 assert.ok(academyLessons.every(lesson=>lesson.objectives.length&&lesson.hints.length&&lesson.requirements.length))
 assert.ok(Academy.start('communication-buses').faults.includes('i2c-address-collision'))
 assert.match(Academy.hint('analog-inputs',1).text,/source|receiver|divider/i)
})

test('academy assesses topology, audit evidence and controlled faults without certifying unknowns',()=>{
 const circuit={board:'ESP32-S3',ports:[4,5],loads:[{name:'sensor'}],wires:[[{i:-1,pad:'J1.1'},{i:0,pad:'P0'}]],budget:500,limit:3.3}
 assert.equal(Academy.evaluate('analog-inputs',circuit).ok,false)
 const context={audit:{safety:{findings:[{rule:'CM-ADC-001',severity:'Critical',message:'ADC input overvoltage'}]},supporting:[]}}
 const result=Academy.evaluate('analog-inputs',circuit,context)
 assert.equal(result.ok,true)
 assert.equal(result.status,'completed')
 assert.ok(result.findings.length)
})

test('universe templates are validated, searchable and difficulty balanced',()=>{
 const stats=Universe.stats()
 assert.ok(stats.templates>=6)
 assert.equal(stats.original,true)
 assert.equal(stats.validated,stats.templates)
 assert.ok(stats.beginner&&stats.intermediate&&stats.advanced)
 assert.ok(Universe.search('I2C')[0].id==='i2c-weather-station')
 assert.equal(Universe.search('',{difficulty:'advanced'}).length,2)
})

test('opening a circuit returns an independent editable project copy',()=>{
 const first=Universe.open('ultrasonic-level-safe')
 const second=Universe.open('ultrasonic-level-safe',{name:'Student copy'})
 assert.equal(first.independent,true)
 assert.equal(second.project.name,'Student copy')
 second.circuit.loads[0].name='Changed in student copy'
 second.circuit.wires.push([{i:0,pad:'P0'},{i:1,pad:'P0'}])
 assert.notEqual(second.circuit.loads[0].name,first.circuit.loads[0].name)
 assert.notEqual(second.circuit.wires.length,first.circuit.wires.length)
 assert.equal(Universe.get('ultrasonic-level-safe').circuit.loads[0].name,'HC-SR04')
})

test('universe assessments keep findings and simulation limitations explicit',()=>{
 const template=Universe.open('drv8833-motor-safety')
 const unresolved=Universe.assess('drv8833-motor-safety',template.circuit,{fault:'motor-stall-current',audit:{safety:{findings:[]},supporting:[]}})
 assert.equal(unresolved.status,'incomplete')
 const reviewed=Universe.assess('drv8833-motor-safety',template.circuit,{fault:'motor-stall-current',findings:[{rule:'CM-MOTOR-001',message:'stall current exceeds driver'}]})
 assert.equal(reviewed.status,'review')
 assert.match(reviewed.message,/source-backed|audit/i)
})



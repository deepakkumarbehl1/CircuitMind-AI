const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('all terminals receive distinct readable label positions at fit scales', () => {
  const source = fs.readFileSync('canvas.js', 'utf8')
  const context = {}
  vm.createContext(context)
  vm.runInContext(source.slice(source.indexOf('function labelPlan('), source.indexOf('function cubicPoint(')), context)
  const plan = vm.runInContext('labelPlan', context)
  const pads = Array.from({ length: 44 }, (_, i) => ({ id: 'P' + i, label: i % 2 ? 'GND' : 'GPIO' + i, x: i < 22 ? 0 : 100, y: (i % 22) * 4 }))
  for (const scale of [.25, .7, 2, 4]) {
    const labels = plan({ w: 100, h: 100, pads }, scale)
    assert.equal(labels.size, pads.length)
    assert.ok([...labels.values()].every(label => label.visible && label.leader && Number.isFinite(label.y)))
    assert.notEqual(labels.get('P1').text, labels.get('P3').text)
    for (const side of ['start', 'end']) {
      const ys = [...labels.values()].filter(label => label.anchor === side).map(label => label.y)
      assert.equal(new Set(ys).size, ys.length)
    }
  }
})
test('repeated logical pin numbers retain distinct physical terminal labels',()=>{
 const source=fs.readFileSync('canvas.js','utf8'),context={}
 vm.createContext(context)
 vm.runInContext(source.slice(source.indexOf('function labelPlan('),source.indexOf('function canvasLabelPlans(')),context)
 const plan=vm.runInContext('labelPlan',context)
 const pads=[{id:'P1',number:'17',label:'GND',x:0,y:10},{id:'P2',number:'17',label:'GND',x:0,y:30}]
 const labels=plan({w:100,h:100,pads},1)
 assert.notEqual(labels.get('P1').text,labels.get('P2').text)
 assert.match(labels.get('P1').text,/P1/)
})
test('connector identifiers are not shown as physical package pin numbers',()=>{
 const source=fs.readFileSync('canvas.js','utf8'),context={}
 vm.createContext(context)
 vm.runInContext(source.slice(source.indexOf('function labelPlan('),source.indexOf('function canvasLabelPlans(')),context)
 const plan=vm.runInContext('labelPlan',context)
 const pads=[{id:'connector128',number:'connector128',label:'VCC',x:0,y:10},{id:'connector129',number:'connector129',label:'VCC',x:0,y:30}]
 const labels=plan({w:100,h:100,pads},1)
 assert.equal(labels.get('connector128').text,'VCC [conn.128]')
 assert.equal(labels.get('connector129').text,'VCC [conn.129]')
 const numbered=plan({w:100,h:100,pads:[
  {id:'P1',number:'17',label:'GND',x:0,y:10},{id:'P2',number:'17',label:'GND',x:0,y:30}
 ]},1)
 assert.equal(numbered.get('P1').text,'GND [pin 17 · ID P1]')
 assert.equal(numbered.get('P2').text,'GND [pin 17 · ID P2]')
})
test('dense headers keep labels on the physical connector side', () => {
  const source = fs.readFileSync('canvas.js', 'utf8'), context = {}
  vm.createContext(context)
  vm.runInContext(source.slice(source.indexOf('function labelPlan('), source.indexOf('function cubicPoint(')), context)
  const plan = vm.runInContext('labelPlan', context)
  const pads = Array.from({ length: 40 }, (_, i) => ({ id: 'J' + i, label: 'GPIO' + i, x: i % 2 ? 39 : 15, y: Math.floor(i / 2) * 20 }))
  const labels = [...plan({ w: 345, h: 430, pads }, 1).values()]
  assert.equal(labels.length, 40)
  assert.ok(labels.every(label => label.anchor === 'end'))
  assert.equal(new Set(labels.map(label => label.x + ':' + label.y)).size, pads.length)
})

test('horizontal headers preserve pin order and use aligned label lanes', () => {
  const source=fs.readFileSync('canvas.js','utf8'),context={}
  vm.createContext(context)
  vm.runInContext(source.slice(source.indexOf('function labelPlan('),source.indexOf('function canvasLabelPlans(')),context)
  const plan=vm.runInContext('labelPlan',context)
  const pads=['VIN','GND','SCL','SDA'].map((label,i)=>({id:String(i),label,x:15+i*25,y:8}))
  const labels=pads.map(p=>plan({w:110,h:140,pads},1).get(p.id))
  assert.ok(labels.every(l=>l.anchor==='middle'&&l.y<0))
  assert.ok(labels.every((l,i)=>i===0||l.x>labels[i-1].x),'labels preserve physical pin order')
  for(let i=1;i<labels.length;i++){
    const a=labels[i-1],b=labels[i]
    const widthA=pads[i-1].label.length*a.fontSize*.72,widthB=pads[i].label.length*b.fontSize*.72
    assert.ok(b.x-a.x>=(widthA+widthB)/2,'labels must not overlap')
  }
  assert.ok(labels.some((l,i)=>l.x!==pads[i].x),'crowded labels should spread while leaders retain physical endpoints')
})

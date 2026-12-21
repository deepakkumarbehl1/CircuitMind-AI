const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const {buildNetlist,simulateDC}=require('./simulation')
function library(){
 const c={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(c)
 for(const f of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
  'reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f})
 return c.window.CircuitMindPhysicalLibrary
}
const parts={model:l=>l.definition,ref:(c,n)=>({pad:c.loads[n.i].definition.pads.find(p=>p.id===n.pad)}),edges:c=>c.wires}
test('a real library resistor uses explicitly supplied resistance in the DC solver',()=>{
 const resistor=library().search('Resistor').find(p=>p.pads.length===2)
 const source={name:'Test supply',simulation:{model:'voltage-source',voltageV:5},
  definition:{pads:[{id:'p',label:'OUT'},{id:'n',label:'GND',kind:'ground'}]}}
 const c={loads:[source,{name:resistor.name,definition:resistor,simulation:{model:'resistor',resistanceOhm:1000}}],
  wires:[[{i:0,pad:'p'},{i:1,pad:resistor.pads[0].id}],[{i:0,pad:'n'},{i:1,pad:resistor.pads[1].id}]]}
 const result=simulateDC(c,parts)
 assert.equal(result.ok,true)
 assert.ok(Math.abs(Math.abs(result.branches.E1.currentA)-0.005)<1e-9)
})
test('assembled modules without validated models remain explicitly unsupported',()=>{
 const lib=library()
 for(const query of ['XL6009','SSD1306','LED matrix','ESP32-S3','HC-SR04']){
  const p=lib.search(query,{modulesOnly:true})[0]
  assert.ok(p,query+' module missing')
  const supply={name:'Reference supply',simulation:{model:'voltage-source',voltageV:5},
   definition:{pads:[{id:'p',label:'OUT'},{id:'n',label:'GND',kind:'ground'}]}}
  const c={loads:[{name:p.name,definition:p},supply],wires:[[{i:0,pad:p.pads[0].id},{i:1,pad:'n'}],[{i:0,pad:p.pads[1].id},{i:1,pad:'p'}]]}
  const net=buildNetlist(c,parts)
  assert.equal(net.status,'partial',query)
  assert.equal(net.unsupportedLoads[0].name,p.name)
 }
})

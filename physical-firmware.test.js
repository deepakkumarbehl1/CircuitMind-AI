const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const firmware=require('./firmware'),bridge=require('./physical-firmware')
let profiles
function parts(){
 if(profiles)return profiles
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(context)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','shared-source-illustrations.js','reference-modules.js','catalog.js'])
  vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f})
 const lib=context.window.CircuitMindPhysicalLibrary
 profiles=[lib.search('Adafruit BME280').find(p=>context.window.CircuitMindModuleEvidence.evidenceFor(p)),lib.search('ESP32-S3 Reverse TFT Feather',{limit:100}).find(p=>p.name==='Adafruit ESP32-S3 Reverse TFT Feather'),lib.search('Adafruit SHT31-D').find(p=>p.variant==='adafruit_42d5b33c5bec07b4d095001feeca45a1_7'&&context.window.CircuitMindModuleEvidence.evidenceFor(p))]
 assert.ok(profiles.every(Boolean));return profiles
}
function fixture(){
 const [sensor,board]=parts(),id=(p,label)=>p.pads.find(x=>x.label===label).id
 const wire=(a,b)=>[{i:0,pad:id(sensor,a)},{i:1,pad:id(board,b)}]
 return {loads:[{name:sensor.name,definition:sensor},{name:board.name,definition:board}],wires:[wire('SDI/SDA','D5'),wire('SCK/SCL','D6')]}
}
test('physical documented wiring generates the exact board target and I2C sketch without mutating the circuit',()=>{
 const c=fixture(),before=JSON.stringify(c),result=firmware.generateSketch(c)
 assert.deepEqual(result.errors,[]);assert.equal(result.target,'esp32:esp32:adafruit_feather_esp32s3_reversetft')
 assert.match(result.code,/Wire\.begin\(5, 6\)/);assert.match(result.code,/sensor1\.begin\(0x77\)/)
 assert.equal(JSON.stringify(c),before)
 assert.equal(firmware.generateFirmwareProject({circuits:[c]}).ready,true)
})
test('missing, shorted, conflicting or unverified physical connections do not produce a sketch',()=>{
 const c=fixture();c.wires.pop()
 assert.equal(firmware.generateSketch(c).code,'')
 const short=fixture();short.wires[1][1]=short.wires[0][1]
 assert.equal(firmware.generateSketch(short).code,'')
 const wrong=fixture();wrong.loads[1].definition={...wrong.loads[1].definition,sourcePinSignature:'changed'}
 assert.equal(bridge.controllerFor(wrong.loads[1].definition),null)
 assert.equal(firmware.generateSketch(wrong).code,'')
 const sensor=fixture();sensor.loads[0].definition={...sensor.loads[0].definition,asset:'/wrong.svg'}
 assert.equal(firmware.generateSketch(sensor).code,'')
 const relabel=fixture(),board=relabel.loads[1].definition
 relabel.loads[1].definition={...board,pads:board.pads.map(p=>p.id==='connector49'?{...p,label:'D6'}:p)}
 assert.equal(firmware.generateSketch(relabel).code,'')
 const invalid=fixture();invalid.wires.push([{i:0,pad:'missing'},{i:1,pad:'missing'}])
 assert.equal(firmware.generateSketch(invalid).code,'')
})
test('documented address straps and multiple controller ambiguity are preserved',()=>{
 const c=fixture(),sensor=c.loads[0].definition,find=label=>sensor.pads.find(p=>p.label===label).id
 c.wires.push([{i:0,pad:find('SDO/ADR')},{i:0,pad:find('GND')}])
 assert.match(firmware.generateSketch(c).code,/sensor1\.begin\(0x76\)/)
 c.loads.push({...c.loads[1]})
 assert.ok(firmware.generateSketch(c).errors.some(e=>e.includes('ownership')))
})
test('second documented sensor shares the physical bus and resolves its address strap',()=>{
 const c=fixture(),[,,sht]=parts(),board=c.loads[1].definition,id=(p,label)=>p.pads.find(x=>x.label===label).id
 c.loads.push({name:sht.name,definition:sht})
 c.wires.push([{i:2,pad:id(sht,'SDA')},{i:1,pad:id(board,'D5')}],[{i:2,pad:id(sht,'SCL')},{i:1,pad:id(board,'D6')}])
 let result=firmware.generateSketch(c)
 assert.deepEqual(result.errors,[]);assert.match(result.code,/Adafruit_SHT31/);assert.match(result.code,/sensor2\.begin\(0x44\)/)
 c.wires.push([{i:2,pad:id(sht,'ADDR')},{i:2,pad:id(sht,'VIN')}])
 result=firmware.generateSketch(c);assert.match(result.code,/sensor2\.begin\(0x45\)/)
 c.wires.push([{i:2,pad:id(sht,'RST')},{i:2,pad:id(sht,'GND')}])
 result=firmware.generateSketch(c);assert.equal(result.code,'');assert.ok(result.errors.some(e=>e.includes('reset is wired')))
})

test('new SHT31-D variant generates firmware only with its bound physical pin mapping',()=>{
 const c=fixture(),libContext={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(libContext)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','board-pin-evidence.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','shared-source-illustrations.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(f,'utf8'),libContext,{filename:f})
 const p=libContext.window.CircuitMindPhysicalLibrary.search('Adafruit SHT31-D').find(p=>p.variant==='adafruit_9a0c3a8a4866d90d26001e1f12590edb_1')
 const board=c.loads[1].definition,id=(p,label)=>p.pads.find(x=>x.label===label).id
 c.loads.push({name:p.name,definition:p})
 c.wires.push([{i:2,pad:id(p,'SDA')},{i:1,pad:id(board,'D5')}],[{i:2,pad:id(p,'SCL')},{i:1,pad:id(board,'D6')}],[{i:2,pad:id(p,'ADDR')},{i:2,pad:id(p,'VCC')}])
 const result=firmware.generateSketch(c)
 assert.deepEqual(result.errors,[]);assert.match(result.code,/Adafruit_SHT31/);assert.match(result.code,/sensor2\.begin\(0x45\)/)
 c.wires.push([{i:2,pad:id(p,'!RESET')},{i:2,pad:id(p,'GND')}])
 assert.equal(firmware.generateSketch(c).code,'')
})

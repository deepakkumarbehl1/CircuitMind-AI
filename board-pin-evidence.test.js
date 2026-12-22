const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {execFileSync}=require('node:child_process')
const {readBoard}=require('./tools/eagle-board-pins.cjs')
const evidence=require('./board-pin-evidence'),repairs=require('./source-pin-repairs')
const dir=path.join(__dirname,'competition/verification/visual-usability/board-sources')
test('board source parser resolves rotated pads and refuses unsafe XML',()=>{
 const xml='<eagle><drawing><board><libraries><library name="L"><packages><package name="P"><pad name="1" x="1" y="0"/><smd name="2" x="0" y="1"/></package></packages></library></libraries><elements><element name="J1" library="L" package="P" x="10" y="20" rot="R90"/></elements><signals><signal name="GND"><contactref element="J1" pad="1"/></signal></signals></board></drawing></eagle>'
 const b=readBoard(xml),p=b.elements[0].pads
 assert.deepEqual(p[0],{id:'1',x:10,y:21,net:'GND'})
 assert.deepEqual(p[1],{id:'2',x:9,y:20,net:null})
 assert.throws(()=>readBoard('<!DOCTYPE x [<!ENTITY x SYSTEM "file:///etc/passwd">]><x/>'),/Unsafe/)
 assert.throws(()=>readBoard(xml.replace(' x="1"','')),/Invalid x/)
})
test('pinned board mapping reproduces every declared position and keeps port uncertainty',()=>{
 assert.equal(evidence.length,13)
 const maps=['reverse-tft-feather-map.json','bme280-map.json','vl53l0x-map.json','ads1115-map.json','ina219-map.json','ds3231-qt-map.json','tsl2561-5v-map.json','sht31-map.json','mcp9808-map.json','aht20-map.json','mcp4725-map.json','pcf8523-map.json','tca9548a-map.json']
 let headers=0,ports=0
 for(const file of maps){
  const result=JSON.parse(execFileSync(process.execPath,['tools/verify-board-mapping.cjs',path.join(dir,file)],{encoding:'utf8'}))
  const entry=evidence.find(e=>e.variant===result.variant)
  assert.ok(entry);assert.equal(entry.sha256,result.sha256);assert.ok(result.maxHeaderErrorMm<=.1)
  headers+=result.headerPositions;ports+=result.portNets
  assert.equal(entry.pins.length,new Set(entry.pins.map(p=>p.id)).size)
 }
 assert.equal(headers,127);assert.equal(ports,40)
 const feather=evidence.find(e=>e.name.includes('Reverse TFT'))
 const d11=feather.pins.find(p=>p.label==='D11')
 assert.equal(d11.id,'connector45');assert.equal(d11.status,'board-position-matched')
 const grounds=feather.pins.filter(p=>p.label==='GND')
 assert.ok(grounds.length>=3);assert.equal(new Set(grounds.map(p=>p.boardPad)).size,grounds.length)
 assert.ok(feather.pins.filter(p=>p.status.includes('unverified')).every(p=>p.positionErrorMm===null))
})
test('ADS1115 header supply and ground follow the documented series components',()=>{
 const board=readBoard(fs.readFileSync(path.join(dir,'ads1115.brd')))
 const ads=evidence.find(e=>e.variant==='adafruit_b5f9951570be0e9678775cd7193acf99_1')
 for(const [label,element,net] of [['GND','FB2','GND'],['VDD','FB1','VDD']]){
  const pin=ads.pins.find(p=>p.label===label),component=board.elements.find(e=>e.name===element)
  assert.equal(pin.seriesPath.element,element);assert.equal(pin.seriesPath.toNet,net)
  assert.ok(component.pads.some(p=>p.net===pin.net));assert.ok(component.pads.some(p=>p.net===net))
  assert.equal(pin.status,'board-position-matched')
 }
})
test('reconciled artwork is content-addressed and pin identifiers are unique',()=>{
 assert.ok(repairs.length>=31)
 for(const r of repairs){
  const bytes=fs.readFileSync(path.join(__dirname,'assets/parts',r.artwork+'.svg'))
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),r.artwork,r.variant)
  assert.equal(new Set(r.pads.map(p=>p[0])).size,r.pads.length,r.variant)
  assert.ok(r.pads.every(p=>Number.isFinite(p[2])&&Number.isFinite(p[3])),r.variant)
 }
})


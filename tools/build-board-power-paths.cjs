// Reproduce the reviewed power-path evidence from pinned manufacturer PCB files.
const fs=require('node:fs'),path=require('node:path')
const {readBoard}=require('./eagle-board-pins.cjs')
const proofs=require('../board-pin-evidence')
const {valueOf}=require('./build-board-passives.cjs')
const recipes=[
 {file:'pcf8523.brd',variant:'adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1',
  parts:{IC1:'RTC_PCF8523T',R3:'1K'},
  paths:[['JP2:1','IC1:7'],['JP2:2','IC1:5'],['JP2:3','IC1:6'],['JP2:4','IC1:4','B1:-'],
   ['JP2:5','R3:1'],['R3:2','IC1:8'],['IC1:3','B1:+$1']],
  isolated:[['JP2:5','JP2:4']],series:['R3']},
 {file:'tca9548a.brd',variant:'adafruit_6220ddee62398d885fd79aedffc82196_1',
  parts:{U1:' TCA9548APWR'},
  paths:[...[[1,24],[2,12],[3,23],[4,22],[5,3],[6,1],[7,2],[8,21],[9,4],[10,5],[11,6],[12,7]]
   .map(([header,die])=>['JP3:'+header,'U1:'+die]),
   ...[[1,8],[2,9],[3,10],[4,11],[5,13],[6,14],[7,15],[8,16],[9,17],[10,18],[11,19],[12,20]]
   .map(([header,die])=>['JP1:'+header,'U1:'+die])],
  isolated:[['JP3:1','JP3:2']]},
 {file:'aht20.brd',variant:'adafruit_873096366da6049bbe1203fd0a4ee811_1',
  parts:{U1:'AHT20',R1:'220'},
  paths:[['JP2:1','R1:1'],['R1:2','U1:2'],['JP2:2','U1:5'],['JP2:3','U1:3'],['JP2:4','U1:4']],
  isolated:[['JP2:1','JP2:2']],series:['R1']},
 {file:'mcp4725.brd',variant:'adafruit_e6170f79b5327d9a7ed4b993bd01d983_1',
  parts:{U1:'MCP4725A1T-E/CH'},
  paths:[['JP1:1','U1:3'],['JP1:2','U1:2'],['JP1:3','U1:5'],['JP1:4','U1:4'],
   ['JP1:5','U1:6'],['JP1:6','U1:1']],isolated:[['JP1:1','JP1:2']],
  directInterfaces:[['JP1:3','U1:5'],['JP1:4','U1:4'],['JP1:5','U1:6'],['JP1:6','U1:1']]
   .map(([signal,dieSignal])=>({signal,dieSignal,supply:'U1:3',returnPad:'U1:2',externalSupply:'JP1:1',
    externalReturn:'JP1:2',minimumOffsetV:-.3,maximumOffsetV:.3,
    source:'https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf#page=3'}))},
 {file:'sht31.brd',variant:'adafruit_42d5b33c5bec07b4d095001feeca45a1_7',
  parts:{U1:'SHT31-DIS'},
  paths:[['JP2:1','U1:5'],['JP2:2','U1:7','U1:8','U1:THERMAL'],['JP2:3','U1:4'],
   ['JP2:4','U1:1'],['JP2:5','U1:2'],['JP2:6','U1:6'],['JP2:7','U1:3']],
  isolated:[['JP2:1','JP2:2']],
  directInterfaces:[['JP2:3','U1:4'],['JP2:4','U1:1'],['JP2:5','U1:2'],['JP2:6','U1:6'],['JP2:7','U1:3']]
   .map(([signal,dieSignal])=>({signal,dieSignal,supply:'U1:5',returnPad:'U1:7',externalSupply:'JP2:1',
    externalReturn:'JP2:2',minimumOffsetV:-.3,maximumOffsetV:.3,
    source:'https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=7',
    operatingOffsetsV:[0,0],operatingSource:'https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=3'}))},
 {file:'mcp9808.brd',variant:'adafruit_409e1e9f913c9d15a531c472d9dd409e_1',
  parts:{IC1:'MCP9808-E/MS'},
  paths:[['JP2:1','IC1:8'],['JP2:2','IC1:4'],['JP2:3','IC1:2'],['JP2:4','IC1:1'],
   ['JP2:5','IC1:3'],['JP2:6','IC1:7'],['JP2:7','IC1:6'],['JP2:8','IC1:5']],
  isolated:[['JP2:1','JP2:2']],
  directInterfaces:[['JP2:3','IC1:2'],['JP2:4','IC1:1'],['JP2:5','IC1:3'],
   ['JP2:6','IC1:7'],['JP2:7','IC1:6'],['JP2:8','IC1:5']]
   .map(([signal,dieSignal])=>({signal,dieSignal,supply:'IC1:8',returnPad:'IC1:4',externalSupply:'JP2:1',
    externalReturn:'JP2:2',minimumOffsetV:-.3,maximumOffsetV:.3,
    source:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2',
    operatingOffsetsV:[0,0],operatingSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3'}))},
 {file:'bme280.brd',variant:'adafruit_136a07ae8aaf30250653a8807cd44496_1',
  parts:{U1:'BME280',U2:'MIC5225-3.3'},paths:[['JP2:1','U2:1'],['U2:5','U1:6','U1:8','JP2:2'],['JP2:3','U2:2','U1:1','U1:7']],
  directInterfaces:[{signal:'JP2:5',dieSignal:'U1:5',supply:'U1:6',returnPad:'U1:1',
   externalSupply:'JP2:2',externalReturn:'JP2:3',minimumOffsetV:-.3,maximumOffsetV:.3,
   source:'https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf#page=13'}],
  internalSupplyRequirements:[{part:'U1',supplyPads:['6','8'],groundPads:['1','7'],minimumV:1.71,maximumV:3.6,
   source:'https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf#page=3',
   condition:'BME280 VDD 1.71–3.6 V and VDDIO 1.2–3.6 V. Both supply pads share the regulator output; the intersection is 1.71–3.6 V.'}],
  isolated:[['JP2:1','JP2:2','JP2:3']],regulator:'MIC5225-3.3',
  externalOutputGuidance:{maximumA:0.1,source:'https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts',
   condition:'Adafruit specifies up to 100 mA from 3Vo. Total regulator load and thermal headroom must also be checked.'}},
 {file:'vl53l0x.brd',variant:'adafruit_f744bdce577b81d3e9eea180f60030cf_7',
  parts:{U1:'VL53L0X',U2:'MIC5225_2.8V'},paths:[['JP1:1','U2:1','U2:3'],['U2:5','U1:1','U1:11','JP1:2'],['JP1:3','U2:2','U1:2','U1:3','U1:4','U1:6','U1:12']],
  fixedInterfaces:[{signal:'JP1:4',dieSignal:'U1:7',dieGround:'U1:2',externalGround:'JP1:3',
   minimumV:-.5,maximumV:3.6,source:'https://www.st.com/resource/en/datasheet/vl53l0x.pdf#page=19'}],
  internalSupplyRequirements:[{part:'U1',supplyPads:['1','11'],groundPads:['2','3','4','6','12'],minimumV:2.6,maximumV:3.5,
   source:'https://www.st.com/resource/en/datasheet/vl53l0x.pdf#page=19',
   condition:'ST table 8: AVDD operating range 2.6–3.5 V. AVDDVCSEL connects to main supply per table 3. I/O mode limits remain separate.'}],
  isolated:[['JP1:1','JP1:2','JP1:3']],regulator:'MIC5225-2.8'},
 {file:'ds3231-qt.brd',variant:'adafruit_700d5a4a02a3a52cece25300cec6ed45_1',
  parts:{IC2:'DS3231/SO',B1:'CR1220'},
  paths:[['JP1:1','IC2:2'],['JP1:2','IC2:13','B1:-'],['JP1:3','IC2:16'],
   ['JP1:4','IC2:15'],['JP1:5','IC2:14','B1:+$1'],['JP1:6','IC2:1'],
   ['JP1:7','IC2:3'],['JP1:8','IC2:4']],
  isolated:[['JP1:1','JP1:2']],
  fixedInterfaces:[['JP1:3','IC2:16'],['JP1:4','IC2:15'],['JP1:6','IC2:1'],
   ['JP1:7','IC2:3'],['JP1:8','IC2:4']].map(([signal,dieSignal])=>({
   signal,dieSignal,dieGround:'IC2:13',externalGround:'JP1:2',minimumV:-.3,maximumV:6,
   source:'https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2'}))},
 {file:'tsl2561-5v.brd',variant:'adafruit_cc5b3ba21102141e0b29d49141454cc8_1',
  parts:{U1:null,U2:'MIC5225-3.3',Q1:'BSS138',Q2:'BSS138'},
  paths:[['JP1:1','U2:1','U2:3'],['U2:5','U1:VDD','JP1:3'],
   ['JP1:2','U2:2','U1:VSS'],['JP1:5','U1:INT']],
  isolated:[['JP1:1','JP1:2','JP1:3']],
  regulator:'MIC5225-3.3',
  internalSupplyRequirements:[{part:'U1',supplyPads:['VDD'],groundPads:['VSS'],minimumV:2.7,maximumV:3.6,
   source:'https://look.ams-osram.com/m/6ecb086edd840d9f/original/TSL2561-DS000110.pdf#page=8',
   condition:'TSL2561 recommended supply range. Board VIN passes through the regulator.'}],
  fixedInterfaces:[{signal:'JP1:5',dieSignal:'U1:INT',dieGround:'U1:VSS',externalGround:'JP1:2',
   minimumV:-.5,maximumV:3.8,source:'https://look.ams-osram.com/m/6ecb086edd840d9f/original/TSL2561-DS000110.pdf#page=7'}]},
 {file:'ina219-stemma-qt.brd',variant:'adafruit_b21ee4c5056f980ff4c35523d2cbe416_1',
  parts:{U1:'INA219BIDCNT',R5:'0.1/1% (PT2512FK-070R1L)'},
  paths:[['JP1:1','U1:4'],['JP1:2','U1:3'],['JP1:3','U1:5'],['JP1:4','U1:6'],
   ['JP1:5','U1:2','R5:1','J1:1'],['JP1:6','U1:1','R5:2','J1:2']],
  isolated:[['JP1:1','JP1:2']],series:['R5'],
  shunts:[{part:'R5',terminals:['JP1:6','JP1:5'],
   source:'https://github.com/adafruit/Adafruit-INA219-Current-Sensor-PCB/blob/f7ef6a540648572549d64ff2b9b1932f17173e40/README.md'}],
  fixedInterfaces:[{signal:'JP1:4',dieSignal:'U1:6',dieGround:'U1:3',externalGround:'JP1:2',
   minimumV:-.3,maximumV:6,source:'https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4'}],
  directInterfaces:[{signal:'JP1:3',dieSignal:'U1:5',supply:'U1:4',returnPad:'U1:3',
   externalSupply:'JP1:1',externalReturn:'JP1:2',minimumOffsetV:-.3,maximumOffsetV:.3,
   source:'https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4'}]},
 {file:'ads1115.brd',variant:'adafruit_b5f9951570be0e9678775cd7193acf99_1',
  parts:{U1:'ADS1115IDGST',FB1:'MMZ2012Y152B',FB2:'MMZ2012Y152B'},
  fixedInterfaces:[['JP1:5','U1:2'],['JP1:6','U1:1'],['JP1:7','U1:9'],['JP1:8','U1:10']].map(([signal,dieSignal])=>({
   signal,dieSignal,dieGround:'U1:3',externalGround:'JP1:9',groundSeries:'FB2',
   minimumV:-.3,maximumV:5.5,source:'https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4'})),
  directInterfaces:[['JP1:1','U1:7'],['JP1:2','U1:6'],['JP1:3','U1:5'],['JP1:4','U1:4']].map(([signal,dieSignal])=>({
   signal,dieSignal,supply:'U1:8',returnPad:'U1:3',externalSupply:'JP1:10',externalReturn:'JP1:9',
   supplySeries:'FB1',returnSeries:'FB2',minimumOffsetV:-.3,maximumOffsetV:.3,
   operatingOffsetsV:[0,0],operatingSource:'https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5',
   source:'https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4'})),
  paths:[['JP1:10','FB1:1'],['FB1:2','U1:8'],['JP1:9','FB2:1'],['FB2:2','U1:3']],
  isolated:[['JP1:10','JP1:9']],series:['FB1','FB2']}
]
function build(){return recipes.map(r=>{
 const proof=proofs.find(p=>p.variant===r.variant);if(!proof)throw Error('Missing board proof '+r.variant)
 const board=readBoard(fs.readFileSync(path.join(__dirname,'../competition/verification/visual-usability/board-sources',r.file)))
 if(board.sha256!==proof.sha256)throw Error('Board revision mismatch '+r.file)
 const elements=new Map(board.elements.map(e=>[e.name,e]))
 for(const [name,value] of Object.entries(r.parts))if(elements.get(name)?.value!==value)throw Error('Part mismatch '+name)
 const net=key=>{const [part,pad]=key.split(':');return elements.get(part)?.pads.find(p=>p.id===pad)?.net}
 for(const group of r.paths){const n=net(group[0]);if(!n||group.some(k=>net(k)!==n))throw Error('Path mismatch '+group)}
 for(const group of r.isolated){const nets=group.map(net);if(nets.some(n=>!n)||new Set(nets).size!==nets.length)throw Error('Rail isolation mismatch')}
 for(const part of r.series||[])if(new Set(elements.get(part).pads.map(p=>p.net)).size!==2)throw Error('Invalid series part')
 const external=key=>{const pin=proof.pins.find(p=>p.boardPad===key&&p.status==='board-position-matched');if(!pin)throw Error('Unmatched board terminal '+key);return pin.id}
 const shunts=(r.shunts||[]).map(s=>{
  const pads=elements.get(s.part)?.pads||[],nets=s.terminals.map(net)
  if(pads.length!==2||nets.some(n=>!n)||nets[0]===nets[1]||!nets.every(n=>pads.some(p=>p.net===n)))
   throw Error('Shunt path mismatch '+s.part)
  return {part:s.part,terminalIds:s.terminals.map(external),source:s.source}
 })
 const isolated=r.isolated.map(group=>group.map(key=>{const pin=proof.pins.find(p=>p.boardPad===key);if(!pin||pin.status!=='board-position-matched')throw Error('Unmatched external pin '+key);return pin.id}))
 // Trace actual capacitors across the regulator output and return. Nominal
 // capacitance alone cannot establish effective capacitance, ESR or voltage rating.
 const outputCapacitors=r.regulator?board.elements.flatMap(e=>{
  const spec=valueOf(e.name,e.value),pair=e.pads.map(p=>p.net),out=net('U2:5'),gnd=net('U2:2')
  return /^C\d+$/.test(e.name)&&pair.length===2&&out&&gnd&&out!==gnd&&pair.includes(out)&&pair.includes(gnd)?
   [{name:e.name,value:e.value||'Unknown',capacitanceF:spec?.model==='capacitor'?spec.capacitanceF:null}]:[]
 }):[]
 // Trace each documented BSS138 footprint between an external signal and
 // the sensor. This records PCB connectivity, not an unverified FET rating.
 const signalChannels=r.regulator?board.elements.filter(e=>/^Q\d+$/.test(e.name)&&e.value==='BSS138'&&e.package==='SOT23-WIDE').flatMap(q=>{
  const qnet=id=>q.pads.find(p=>p.id===id)?.net,gate=qnet('1'),low=qnet('2'),high=qnet('3')
  const input=net('U2:1'),output=net('U2:5'),external=proof.pins.find(p=>p.net===high&&/^(?:SDA|SCL|SDI\/SDA|SCK\/SCL)$/i.test(p.label)&&p.status==='board-position-matched')
  const sensor=board.elements.find(e=>e.name==='U1')?.pads.filter(p=>p.net===low).map(p=>p.id)||[]
  const pullup=(signal,rail)=>board.elements.filter(e=>{
   const pair=e.pads.map(p=>p.net);return valueOf(e.name,e.value)?.model==='resistor'&&pair.length===2&&pair.includes(signal)&&pair.includes(rail)
  }).map(e=>({name:e.name,resistanceOhm:valueOf(e.name,e.value).resistanceOhm}))
  if(!gate||!low||!high||gate!==output||new Set([gate,low,high,input]).size!==4||!external||!sensor.length)return []
  const lowPullups=pullup(low,output),highPullups=pullup(high,input)
  if(!lowPullups.length||!highPullups.length)return []
  return [{role:/SDA/i.test(external.label)?'SDA':'SCL',externalId:external.id,transistor:q.name,package:q.package,
   sensorPads:sensor,gateNet:gate,lowNet:low,highNet:high,lowPullups,highPullups}]
 }):[]
 const regulatorLimits=r.regulator?{
  inputId:external(r.paths[0][0]),outputId:external(r.paths[1].at(-1)),groundId:external(r.paths[2][0]),
  nominalOutputV:r.regulator==='MIC5225-3.3'?3.3:2.8,inputMinimumV:2.3,inputMaximumV:16,
  outputCurrentMaximumA:0.15,dropoutMaximumAt150mAV:0.45,junctionMaximumC:125,referenceThetaCPerW:235,
  internalSupplyRequirements:(r.internalSupplyRequirements||[]).map(req=>{
   const output=net('U2:5'),ground=net('U2:2')
   if(!output||!ground||output===ground||req.supplyPads.some(p=>net(req.part+':'+p)!==output)||
      req.groundPads.some(p=>net(req.part+':'+p)!==ground))throw Error('Internal supply path mismatch '+req.part)
   return req
  }),
    outputCapacitors,outputCapacitorGuidance:{minimumF:1e-6,source:'https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9'},
    ...(r.externalOutputGuidance?{externalOutputGuidance:r.externalOutputGuidance}:{}),
  source:'https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=4',
  thermalSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9'
 }:null
 const directInterfaceLimits=(r.directInterfaces||[]).map(d=>{
  const signal=net(d.signal),supply=net(d.supply),ground=net(d.returnPad)
  const seriesMatches=(inner,outer,part)=>{
   if(!part)return inner===outer
   const pads=elements.get(part)?.pads||[]
   return inner!==outer&&pads.length===2&&pads.some(p=>p.net===inner)&&pads.some(p=>p.net===outer)
  }
  if(!signal||signal!==net(d.dieSignal)||!supply||!seriesMatches(supply,net(d.externalSupply),d.supplySeries)||
     !ground||!seriesMatches(ground,net(d.externalReturn),d.returnSeries)||new Set([signal,supply,ground]).size!==3)
   throw Error('Direct interface path mismatch '+d.signal)
  return {signalId:external(d.signal),supplyId:external(d.externalSupply),groundId:external(d.externalReturn),
   dieSignal:d.dieSignal,dieSupply:d.supply,minimumOffsetV:d.minimumOffsetV,maximumOffsetV:d.maximumOffsetV,source:d.source,
   ...(d.operatingOffsetsV?{operatingOffsetsV:d.operatingOffsetsV,operatingSource:d.operatingSource}:{}),
   ...(d.supplySeries||d.returnSeries?{railBasis:'external-series-ferrites',seriesParts:[d.supplySeries,d.returnSeries]}:{})}
 })
 const fixedInterfaceLimits=(r.fixedInterfaces||[]).map(d=>{
  const signal=net(d.signal),ground=net(d.dieGround),outer=net(d.externalGround)
  const bead=elements.get(d.groundSeries)?.pads||[]
  const groundMatches=d.groundSeries?ground!==outer&&bead.length===2&&
   bead.some(p=>p.net===ground)&&bead.some(p=>p.net===outer):ground===outer
  if(!signal||signal!==net(d.dieSignal)||!ground||!outer||signal===ground||!groundMatches||
     !Number.isFinite(d.minimumV)||!Number.isFinite(d.maximumV)||d.minimumV>=d.maximumV)
   throw Error('Fixed interface path mismatch '+d.signal)
  return {signalId:external(d.signal),groundId:external(d.externalGround),dieSignal:d.dieSignal,
   minimumV:d.minimumV,maximumV:d.maximumV,source:d.source,
   ...(d.groundSeries?{groundSeries:d.groundSeries,railBasis:'external-series-ferrite'}:{})}
 })
 return {name:proof.name,variant:r.variant,source:proof.source,revision:proof.revision,sha256:proof.sha256,
  parts:r.parts,paths:r.paths.map(group=>({pads:group,net:net(group[0])})),isolated,
  regulator:r.regulator||null,regulatorLimits,signalChannels,directInterfaceLimits,fixedInterfaceLimits,shunts,series:r.series||[]}
})}
function render(){return '// Generated from pinned manufacturer PCB sources. Run node tools/build-board-power-paths.cjs --write\n'+
 '(function(root){const data='+JSON.stringify(build(),null,1)+';if(typeof module!==\'undefined\')module.exports=data;else root.CircuitMindBoardPowerPaths=data})(typeof window!==\'undefined\'?window:globalThis)\n'}
if(require.main===module){const output=render(),file=path.join(__dirname,'../board-power-paths.js');if(process.argv.includes('--write'))fs.writeFileSync(file,output);else if(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==output)throw Error('Generated power paths differ');console.log('Verified '+recipes.length+' pinned board power paths')}
module.exports={build,render}

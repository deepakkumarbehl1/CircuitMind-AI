// Connector identities are stable within a version. Coordinates are illustration units.
const Parts=(()=>{
 const boardArtwork=globalThis.CircuitMindBoardArtwork||(typeof require==='function'?require('./board-art-layouts'):null)
 const headerDocs=globalThis.CircuitMindHeaderDocumentation||(typeof require==='function'?require('./header-documentation'):null)
 const source='https://docs.espressif.com/projects/esp-idf/en/v5.3.1/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html'
 const functions=[
 "3.3 V power supply",
 "3.3 V power supply",
 "EN",
 "RTC_GPIO4, GPIO4, TOUCH4, ADC1_CH3",
 "RTC_GPIO5, GPIO5, TOUCH5, ADC1_CH4",
 "RTC_GPIO6, GPIO6, TOUCH6, ADC1_CH5",
 "RTC_GPIO7, GPIO7, TOUCH7, ADC1_CH6",
 "RTC_GPIO15, GPIO15, U0RTS, ADC2_CH4, XTAL_32K_P",
 "RTC_GPIO16, GPIO16, U0CTS, ADC2_CH5, XTAL_32K_N",
 "RTC_GPIO17, GPIO17, U1TXD, ADC2_CH6",
 "RTC_GPIO18, GPIO18, U1RXD, ADC2_CH7, CLK_OUT3",
 "RTC_GPIO8, GPIO8, TOUCH8, ADC1_CH7, SUBSPICS1",
 "RTC_GPIO3, GPIO3, TOUCH3, ADC1_CH2",
 "GPIO46",
 "RTC_GPIO9, GPIO9, TOUCH9, ADC1_CH8, FSPIHD, SUBSPIHD",
 "RTC_GPIO10, GPIO10, TOUCH10, ADC1_CH9, FSPICS0, FSPIIO4, SUBSPICS0",
 "RTC_GPIO11, GPIO11, TOUCH11, ADC2_CH0, FSPID, FSPIIO5, SUBSPID",
 "RTC_GPIO12, GPIO12, TOUCH12, ADC2_CH1, FSPICLK, FSPIIO6, SUBSPICLK",
 "RTC_GPIO13, GPIO13, TOUCH13, ADC2_CH2, FSPIQ, FSPIIO7, SUBSPIQ",
 "RTC_GPIO14, GPIO14, TOUCH14, ADC2_CH3, FSPIWP, FSPIDQS, SUBSPIWP",
 "5 V power supply",
 "Ground",
 "Ground",
 "U0TXD, GPIO43, CLK_OUT1",
 "U0RXD, GPIO44, CLK_OUT2",
 "RTC_GPIO1, GPIO1, TOUCH1, ADC1_CH0",
 "RTC_GPIO2, GPIO2, TOUCH2, ADC1_CH1",
 "MTMS, GPIO42",
 "MTDI, GPIO41, CLK_OUT1",
 "MTDO, GPIO40, CLK_OUT2",
 "MTCK, GPIO39, CLK_OUT3, SUBSPICS1",
 "GPIO38, FSPIWP, SUBSPIWP, RGB LED",
 "SPIDQS, GPIO37, FSPIQ, SUBSPIQ",
 "SPIIO7, GPIO36, FSPICLK, SUBSPICLK",
 "SPIIO6, GPIO35, FSPID, SUBSPID",
 "RTC_GPIO0, GPIO0",
 "GPIO45",
 "GPIO48, SPICLK_N, SUBSPICLK_N_DIFF",
 "GPIO47, SPICLK_P, SUBSPICLK_P_DIFF",
 "RTC_GPIO21, GPIO21",
 "RTC_GPIO20, GPIO20, U1CTS, ADC2_CH9, CLK_OUT1, USB_D+",
 "RTC_GPIO19, GPIO19, U1RTS, ADC2_CH8, CLK_OUT2, USB_D-",
 "Ground",
 "Ground"
]
 const definitions=[]
 function register(part){
  part=boardArtwork?.apply(part)||part
  part=headerDocs?.apply(part)||part
  const ids=new Set()
  for(const p of part.pads){
   if(ids.has(p.id)||!p.label||!Number.isFinite(p.x)||!Number.isFinite(p.y))throw Error('Invalid connector')
   ids.add(p.id)
   Object.freeze(p)
  }
  Object.freeze(part.pads)
  definitions.push(Object.freeze({schema:1,...part}))
 }
 for(const sku of ['N8','N8R2','N8R8','N16R8']){
  const pads=functions.map((detail,i)=>{
   const n=detail.match(/\bGPIO(\d+)\b/)
   const gpio=n?Number(n[1]):null
   const label=n?String(gpio):i<2?'3V3':i===2?'RST':i===20?'5V':'GND'
   const locked=['N8R8','N16R8'].includes(sku)&&[35,36,37].includes(gpio)
   return {id:(i<22?'J1.':'J3.')+(i%22+1),gpio,label,locked,detail:locked?'Reserved for octal memory':detail,
    kind:n?'gpio':label==='GND'?'ground':label==='RST'?'reset':'power',x:i<22?12:194,y:15+i%22*21}
  })
  register({id:'s3-'+sku+'@1',name:'ESP32-S3-DevKitC-1-'+sku+' v1.1',type:'board',art:'s3',target:'ESP32-S3',sku,source,pads,w:206,h:478,
   ...(sku==='N8R8'?{geometryStatus:'illustrative-unverified'}:{}),
   note:'WROOM-1 · '+({N8:'8 MB flash · No PSRAM',N8R2:'8 MB flash · 2 MB PSRAM',N8R8:'8 MB flash · 8 MB octal PSRAM',N16R8:'16 MB flash · 8 MB octal PSRAM'})[sku]+' · RGB LED on GPIO38'})
 }
 function row(header,labels,x,y,dx,dy){
  return labels.split(' ').map((label,i)=>({id:header+'.'+(i+1),label,x:x+dx*i,y:y+dy*i,
   kind:label==='GND'?'ground':label==='VIN'?'power':/^(SDA|SCL|AIN[12]|BIN[12]|SLP)$/.test(label)?'gpio':/^.[12]$/.test(label)?'motor output':'inspect only'}))
 }
 register({id:'rtc@1',type:'module',art:'rtc',bus:true,chip:'DS3231',address:'0x68',name:'Adafruit DS3231 · original breakout',w:244,h:170,
  source:'https://learn.adafruit.com/adafruit-ds3231-precision-rtc-breakout/pinouts',
  note:'JP1 · VIN 2.3–5.5 V · SDA / SCL pulled up to VIN through 10 kΩ each · 0x68',
  pads:row('JP1','VIN GND SCL SDA BAT 32K SQW RST',17,152,30,0)})
 register({id:'drv@1',type:'module',art:'drv',chip:'DRV8833',name:'Adafruit DRV8833 · dual H-bridge',w:166,h:240,
  source:'https://learn.adafruit.com/adafruit-drv8833-dc-stepper-motor-driver-breakout-board/pinouts',
  note:'VMotor 2.7–10.8 V · SLP defaults low · motor terminals and sense pads are inspection only',
  pads:[...row('JP5','VM GND FLT BIN1 BIN2 SLP AIN2 AIN1',13,22,0,28),...row('JP4','ASEN BSEN',153,78,0,-28),...row('JP3','B1 B2',153,106,0,28),...row('JP2','A2 A1',153,162,0,28),...row('J1','VMotor GND',101,18,-37,0)]})
 for(const p of [{"id":"c3@1","name":"ESP32-C3-DevKitM-1","sku":"C3","type":"board","source":"https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html","pads":[{"id":"J1.1","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":12,"y":15},{"id":"J1.2","label":"3V3","gpio":null,"kind":"power","locked":false,"detail":"3.3 V power supply","x":12,"y":36},{"id":"J1.3","label":"3V3","gpio":null,"kind":"power","locked":false,"detail":"3.3 V power supply","x":12,"y":57},{"id":"J1.4","label":"2","gpio":2,"kind":"gpio","locked":false,"detail":"GPIO2, ADC1_CH2, FSPIQ · strapping pin","x":12,"y":78},{"id":"J1.5","label":"3","gpio":3,"kind":"gpio","locked":false,"detail":"GPIO3, ADC1_CH3","x":12,"y":99},{"id":"J1.6","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":12,"y":120},{"id":"J1.7","label":"RST","gpio":null,"kind":"reset","locked":false,"detail":"CHIP_PU","x":12,"y":141},{"id":"J1.8","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":12,"y":162},{"id":"J1.9","label":"0","gpio":0,"kind":"gpio","locked":false,"detail":"GPIO0, ADC1_CH0, XTAL_32K_P","x":12,"y":183},{"id":"J1.10","label":"1","gpio":1,"kind":"gpio","locked":false,"detail":"GPIO1, ADC1_CH1, XTAL_32K_N","x":12,"y":204},{"id":"J1.11","label":"10","gpio":10,"kind":"gpio","locked":false,"detail":"GPIO10, FSPICS0","x":12,"y":225},{"id":"J1.12","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":12,"y":246},{"id":"J1.13","label":"5V","gpio":null,"kind":"power","locked":false,"detail":"5 V power supply","x":12,"y":267},{"id":"J1.14","label":"5V","gpio":null,"kind":"power","locked":false,"detail":"5 V power supply","x":12,"y":288},{"id":"J1.15","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":12,"y":309},{"id":"J3.1","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":15},{"id":"J3.2","label":"21","gpio":21,"kind":"gpio","locked":false,"detail":"GPIO21, U0TXD","x":194,"y":36},{"id":"J3.3","label":"20","gpio":20,"kind":"gpio","locked":false,"detail":"GPIO20, U0RXD","x":194,"y":57},{"id":"J3.4","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":78},{"id":"J3.5","label":"9","gpio":9,"kind":"gpio","locked":false,"detail":"GPIO9  · strapping pin","x":194,"y":99},{"id":"J3.6","label":"8","gpio":8,"kind":"gpio","locked":false,"detail":"GPIO8, RGB LED · RGB LED · strapping pin","x":194,"y":120},{"id":"J3.7","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":141},{"id":"J3.8","label":"7","gpio":7,"kind":"gpio","locked":false,"detail":"GPIO7, FSPID, MTDO","x":194,"y":162},{"id":"J3.9","label":"6","gpio":6,"kind":"gpio","locked":false,"detail":"GPIO6, FSPICLK, MTCK","x":194,"y":183},{"id":"J3.10","label":"5","gpio":5,"kind":"gpio","locked":false,"detail":"GPIO5, ADC2_CH0, FSPIWP, MTDI","x":194,"y":204},{"id":"J3.11","label":"4","gpio":4,"kind":"gpio","locked":false,"detail":"GPIO4, ADC1_CH4, FSPIHD, MTMS","x":194,"y":225},{"id":"J3.12","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":246},{"id":"J3.13","label":"18","gpio":18,"kind":"gpio","locked":false,"detail":"GPIO18, USB_D-","x":194,"y":267},{"id":"J3.14","label":"19","gpio":19,"kind":"gpio","locked":false,"detail":"GPIO19, USB_D+","x":194,"y":288},{"id":"J3.15","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":309}],"w":206,"h":331,"note":"RGB LED on IO8 · review boot straps","target":"ESP32-C3","art":"c3"},{"id":"c6@1","name":"ESP32-C6-DevKitC-1 v1.2","sku":"C6","type":"board","source":"https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html","pads":[{"id":"J1.1","label":"3V3","gpio":null,"kind":"power","locked":false,"detail":"3.3 V power supply","x":12,"y":15},{"id":"J1.2","label":"RST","gpio":null,"kind":"reset","locked":false,"detail":"High: enables the chip; Low: disables the chip.","x":12,"y":36},{"id":"J1.3","label":"4","gpio":4,"kind":"gpio","locked":false,"detail":"MTMS, GPIO4, LP_GPIO4, LP_UART_RXD, ADC1_CH4, FSPIHD · strapping pin","x":12,"y":57},{"id":"J1.4","label":"5","gpio":5,"kind":"gpio","locked":false,"detail":"MTDI, GPIO5, LP_GPIO5, LP_UART_TXD, ADC1_CH5, FSPIWP · strapping pin","x":12,"y":78},{"id":"J1.5","label":"6","gpio":6,"kind":"gpio","locked":false,"detail":"MTCK, GPIO6, LP_GPIO6, LP_I2C_SDA, ADC1_CH6, FSPICLK","x":12,"y":99},{"id":"J1.6","label":"7","gpio":7,"kind":"gpio","locked":false,"detail":"MTDO, GPIO7, LP_GPIO7, LP_I2C_SCL, FSPID","x":12,"y":120},{"id":"J1.7","label":"0","gpio":0,"kind":"gpio","locked":false,"detail":"GPIO0, XTAL_32K_P, LP_GPIO0, LP_UART_DTRN, ADC1_CH0","x":12,"y":141},{"id":"J1.8","label":"1","gpio":1,"kind":"gpio","locked":false,"detail":"GPIO1, XTAL_32K_N, LP_GPIO1, LP_UART_DSRN, ADC1_CH1","x":12,"y":162},{"id":"J1.9","label":"8","gpio":8,"kind":"gpio","locked":false,"detail":"GPIO8   · RGB LED · strapping pin","x":12,"y":183},{"id":"J1.10","label":"10","gpio":10,"kind":"gpio","locked":false,"detail":"GPIO10","x":12,"y":204},{"id":"J1.11","label":"11","gpio":11,"kind":"gpio","locked":false,"detail":"GPIO11","x":12,"y":225},{"id":"J1.12","label":"2","gpio":2,"kind":"gpio","locked":false,"detail":"GPIO2, LP_GPIO2, LP_UART_RTSN, ADC1_CH2, FSPIQ","x":12,"y":246},{"id":"J1.13","label":"3","gpio":3,"kind":"gpio","locked":false,"detail":"GPIO3, LP_GPIO3, LP_UART_CTSN, ADC1_CH3","x":12,"y":267},{"id":"J1.14","label":"5V","gpio":null,"kind":"power","locked":false,"detail":"5 V power supply","x":12,"y":288},{"id":"J1.15","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":12,"y":309},{"id":"J1.16","label":"NC","gpio":null,"kind":"nc","locked":true,"detail":"Not connected as shipped","x":12,"y":330},{"id":"J3.1","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":15},{"id":"J3.2","label":"16","gpio":16,"kind":"gpio","locked":false,"detail":"U0TXD, GPIO16, FSPICS0","x":194,"y":36},{"id":"J3.3","label":"17","gpio":17,"kind":"gpio","locked":false,"detail":"U0RXD, GPIO17, FSPICS1","x":194,"y":57},{"id":"J3.4","label":"15","gpio":15,"kind":"gpio","locked":false,"detail":"GPIO15  · strapping pin","x":194,"y":78},{"id":"J3.5","label":"23","gpio":23,"kind":"gpio","locked":false,"detail":"GPIO23, SDIO_DATA3","x":194,"y":99},{"id":"J3.6","label":"22","gpio":22,"kind":"gpio","locked":false,"detail":"GPIO22, SDIO_DATA2","x":194,"y":120},{"id":"J3.7","label":"21","gpio":21,"kind":"gpio","locked":false,"detail":"GPIO21, SDIO_DATA1, FSPICS5","x":194,"y":141},{"id":"J3.8","label":"20","gpio":20,"kind":"gpio","locked":false,"detail":"GPIO20, SDIO_DATA0, FSPICS4","x":194,"y":162},{"id":"J3.9","label":"19","gpio":19,"kind":"gpio","locked":false,"detail":"GPIO19, SDIO_CLK, FSPICS3","x":194,"y":183},{"id":"J3.10","label":"18","gpio":18,"kind":"gpio","locked":false,"detail":"GPIO18, SDIO_CMD, FSPICS2","x":194,"y":204},{"id":"J3.11","label":"9","gpio":9,"kind":"gpio","locked":false,"detail":"GPIO9  · strapping pin","x":194,"y":225},{"id":"J3.12","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":246},{"id":"J3.13","label":"13","gpio":13,"kind":"gpio","locked":false,"detail":"GPIO13, USB_D+","x":194,"y":267},{"id":"J3.14","label":"12","gpio":12,"kind":"gpio","locked":false,"detail":"GPIO12, USB_D-","x":194,"y":288},{"id":"J3.15","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":194,"y":309},{"id":"J3.16","label":"NC","gpio":null,"kind":"nc","locked":true,"detail":"Not connected as shipped","x":194,"y":330}],"w":206,"h":352,"note":"RGB LED on IO8 · review boot straps","target":"ESP32-C6","art":"c6"},{"id":"p4@1","name":"ESP32-P4-Function-EV-Board v1.5.2","sku":"P4","type":"board","geometryStatus":"illustrative-unverified","source":"https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html","pads":[{"id":"J1.1","label":"3V3","gpio":null,"kind":"power","locked":false,"detail":"3.3 V power supply","x":15,"y":15},{"id":"J1.2","label":"5V","gpio":null,"kind":"power","locked":false,"detail":"5 V power supply","x":39,"y":15},{"id":"J1.3","label":"7","gpio":7,"kind":"gpio","locked":false,"detail":"GPIO7","x":15,"y":36},{"id":"J1.4","label":"5V","gpio":null,"kind":"power","locked":false,"detail":"5 V power supply","x":39,"y":36},{"id":"J1.5","label":"8","gpio":8,"kind":"gpio","locked":false,"detail":"GPIO8","x":15,"y":57},{"id":"J1.6","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":39,"y":57},{"id":"J1.7","label":"23","gpio":23,"kind":"gpio","locked":false,"detail":"GPIO23","x":15,"y":78},{"id":"J1.8","label":"37","gpio":37,"kind":"gpio","locked":false,"detail":"U0TXD, GPIO37","x":39,"y":78},{"id":"J1.9","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":15,"y":99},{"id":"J1.10","label":"38","gpio":38,"kind":"gpio","locked":false,"detail":"U0RXD, GPIO38","x":39,"y":99},{"id":"J1.11","label":"21","gpio":21,"kind":"gpio","locked":false,"detail":"GPIO21","x":15,"y":120},{"id":"J1.12","label":"22","gpio":22,"kind":"gpio","locked":false,"detail":"GPIO22","x":39,"y":120},{"id":"J1.13","label":"20","gpio":20,"kind":"gpio","locked":false,"detail":"GPIO20","x":15,"y":141},{"id":"J1.14","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":39,"y":141},{"id":"J1.15","label":"6","gpio":6,"kind":"gpio","locked":false,"detail":"GPIO6","x":15,"y":162},{"id":"J1.16","label":"5","gpio":5,"kind":"gpio","locked":false,"detail":"GPIO5","x":39,"y":162},{"id":"J1.17","label":"3V3","gpio":null,"kind":"power","locked":false,"detail":"3.3 V power supply","x":15,"y":183},{"id":"J1.18","label":"4","gpio":4,"kind":"gpio","locked":false,"detail":"GPIO4","x":39,"y":183},{"id":"J1.19","label":"3","gpio":3,"kind":"gpio","locked":false,"detail":"GPIO3","x":15,"y":204},{"id":"J1.20","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":39,"y":204},{"id":"J1.21","label":"2","gpio":2,"kind":"gpio","locked":false,"detail":"GPIO2","x":15,"y":225},{"id":"J1.22","label":"NC(1)","gpio":null,"kind":"nc","locked":true,"detail":"GPIO1 available only after board modification; consult manufacturer guide","x":39,"y":225},{"id":"J1.23","label":"NC(0)","gpio":null,"kind":"nc","locked":true,"detail":"GPIO0 available only after board modification; consult manufacturer guide","x":15,"y":246},{"id":"J1.24","label":"36","gpio":36,"kind":"gpio","locked":false,"detail":"GPIO36","x":39,"y":246},{"id":"J1.25","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":15,"y":267},{"id":"J1.26","label":"32","gpio":32,"kind":"gpio","locked":false,"detail":"GPIO32","x":39,"y":267},{"id":"J1.27","label":"NC","gpio":null,"kind":"nc","locked":true,"detail":"Not connected as shipped","x":15,"y":288},{"id":"J1.28","label":"NC","gpio":null,"kind":"nc","locked":true,"detail":"Not connected as shipped","x":39,"y":288},{"id":"J1.29","label":"33","gpio":33,"kind":"gpio","locked":false,"detail":"GPIO33","x":15,"y":309},{"id":"J1.30","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":39,"y":309},{"id":"J1.31","label":"26","gpio":26,"kind":"gpio","locked":false,"detail":"GPIO26","x":15,"y":330},{"id":"J1.32","label":"54","gpio":54,"kind":"gpio","locked":false,"detail":"GPIO54","x":39,"y":330},{"id":"J1.33","label":"48","gpio":48,"kind":"gpio","locked":false,"detail":"GPIO48","x":15,"y":351},{"id":"J1.34","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":39,"y":351},{"id":"J1.35","label":"53","gpio":53,"kind":"gpio","locked":false,"detail":"GPIO53","x":15,"y":372},{"id":"J1.36","label":"46","gpio":46,"kind":"gpio","locked":false,"detail":"GPIO46","x":39,"y":372},{"id":"J1.37","label":"47","gpio":47,"kind":"gpio","locked":false,"detail":"GPIO47","x":15,"y":393},{"id":"J1.38","label":"27","gpio":27,"kind":"gpio","locked":false,"detail":"GPIO27","x":39,"y":393},{"id":"J1.39","label":"GND","gpio":null,"kind":"ground","locked":false,"detail":"Ground","x":15,"y":414},{"id":"J1.40","label":"NC(45)","gpio":null,"kind":"nc","locked":true,"detail":"GPIO45 available only after board modification; consult manufacturer guide","x":39,"y":414}],"w":345,"h":430,"note":"J1 expansion header · stock NC pads disabled","target":"ESP32-P4","art":"p4"}])register(p)
 const get=id=>definitions.find(p=>p.id===id)
 const ports=p=>[...new Set(p.pads.filter(a=>a.kind==='gpio'&&!a.locked&&Number.isInteger(a.gpio)).map(a=>a.gpio))]
 function board(p,name=p.name){
  if(p.type!=='board')throw Error('Select a controller')
  return {name,board:p.name,profile:p.id,variant:p.variant||p.name,manufacturer:p.manufacturer||null,componentKind:p.componentKind||'board',asset:p.asset||null,source:p.source||null,art:p.art||'generic',w:p.w,h:p.h,ports:ports(p),loads:[],limit:NaN,budget:NaN}
 }
 function symbol([category,names,pins],name=names[0],origin='KiCad'){
  if(!pins.length||pins.length>512||!names.includes(name))throw Error('Invalid symbol')
  const rows=Math.ceil(pins.length/2)
  const pads=pins.map(([id,label,role],i)=>{
   const kind=/^(GND|VSS|AGND|DGND)$/i.test(label)?'ground':role==='W'||/^(VCC|VIN|VDD|3V3|5V)$/i.test(label)?'power':role==='N'?'nc':'gpio'
   return {id:'P'+i,label:label.slice(0,48),kind,number:id,locked:role==='N',detail:'Pin '+id+' · '+label+' · '+({W:'power input',w:'power output',O:'output',I:'input',P:'passive',B:'bidirectional',N:'not connected'}[role]||'review function'),x:i<rows?12:226,y:52+(i%rows)*25}
  })
  return {schema:1,type:'module',art:'symbol',name,category,origin,w:238,h:66+25*rows,pads,note:origin+' · '+category+' · generated symbol, verify physical layout and electrical limits'}
 }
 function peripheral(p){
  const common={...(p.id?{profile:p.id,definition:p}:{definition:p}),name:p.chip||p.name,variant:p.variant||p.name,manufacturer:p.manufacturer||null,...(p.libraryElectricalEvidence?{electricalEvidence:JSON.parse(JSON.stringify(p.libraryElectricalEvidence))}:{}),componentKind:p.componentKind||'unknown',ma:NaN,volts:NaN,count:1}
  if(p.type==='board')return {...common,controller:true,componentKind:'controller',board:p.name,ports:ports(p),signals:[],inputLimit:3.3,outputHigh:3.3}
  if(p.bus)return {...common,bus:true,addr:p.address,pin:NaN,clock:NaN}
  return {...common,signals:p.pads.filter(a=>a.kind==='gpio').map(a=>({name:a.label,id:a.id,pin:NaN}))}
 }
 const isController=item=>Boolean(item?.controller||item?.componentKind==='controller'||item?.type==='board')
 const componentId=(item,index=0,loads=[])=>{if(!item)return 'component-'+index;const base=typeof item.instanceId==='string'&&item.instanceId?item.instanceId:(typeof item.id==='string'&&item.id?item.id:'component-'+index);let id=base,suffix=1;while(Array.isArray(loads)&&loads.some(load=>load&&load.instanceId===id))id=base+'-'+suffix++;return id}
 function syncControllerMetadata(c){
  const controller=c.loads?.find(isController)
  if(controller){c.board=controller.board||controller.name||c.board;c.ports=Array.isArray(controller.ports)?[...controller.ports]:ports(model(controller));c.limit=Number.isFinite(controller.limit)?controller.limit:(Number.isFinite(c.limit)?c.limit:3.3);c.outputHigh=Number.isFinite(controller.outputHigh)?controller.outputHigh:(Number.isFinite(c.outputHigh)?c.outputHigh:3.3)}
  else{delete c.board;delete c.ports;delete c.limit;delete c.outputHigh;delete c.boardEvidence}
  return c
 }
 function migrateCircuit(c){
  if(!c||!Array.isArray(c.loads))return c
  c.loads.forEach((item,index)=>{
   if(!item.instanceId)item.instanceId=componentId(item,index)
   // Add new reviewed guidance to older projects only when the saved board
   // still matches the exact reference geometry. Preserve existing evidence.
   const current=get(item.profile),saved=item.definition
   if(item.electricalEvidence||!current?.libraryElectricalEvidence||!saved||
      saved.id!==current.id||saved.name!==current.name||saved.asset!==current.asset||
      saved.w!==current.w||saved.h!==current.h||saved.pads?.length!==current.pads.length)return
   const pins=new Map(saved.pads.map(p=>[p.id,p]))
   if(pins.size!==current.pads.length||!current.pads.every(p=>{
    const q=pins.get(p.id);return q&&['label','gpio','kind','x','y','locked'].every(k=>q[k]===p[k])
   }))return
   item.electricalEvidence=JSON.parse(JSON.stringify(current.libraryElectricalEvidence))
  })
  let controller=c.loads.find(isController)
  if(!controller&&c.board){
   const text=String(c.board).toLowerCase(),profile=definitions.find(p=>p.type==='board'&&(p.name?.toLowerCase()===text||p.name?.toLowerCase().includes(text)||p.target?.toLowerCase()===text))
   if(profile){controller={...peripheral(profile),profile:profile.id,definition:profile,instanceId:'controller-'+profile.id,x:Number.isFinite(c.boardX)?c.boardX:57,y:Number.isFinite(c.boardY)?c.boardY:25,angle:c.angle||0};c.loads.push(controller);const controllerIndex=c.loads.length-1;for(const wire of c.wires||[])for(const node of wire)if(node.i===-1)node.i=controllerIndex}
  }
  if(controller)syncControllerMetadata(c)
  return c
 }
 function model(item,controller=false){
  let p=(item.definition&&item.definition.asset)?item.definition:((typeof window!=='undefined'?window.CircuitMindPhysicalLibrary?.get(item.profile,item.variant):null)||get(item.profile)||item.definition)
  if(!p&&controller&&item.board){
   const text=String(item.board).toLowerCase()
   const family=text.match(/esp32[- ]?(s3|c3|c6|p4)/)?.[1]
   if(family)p=definitions.find(def=>def.name.toLowerCase().includes('esp32-'+family))
  }
  if(p)return typeof window!=='undefined'?(window.CircuitMindPhysicalLibrary?.restoreSourceBuses?.(p)||p):p
  if(controller){
   const portsList=Array.isArray(item.ports)?item.ports:[]
   const pads=portsList.map((gpio,i)=>({id:'IO'+gpio,gpio,label:String(gpio),kind:'gpio',x:194,y:20+i*25}))
   return {name:item.board,w:206,h:Math.max(250,40+pads.length*25),type:'board',art:'generic',pads,note:'Illustrative map · confirm exact board variant'}
  }
  const labels=item.signals?item.signals.map(s=>s.name):item.bus?['SDA','SCL']:['Signal']
  const part=symbol(['Signal model',[item.name],labels.map((l,i)=>[String(i+1),l,'?'])],item.name,'Provisional')
  part.pads.forEach(a=>a.kind='gpio')
  return part
 }
 function ref(c,node){
  const item=node.i<0?c:c.loads[node.i]
  if(!item)return
  const m=model(item,node.i<0),pad=m.pads.find(a=>a.id===node.pad)
  if(!pad)return
  const slot=m.pads.filter(a=>a.kind==='gpio').indexOf(pad)
  const target=item.signals?.[slot]||item,key=item.bus&&pad.label==='SCL'?'clock':'pin'
  return {item,pad,target,key}
 }
 const nodeKey=n=>n.i+':'+n.pad
 const edgeKey=pair=>pair.map(nodeKey).sort().join('|')
 function toggleCrossing(c,a,b){
  const first=String(a||''),second=String(b||''),crossings=c.crossings??(c.crossings=[])
  const i=crossings.findIndex(item=>(item.a===first&&item.b===second)||(item.a===second&&item.b===first))
  if(i>=0){crossings.splice(i,1);return false}
  if(!first||!second||first===second)return false
  crossings.push({schema:1,a:first,b:second,connected:true})
  return true
 }
 function edges(c){
  const b=model(c,true),physical=[...(c.wires||[])],out=[...physical]
  if(!c.loads.some(isController))c.loads.forEach((l,i)=>{
   for(const a of model(l).pads){
    if(a.kind!=='gpio')continue
    const node={i,pad:a.id},r=ref(c,node),n=r.target[r.key]
    const h=b.pads.find(h=>h.gpio===n&&Number.isInteger(n))
    if(h)out.push([{i:-1,pad:h.id},node])
   }
  })
  const byKey=new Map(physical.map(pair=>[edgeKey(pair),pair]))
  for(const crossing of c.crossings||[]){
   const first=byKey.get(crossing.a),second=byKey.get(crossing.b)
   if(!first||!second||crossing.connected===false)continue
   const link=[first[0],second[0]]
   link.virtual=true;link.crossing=crossing;out.push(link)
  }
  return out
 }
 // Source-declared internal buses join electrical nets without adding visible wires.
 function electricalEdges(c){
  const out=edges(c), touched=new Map(), emitted=new Set(out.map(edgeKey))
  const touch=n=>{if(!touched.has(n.i))touched.set(n.i,new Set());touched.get(n.i).add(n.pad)}
  for(const pair of out)for(const n of pair)touch(n)
  for(const [i,seen] of touched){
   const item=i<0?c:c.loads[i]
   if(!item)continue
   const m=model(item,i<0),valid=new Set(m.pads.map(p=>p.id))
   const groups=(Array.isArray(m.internal)?m.internal:[]).filter(g=>Array.isArray(g))
    .map(g=>[...new Set(g.filter(id=>typeof id==='string'&&valid.has(id)))])
   let changed=true
   while(changed){
    changed=false
    for(const group of groups){
     if(group.length<2||!group.some(id=>seen.has(id)))continue
     const a={i,pad:group[0]}
     for(const id of group){
      if(!seen.has(id)){seen.add(id);changed=true}
      if(id===a.pad)continue
      const pair=[a,{i,pad:id}],key=edgeKey(pair)
      if(!emitted.has(key)){emitted.add(key);out.push(pair)}
     }
    }
   }
  }
  return out
 }
 const same=(a,b)=>a.i===b.i&&a.pad===b.pad
 function connect(c,a,b,remove=false){
  if(a.i>b.i)return connect(c,b,a,remove)
  const u=ref(c,a),v=ref(c,b)
  if(!u||!v||same(a,b)||a.i===b.i&&a.i===-1||u.pad.locked||v.pad.locked)throw Error('Choose two distinct, available pins.')
  if(a.i===-1&&u.pad.kind==='gpio'&&v.pad.kind==='gpio'){
   v.target[v.key]=remove?NaN:u.pad.gpio
   return
  }
  const wires=c.wires??=[]
  const i=wires.findIndex(([x,y])=>same(x,a)&&same(y,b)||same(x,b)&&same(y,a))
  if(remove){if(i>=0)wires.splice(i,1);return}
  if(i<0)wires.push([a,b])
 }
 function detach(c,i,remove=false){
  const l=c.loads[i]
  if(!l)return false
  for(const s of l.signals||[l])s.pin=NaN
  if(l.bus)l.clock=NaN
  c.wires=(c.wires||[]).filter(e=>!e.some(n=>n.i===i))
  if(remove){
   c.loads.splice(i,1)
   for(const e of c.wires)for(const n of e)if(n.i>i)n.i--
  }
  return true
 }
 function inspect(c){
  const b=model(c,true),issues=[],nets=new Map()
  const key=n=>n.i+':'+n.pad
  for(const [a,z] of electricalEdges(c)){
   const group=new Set([...(nets.get(key(a))||[key(a)]),...(nets.get(key(z))||[key(z)])])
   for(const id of group)nets.set(id,group)
  }
 const controllers=c.loads.map((item,index)=>({item,index})).filter(({item})=>isController(item))
 const heads=group=>{
  const pads=[]
  if(!controllers.length&&c.board)pads.push(...b.pads.filter(p=>group?.has('-1:'+p.id)))
  for(const {item,index} of controllers){
   const profile=model(item)
   pads.push(...profile.pads.filter(p=>group?.has(index+':'+p.id)))
  }
  return pads
 }
  for(const net of new Set(nets.values())){
   const h=heads(net),rails=new Set(h.filter(p=>p.kind==='power').map(p=>p.label))
   if(rails.size>1||rails.size&&h.some(p=>p.kind==='ground'))issues.push(['Critical','Conflicting supply or ground connections on '+h.map(p=>p.id).join(', ')])
   if(h.filter(p=>p.kind==='gpio').length>1)issues.push(['Review','Multiple GPIOs connected on one net. Verify direction and drive states.'])
   if(rails.has('5V')&&h.some(p=>p.kind==='gpio'))issues.push(['Critical','5 V rail directly connected to GPIO.'])
   for(const a of h)if(/USB|strapping|RGB LED|U0[RT]XD/.test(a.detail||'')||b.art==='s3'&&[0,3,45,46].includes(a.gpio))issues.push(['Review',a.id+' · check boot and shared functions · '+a.detail])
  }
  c.loads.forEach((l,i)=>{
   const p=model(l),label=l.name+' #'+(i+1)
   const connected=a=>heads(nets.get(i+':'+a.id))
   const ground=p.pads.filter(a=>a.kind==='ground')
   if(ground.length&&!ground.some(a=>connected(a).some(h=>h.kind==='ground')))issues.push(['Missing ground',label+' · no modeled board return. Check isolation.'])
   for(const a of p.pads.filter(a=>a.kind==='power')){
    const supplies=connected(a).filter(h=>h.kind==='power')
    if(!supplies.length)issues.push(['Unknown',label+' · '+a.label+' has no modeled board supply.'])
    if(p.art==='rtc'&&supplies.some(h=>h.label==='5V')&&p.pads.some(a=>a.kind==='gpio'&&connected(a).some(h=>h.kind==='gpio')))issues.push(['Critical',label+' · SDA/SCL pull-ups to 5 V VIN. Review level translation.'])
   }
   if(p.art==='drv')issues.push(['Unknown',label+' · verify motor supply, stall current, sleep enable and thermal limits.'])
  })
  if(c.wires?.length)issues.push(['Review','Additional wire nets are checked for board rail conflicts. Indirect GPIO routing and output direction require manual review.'])
  return issues
 }
 return {definitions,get,ports,board,peripheral,model,symbol,edges,electricalEdges,edgeKey,toggleCrossing,connect,detach,inspect,ref,isController,componentId,syncControllerMetadata,migrateCircuit}
})()
if(typeof module!=='undefined')module.exports=Parts
if(typeof window!=='undefined')window.CircuitMindParts=Parts

// Manufacturer pinout and limits for exact package projections. Never infer
// device ratings from a package name or a similar symbol.
(function(root){
 // Manufacturer pin tables, indexed by package pin number. Each binding also
 // checks the exact imported asset and pin geometry before exposing evidence.
 const trinamic={
  'physical:43709ce3cc5aedaa30e2':{name:'TMC2208-LA-T',footprint:'trinamic-footprints:QFN28P',
   asset:'d72ae5681a4b61ed1bd5ae673a37efe4e4c5409bda8f9f98eedb81a2c81df6f1',signature:'1ed32e044aa3d586',family:'2208'},
  'physical:59bbe971a7f1aa5c3084':{name:'TMC2208-LA-T',footprint:'digikey-footprints:VFQFN-28-1EP_5x5mm',
   asset:'c9b4b20cbe545ee0d34928af96485959e113fec23a6e2153344856019654d577',signature:'6e7f3b16a628bafc',family:'2208'},
  'physical:50f47ca62de42eec2b86':{name:'TMC2130-LA-T',footprint:'trinamic-footprints:QFN36P',
   asset:'53b60e8577f317e779238ac7353a8c58045efeaa23e787161ff76a674e7c593f',signature:'48b3fb05e6e71153',family:'2130LA'},
  'physical:aa42ce021db37ca55f34':{name:'TMC2130-TA-T',footprint:'trinamic-footprints:eTQFP48',
   asset:'eba31391eaca5c271ea6532f2329f8f1504874b84a2e69569013b5853c0337d1',signature:'d341a248facb6fde',family:'2130TA'},
  'physical:0e8a93f6de1efd325064':{name:'TMC5160-TA',footprint:'trinamic-footprints:eTQFP48',
   asset:'eba31391eaca5c271ea6532f2329f8f1504874b84a2e69569013b5853c0337d1',signature:'1d662f85491c1bbf',family:'5160TA'}
 }
 const trinamicPins={
  '2208':'OB2 ENN GND CPO CPI VCP NC 5VOUT MS1 MS2 DIAG INDEX CLK PDN_UART VCC_IO STEP VREF GND DIR NC OA2 VS BRA OA1 NC OB1 BRB VS PAD',
  '2130LA':'CLK CSN_CFG3 SCK_CFG2 SDI_CFG1 SDO_CFG0 STEP DIR VCC_IO DNC SPI_MODE NC GNDP OB1 BRB OB2 VS DCO DCEN_CFG4 DCIN_CFG5 DIAG0 DIAG1 DRV_ENN_CFG6 AIN_IREF GNDA 5VOUT VCC CPO CPI VCP VSA VS OA2 BRA OA1 GNDP TST_MODE PAD',
  '2130TA':'TST_MODE CLK CSN_CFG3 SCK_CFG2 SDI_CFG1 NC SDO_CFG0 STEP DIR VCC_IO DNC SPI_MODE GNDP DNC OB1 DNC BRB DNC OB2 DNC VS DNC DCO DCEN_CFG4 DCIN_CFG5 DIAG0 DIAG1 DNC DRV_ENN_CFG6 AIN_IREF NC GNDA 5VOUT VCC CPO NC CPI VCP VSA VS DNC OA2 DNC BRA DNC OA1 DNC GNDP PAD',
  '5160TA':'HB1 CB1 12VOUT VSA 5VOUT GNDA SRAL SRAH SRBH SRBL TST_MODE CLK CSN_CFG3 SCK_CFG2 SDI_CFG1 SDO_CFG0 REFL_STEP REFR_DIR GNDD VCC_IO SD_MODE SPI_MODE ENCB_DCEN_CFG4 ENCA_DCIN_CFG5 ENCN_DCO_CFG6 DIAG0_SWN DIAG1_SWP DRV_ENN VCC GNDD CPO CPI VS VCP CA2 HA2 BMA2 LA2 LA1 BMA1 HA1 CA1 CB2 HB2 BMB2 LB2 LB1 BMB1 PAD'
 }
 function trinamicEvidence(p){
  const b=trinamic[p?.id],signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!signature||p.name!==b.name||p.variant!=='digikey-kicad:Trinamic Motion Control GmbH:'+b.name+':'+b.footprint||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+b.asset+'.svg'||
   signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==b.signature)return null
  const names=trinamicPins[b.family].split(' '),alias=s=>s==='N.C.'?'NC':s==='GND/PAD'?'PAD':s
  if(p.pads.length!==names.length||names.some((name,i)=>!p.pads.some(q=>q.id===String(i+1)&&alias(q.label)===name)))return null
  const family=b.family.slice(0,4),doc=family==='2208'?
   'https://www.analog.com/media/en/technical-documentation/data-sheets/tmc2202_tmc2208_tmc2224_datasheet_rev1.14.pdf':
   family==='2130'?'https://www.analog.com/media/en/technical-documentation/data-sheets/TMC2130_datasheet_rev1.15.pdf':
   'https://www.analog.com/media/en/technical-documentation/data-sheets/TMC5160A_datasheet_rev1.17.pdf'
  const pinSource=doc+'#page='+(family==='2208'?9:family==='2130'?11:12),
   limits=doc+'#page='+(family==='2208'?69:family==='2130'?90:family==='5160'?70:70)
  // The 5160 document uses its own section pagination.
  const limitSource=family==='5160'?doc:limits
  const absolute=family==='5160'?doc:doc+'#page='+(family==='2208'?68:89)
  const ids=name=>names.flatMap((n,i)=>n===name?[String(i+1)]:[])
  const grounds=names.flatMap((n,i)=>/^(GND|GNDP|GNDA|GNDD|PAD)$/.test(n)?[String(i+1)]:[])
  const vs=ids('VS'),vsa=ids('VSA'),vio=ids('VCC_IO')
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,...(condition?{condition}:{})})
  const range=family==='2208'?[5.5,36]:family==='2130'?[5.5,46]:[10,55]
  const documentedKinds=Object.fromEntries(names.map((n,i)=>[String(i+1),
   /^(GND|GNDP|GNDA|GNDD|PAD)$/.test(n)?'ground':
   /^(VS|VSA|VCC|VCC_IO)$/.test(n)?'power':
   (n==='DNC'||(b.family==='2208'&&n==='NC'))?'nc':/^(STEP|DIR|CLK|ENN|SPI_MODE|CSN_CFG3|SCK_CFG2|SDI_CFG1|VREF|MS1|MS2)$/.test(n)?'input':
   /^(DIAG|INDEX|DIAG0|DIAG1|DCO|5VOUT|OA1|OA2|OB1|OB2)$/.test(n)?'output':'unknown']))
  const documentedLabels=Object.fromEntries(p.pads.map(q=>[q.id,q.label==='PAD'&&q.id===String(names.length)?
   (family==='2208'?'GND':family==='2130'?'GNDD':'GNDD/GNDP')+' (exposed pad)':q.label==='GND/PAD'?'GND (exposed pad)':q.label]))
  const e={identity:p.name,variant:p.variant,componentKind:'bare-ic',documentedKinds,documentedLabels,source:pinSource,sources:[pinSource,limitSource,absolute],status:'partial',conflicts:[],
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:names.length,totalPins:names.length,
    signature:signature(p.pads.map(q=>[q.id,documentedLabels[q.id],q.x,q.y]))},
   fields:{packagePinout:field(names.length+' package terminals match the manufacturer pin table',pinSource,'manufacturer-pinout'),
    pinFunctions:field(Object.fromEntries(names.map((n,i)=>[String(i+1),n])),pinSource,'manufacturer-pinout'),
    operatingVoltage:field(range[0]+'–'+range[1]+' V',limitSource,'recommended-operating',
     family==='5160'?'Motor/bridge supply. VSA has a separate 50 V upper limit.':'Supply range using the internal 5 V regulator.'),
    logicSupply:field('3.00–5.25 V',limitSource,'recommended-operating','VCC_IO supply.'),
    logicAbsolute:field('−0.5 V to VCC_IO + 0.5 V',absolute,'absolute-maximum','Stress limit only.'),
    junctionMaximum:field('150 °C maximum',absolute,'absolute-maximum','Stress limit only.'),
    interfaces:field(family==='2208'?['STEP/DIR','single-wire UART']:['SPI','STEP/DIR'],pinSource,'manufacturer-interface'),
    junctionOperating:field('−40 to 125 °C',limitSource,'recommended-operating'),
    supportingCircuitry:field(family==='5160'?'External MOSFET bridge and gate charge capacitors required.':
     'Provide local supply filtering and charge-pump capacitors as shown in the application circuit.',
     doc+'#page='+(family==='2208'?13:family==='2130'?13:14),'application-guidance')},
   supplyRails:[{pinIds:vs,groundIds:grounds,minimum:range[0],maximum:range[1],source:limitSource},
    {pinIds:vio,groundIds:grounds,minimum:3,maximum:5.25,source:limitSource}],
   requiredConnections:{pinIds:[...vs,...vsa,...vio,...grounds],source:pinSource},
   relativeInputLimits:{pinIds:names.flatMap((n,i)=>/^(STEP|DIR|CLK|ENN|SPI_MODE|CSN_CFG3|SCK_CFG2|SDI_CFG1|MS1|MS2)$/.test(n)?[String(i+1)]:[]),
    supplyId:vio[0],groundIds:grounds,minimumOffset:-.5,maximumOffset:.5,source:absolute},
   terminalVoltageLimits:[{positiveId:vs[0],negativeId:grounds[0],maximum:family==='2208'?39:family==='2130'?49:60,source:absolute}],
   unknownFields:['land-pattern manufacturing validation','actual motor and thermal conditions','complete external circuit'],
   conditions:['Generated package projection. Verify all supply and ground pins, cooling and application circuitry.']}
  e.fields.motorCurrentGuidance=family==='5160'?
   field('Motor current depends on the external MOSFET bridge and sense network.',limitSource,'application-guidance'):
   field((family==='2208'?'1.2':b.family==='2130LA'?'1.2':'1.4')+' A RMS per coil design guideline',limitSource,
    'design-guideline','Actual continuous current depends on PCB cooling, sense settings and operating conditions.')
  if(vsa.length)e.supplyRails.push({pinIds:vsa,groundIds:grounds,minimum:range[0],maximum:family==='5160'?50:46,source:limitSource})
  if(family==='5160')e.fields.interfaces=field(['SPI','STEP/DIR','UART'],pinSource,'manufacturer-interface')
  return e
 }
 const source='https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf'
 const quadAmplifiers={
  'physical:6bc2079098053836bd90':{name:'LM324N',variant:'digikey-kicad:Texas Instruments:LM324N:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'7fc6c5be699d4876',runtimeSignature:'6ab882de7b4faaac',package:'PDIP-14'},
  'physical:2175694b7550da13504c':{name:'LM324AN',variant:'digikey-kicad:Texas Instruments:LM324AN:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'7fc6c5be699d4876',runtimeSignature:'6ab882de7b4faaac',package:'PDIP-14'},
  'physical:83b05c89de74fa622035':{name:'LM324ADR',variant:'digikey-kicad:Texas Instruments:LM324ADR:digikey-footprints:SOIC-14_W3.9mm',
   asset:'25f440447634a6f2bc6a595a49ce136f5ca546e058daec823ba68b62d01df1bd',signature:'7ab3bb8b3c589679',runtimeSignature:'a745dddf917c0bf3',package:'SOIC-14'}
 }
 function onsemiDualAmplifierEvidence(p){
  const names={'physical:2a5a80e113d5e4b4ba3e':'LM358AN','physical:94801988b058dc6993e9':'LM358N'},name=names[p?.id]
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!name||p.name!==name||p.variant!=='digikey-kicad:ON Semiconductor:'+name+':digikey-footprints:DIP-8_W7.62mm'||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg'||
   !sig||!['3f9741ac8970e186','dbc0161d2c1e481b'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://www.onsemi.com/download/data-sheet/pdf/lm358a-d.pdf',pins=doc+'#page=1',limits=doc+'#page=3',absolute=doc+'#page=2'
  const labels=['1OUT','1IN−','1IN+','VCC−','2IN+','2IN−','2OUT','VCC+']
  const documentedLabels=Object.fromEntries(labels.map((v,i)=>[String(i+1),v]))
  const documentedKinds=Object.fromEntries(labels.map((v,i)=>[String(i+1),i===3||i===7?'power':v.includes('OUT')?'output':'input']))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,absolute],status:'partial',conflicts:[],
   documentedLabels,documentedKinds,packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:8,totalPins:8,
    signature:sig(p.pads.map(q=>[q.id,documentedLabels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(documentedLabels,pins,'manufacturer-pinout'),
    operatingVoltage:field('3–32 V',pins,'recommended-operating','Supply difference; absolute maximum is also 32 V.',{minimum:3,maximum:32,unit:'V'}),
    supplyAbsolute:field('32 V maximum',absolute,'absolute-maximum','Stress limit only.'),
    ambientRange:field('0–70 °C',absolute,'recommended-operating'),
    commonMode:field('VCC− to VCC+ − 2 V at VCC = 30 V over temperature',doc+'#page=7','characterized-range')},
   supplyRails:[{pinIds:['8'],groundIds:['4'],minimum:3,maximum:32,source:pins}],
   requiredConnections:{pinIds:['8','4'],source:pins},terminalVoltageLimits:[{positiveId:'8',negativeId:'4',maximum:32,source:absolute}],
   amplifierInputs:{channels:[{positiveId:'3',negativeId:'2'},{positiveId:'5',negativeId:'6'}],positiveSupplyId:'8',negativeSupplyId:'4',
    commonModeMinOffset:0,commonModeMaxOffset:-2,commonModeSupplyV:30,absoluteMinOffset:-.3,absoluteMaximumV:32,
    differentialMaximumV:32,operatingSource:doc+'#page=7',absoluteSource:absolute},
   unknownFields:['actual load and cooling','land-pattern manufacturing suitability','common-mode limits at other supply voltages'],
   conditions:['Verify output swing and current at the actual load.']}
 }
 function quadAmplifierEvidence(p){
  const b=quadAmplifiers[p?.id],signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const original=Array.from({length:14},(_,i)=>i===3?'VCC':i===10?'GND':'Pin '+(i+1))
  const rawSignature=signature&&p?.pads?signature(p.pads.map(q=>[q.id,q.label,q.x,q.y])):null
  if(!b||p.name!==b.name||p.variant!==b.variant||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+b.asset+'.svg'||
   !signature||p.pads.length!==14||![b.signature,b.runtimeSignature].includes(rawSignature)||
   (rawSignature===b.signature&&original.some((label,i)=>!p.pads.some(q=>q.number===String(i+1)&&q.label===label))))return null
  const doc='https://www.ti.com/lit/ds/symlink/lm324.pdf',pinSource=doc+'#page=3',limits=doc+'#page=6',absolute=doc+'#page=5'
  const labels=['1OUT','1IN−','1IN+','VCC+','2IN+','2IN−','2OUT','3OUT','3IN−','3IN+','VCC−','4IN+','4IN−','4OUT']
  const kinds=['output','input','input','power','input','input','output','output','input','input','power','input','input','output']
  const documentedLabels=Object.fromEntries(labels.map((v,i)=>[String(i+1),v]))
  const documentedKinds=Object.fromEntries(kinds.map((v,i)=>[String(i+1),v]))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,limits,absolute],status:'partial',conflicts:[],
   documentedLabels,documentedKinds,packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:14,totalPins:14,
    signature:signature(p.pads.map(q=>[q.id,documentedLabels[q.id],q.x,q.y]))},
   fields:{packagePinout:field('14 of 14 '+b.package+' pins match the manufacturer pinout',pinSource,'manufacturer-pinout'),
    pinFunctions:field(documentedLabels,pinSource,'manufacturer-pinout'),
    operatingVoltage:field('3–30 V',limits,'recommended-operating','Supply difference for '+b.name+'; excludes B versions.',{minimum:3,maximum:30,unit:'V'}),
    commonMode:field('VCC− to VCC+ − 2 V',limits,'recommended-operating','Common-mode voltage.'),
    supplyAbsolute:field('32 V maximum',absolute,'absolute-maximum','Stress limit only.'),
    ambientRange:field('0–70 °C',limits,'recommended-operating')},
   supplyRails:[{pinIds:['4'],groundIds:['11'],minimum:3,maximum:30,source:limits}],
   requiredConnections:{pinIds:['4','11'],source:pinSource},terminalVoltageLimits:[{positiveId:'4',negativeId:'11',maximum:32,source:absolute}],
   amplifierInputs:{channels:[{positiveId:'3',negativeId:'2'},{positiveId:'5',negativeId:'6'},
    {positiveId:'10',negativeId:'9'},{positiveId:'12',negativeId:'13'}],positiveSupplyId:'4',negativeSupplyId:'11',
    commonModeMinOffset:0,commonModeMaxOffset:-2,absoluteMinOffset:-.3,absoluteMaximumV:32,differentialMaximumV:32,
    operatingSource:limits,absoluteSource:absolute},
   unknownFields:['land-pattern manufacturing validation','actual operating conditions','complete thermal model'],
   conditions:['Generated package projection. Verify the land pattern and circuit conditions separately.']}
 }
 const logicAndRegulator={
  'physical:a5068288ba61756baa38':{name:'SN74HC14N',variant:'digikey-kicad:Texas Instruments:SN74HC14N:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'60cbfb1683ee73de',
   source:'https://www.ti.com/lit/ds/symlink/sn74hc14.pdf',package:'PDIP-14',
   names:['1A','1Y','2A','2Y','3A','3Y','GND','4Y','4A','5Y','5A','6Y','6A','VCC']},
  'physical:2b7023b7079b30fc7378':{name:'SN74HC32N',variant:'digikey-kicad:Texas Instruments:SN74HC32N:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'4e5ae6f4c5f7d0e6',
   source:'https://www.ti.com/lit/ds/symlink/sn74hc32.pdf',package:'PDIP-14',
   names:['1A','1B','1Y','2A','2B','2Y','GND','3Y','3A','3B','4Y','4A','4B','VCC']},
  'physical:d5e7f4ce2226a50a4fa5':{name:'SN74HC00N',variant:'digikey-kicad:Texas Instruments:SN74HC00N:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'4e5ae6f4c5f7d0e6',
   source:'https://www.ti.com/lit/ds/symlink/sn74hc00.pdf',package:'PDIP-14',
   names:['1A','1B','1Y','2A','2B','2Y','GND','3Y','3A','3B','4Y','4A','4B','VCC']},
  'physical:1cecf9e6aa1a5f7998f5':{name:'SN74HC04N',variant:'digikey-kicad:Texas Instruments:SN74HC04N:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'60cbfb1683ee73de',
   source:'https://www.ti.com/lit/ds/symlink/sn74hc04.pdf',package:'PDIP-14',
   names:['1A','1Y','2A','2Y','3A','3Y','GND','4Y','4A','5Y','5A','6Y','6A','VCC']},
  'physical:02734db0489704292b37':{name:'SN74HC08N',variant:'digikey-kicad:Texas Instruments:SN74HC08N:digikey-footprints:DIP-14_W3mm',
   asset:'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4',signature:'4e5ae6f4c5f7d0e6',
   source:'https://www.ti.com/lit/ds/symlink/sn74hc08.pdf',package:'PDIP-14',
   names:['1A','1B','1Y','2A','2B','2Y','GND','3Y','3A','3B','4Y','4A','4B','VCC']},
  'physical:571bdb2d54b03a5749f6':{name:'L7805CV',variant:'digikey-kicad:STMicroelectronics:L7805CV:digikey-footprints:TO-220-3',
   asset:'99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8',signature:'a5bff386de748e3a',
   source:'https://www.st.com/resource/en/datasheet/l78.pdf',package:'TO-220',names:['IN','GND','OUT']}
 }
 function logicOrRegulatorEvidence(p){
  const b=logicAndRegulator[p?.id],signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||p.name!==b.name||p.variant!==b.variant||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+b.asset+'.svg'||
   !signature||p.pads.length!==b.names.length||signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==b.signature||
   b.names.some((name,i)=>p.pads.find(q=>String(q.number)===String(i+1))?.label!==name))return null
  const pins=Object.fromEntries(b.names.map((name,i)=>[String(i+1),name])),pinSource=b.source+(b.names.length===14?'#page=3':'#page=3')
  const limits=b.source+(b.names.length===14?'#page=4':'#page=13')
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  const result={identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,limits],status:'partial',conflicts:[],
   fields:{packagePinout:field(b.names.length+' of '+b.names.length+' '+b.package+' pins match the manufacturer pinout',pinSource,'manufacturer-pinout'),
    pinFunctions:field(pins,pinSource,'manufacturer-pinout')},
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:b.names.length,totalPins:b.names.length,signature:b.signature},
   unknownFields:['land-pattern manufacturing validation','actual operating conditions','complete thermal model'],
   conditions:['Generated package projection. Verify the land pattern and circuit conditions separately.']}
  if(b.names.length===14){
   result.fields.operatingVoltage=field('2–6 V',limits,'recommended-operating',p.name+' supply.',{minimum:2,maximum:6,unit:'V'})
   result.fields.inputRange=field('0 V to VCC',limits,'recommended-operating','Input voltage relative to GND.')
   result.fields.logicThresholds=field('At VCC = 2 / 4.5 / 6 V: VIH ≥ 1.5 / 3.15 / 4.2 V; VIL ≤ 0.5 / 1.35 / 1.8 V',limits,'recommended-operating','Use only the specified supply test points.')
   result.fields.supplyAbsolute=field('−0.5 to 7 V',b.source+'#page=4','absolute-maximum','Stress limits only.')
   result.fields.ambientRange=field('−40 to 85 °C',limits,'recommended-operating')
   result.fields.supportingCircuitry=field('Terminate unused inputs to VCC or GND',b.source+'#page=12','application-guidance')
   result.supplyRails=[{pinIds:['14'],groundIds:['7'],minimum:2,maximum:6,source:limits}]
   result.logicInputGuidance={pinIds:b.names.flatMap((name,i)=>/^\d+[AB]$/.test(name)?[String(i+1)]:[]),supplyId:'14',groundId:'7',source:limits,
    thresholds:[{supplyV:2,highMin:1.5,lowMax:.5},{supplyV:4.5,highMin:3.15,lowMax:1.35},
     {supplyV:6,highMin:4.2,lowMax:1.8}]}
   result.requiredConnections={pinIds:['14','7'],source:pinSource}
   result.terminalVoltageLimits=[{positiveId:'14',negativeId:'7',minimum:-0.5,maximum:7,source:b.source+'#page=4'}]
   if(b.name==='SN74HC14N'){
    // Schmitt thresholds depend on edge direction. Ordinary HC VIH/VIL
    // thresholds cannot establish the switching point for this device.
    delete result.fields.logicThresholds
    result.fields.schmittThresholds=field('Schmitt switching thresholds and hysteresis depend on VCC and edge direction',
     b.source+'#page=5','manufacturer-characteristics','Use the VT+ and VT− limits in section 5.5 for the specified supply.')
    result.logicInputGuidance={pinIds:['1','3','5','9','11','13'],supplyId:'14',groundId:'7',
     source:b.source+'#page=5',thresholdKind:'schmitt',
     // Worst-case rising VT+ maximum and falling VT− minimum. No interpolation.
     thresholds:[{supplyV:2,highMin:1.5,lowMax:.3},{supplyV:4.5,highMin:3.13,lowMax:.9},
      {supplyV:6,highMin:4.2,lowMax:1.2}]}
   }
  }else{
   result.fields.outputVoltage=field('4.75–5.25 V',limits,'characterized-range','5 mA to 1 A, 7–18 V input, junction 0–125 °C.')
   result.fields.inputVoltage=field('7–18 V',limits,'characterization-conditions','Output regulation characterization at 5 mA to 1 A; other conditions differ.')
   result.fields.inputAbsolute=field('35 V maximum',b.source+'#page=4','absolute-maximum','L7805 input stress limit only.')
   result.fields.thermalResistance=field('50 °C/W θJA; 5 °C/W θJC',b.source+'#page=4','thermal-metric','TO-220 reference values; actual cooling differs.')
   result.fields.supportingCircuitry=field('CI = 0.33 µF, CO = 0.1 µF in test circuits',limits,'application-guidance')
   result.requiredConnections={pinIds:['1','2','3'],source:pinSource}
   result.terminalVoltageLimits=[{positiveId:'1',negativeId:'2',maximum:35,source:b.source+'#page=4'}]
  }
  return result
 }
 // Exact manufacturer order codes and generated package projections. These
 // bindings never authorize other manufacturers' similarly named parts.
 function l293dEvidence(p){
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const names=['1,2EN','1A','1Y','GND','GND','2Y','2A','VCC2','3,4EN','3A','3Y','GND','GND','4Y','4A','VCC1']
  const asset='/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg'
  if(p?.id!=='physical:80a8d1584da038b0e9e9'||p.name!=='L293DNE'||
   p.variant!=='digikey-kicad:Texas Instruments:L293DNE:digikey-footprints:DIP-16_W7.62mm'||
   p.asset!==asset||p.assetStatus!=='generated-package'||!signature||
   signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='72eb6a2393472619'||
   names.some((n,i)=>p.pads.find(q=>q.id===String(i+1))?.label!==n))return null
  const doc='https://www.ti.com/lit/ds/symlink/l293d.pdf',pinSource=doc+'#page=3',limits=doc+'#page=4'
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  const grounds=['4','5','12','13']
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pinSource,sources:[pinSource,limits,doc+'#page=13'],
   status:'partial',conflicts:[],documentedKinds:Object.fromEntries(names.map((n,i)=>[String(i+1),
    grounds.includes(String(i+1))?'ground':/^VCC/.test(n)?'power':/Y$/.test(n)?'output':'input'])),
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:16,totalPins:16,signature:'72eb6a2393472619'},
   fields:{pinFunctions:field(Object.fromEntries(names.map((n,i)=>[String(i+1),n])),pinSource,'manufacturer-pinout'),
    operatingVoltage:field('VCC1 4.5–7 V; VCC2 VCC1–36 V',limits,'recommended-operating'),
    outputCurrent:field('600 mA continuous per channel; 1.2 A nonrepetitive for ≤ 100 µs',limits,'absolute-maximum','Stress limits; thermal and load conditions also apply.'),
    thermalResistance:field('36.4 °C/W θJA; 22.5 °C/W θJC(top)',doc+'#page=4','thermal-metric','Reference package metrics; actual cooling varies.'),
    junctionMaximum:field('150 °C',limits,'absolute-maximum','Stress limit.'),
    interfaces:field(['Four half-H drivers','Paired enable inputs'],pinSource,'manufacturer-interface'),
    supportingCircuitry:field('Bypass both supplies with at least 0.1 µF; connect all ground and heat-sink pins.',doc+'#page=13','application-guidance')},
   supplyRails:[{pinIds:['16'],groundIds:grounds,minimum:4.5,maximum:7,source:limits},
    {pinIds:['8'],groundIds:grounds,minimum:4.5,maximum:36,source:limits}],
   railOrderings:[{lowerIds:['16'],upperIds:['8'],source:limits}],
   requiredConnections:{pinIds:['16','8',...grounds],source:pinSource},
   terminalVoltageLimits:[{positiveId:'16',negativeId:'4',maximum:36,source:limits},
    {positiveId:'8',negativeId:'4',maximum:36,source:limits}],
   motorDriverGuidance:{outputPairs:[['3','6'],['11','14']],logicSupply:'16',motorSupply:'8',groundIds:grounds,
    continuousA:.6,nonrepetitivePeakA:1.2,nonrepetitiveDurationS:.0001,source:limits},
   supportingRequirements:[['16','4'],['8','4']].map(requiredPads=>({kind:'decoupling-capacitor',classification:'recommended',
    value:'100 nF',requiredPads,nonpolar:true,source:doc+'#page=13',specification:'At least 0.1 µF at each supply'})),
   unknownFields:['actual load and cooling conditions','assembly suitability','silicon lot revision'],
   conditions:['L293D includes output clamp diodes. Peak rating is nonrepetitive only.']}
 }
 const otherDevices={
  'physical:1b4755cdaa52afb7e323':{name:'NE555DR',variant:'digikey-kicad:Texas Instruments:NE555DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de',signature:'c4997c9848269daa',family:'timer',package:'SOIC-8'},
  'physical:27d764b6a757a2c36ca2':{name:'NE555P',variant:'digikey-kicad:Texas Instruments:NE555P:digikey-footprints:DIP-8_W7.62mm',
   asset:'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1',signature:'5dcc7f9adf2d0aae',family:'timer',package:'PDIP-8'},
  'physical:682b9066ec68d40682ee':{name:'BSS138LT1G',variant:'digikey-kicad:ON Semiconductor:BSS138LT1G:digikey-footprints:SOT-23-3',
   asset:'a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b',signature:'ddec1e45f69c45ef',family:'mosfet',package:'SOT-23'},
  'physical:bd0aa1b8cce05bb495cc':{name:'LM358P',variant:'digikey-kicad:Texas Instruments:LM358P:digikey-footprints:DIP-8_W7.62mm',
   asset:'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1',signature:'3f9741ac8970e186',runtimeSignature:'cc769ee3b42c3837',family:'opamp',package:'PDIP-8'},
  'physical:eac06cbdea6286bafb5a':{name:'LM358DR',variant:'digikey-kicad:Texas Instruments:LM358DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de',signature:'85bb6ad6739d224a',runtimeSignature:'ce9db2edec39ad43',family:'opamp',package:'SOIC-8'}
 }
 function otherEvidence(p){
  const b=otherDevices[p?.id],signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||p.name!==b.name||p.variant!==b.variant||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+b.asset+'.svg'||
   !signature||![b.signature,b.runtimeSignature].includes(signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const timer=b.family==='timer',opamp=b.family==='opamp'
  const names=timer?['GND','TRIG','OUT','RESET','CONT','THRES','DISCH','VCC']:
   opamp?['Pin 1','Pin 2','Pin 3','GND','Pin 5','Pin 6','Pin 7','VCC']:['G','S','D']
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]))
  const runtimeLabels=b.runtimeSignature&&signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))===b.runtimeSignature
  if(byNumber.size!==names.length||(!runtimeLabels&&names.some((name,i)=>byNumber.get(String(i+1))?.label!==name)))return null
  const doc=timer?'https://www.ti.com/lit/ds/symlink/ne555.pdf':opamp?'https://www.ti.com/lit/ds/symlink/lm358.pdf':'https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf'
  const pinSource=doc+(timer||opamp?'#page=3':'#page=1'),limits=doc+(timer?'#page=4':opamp?'#page=5':'#page=1')
  const functions=timer?['Ground','Trigger input','Timer output','Active-low reset input','Control voltage input/output',
   'Threshold input','Open-collector discharge output','Positive supply']:
   opamp?['Amplifier 1 output','Amplifier 1 inverting input','Amplifier 1 non-inverting input','Negative supply',
    'Amplifier 2 non-inverting input','Amplifier 2 inverting input','Amplifier 2 output','Positive supply']:['Gate','Source','Drain']
  const pinFunctions=Object.fromEntries(names.map((_,i)=>[byNumber.get(String(i+1)).id,functions[i]]))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  const fields={packagePinout:field(names.length+' of '+names.length+' '+b.package+' pin numbers and names match the manufacturer pinout',pinSource,'manufacturer-pinout'),
   pinFunctions:field(pinFunctions,pinSource,'manufacturer-pinout')}
  const result={identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,limits],status:'partial',fields,conflicts:[],
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:names.length,totalPins:names.length,signature:b.signature},
   unknownFields:['land-pattern manufacturing validation','actual operating conditions','complete thermal model'],
   conditions:['Generated package projection. Verify the land pattern and circuit conditions separately.']}
  if(timer){
   fields.operatingVoltage=field('4.5–16 V',limits,'recommended-operating','NE555 supply only.',{minimum:4.5,maximum:16,unit:'V'})
   fields.supplyAbsolute=field('18 V maximum',limits,'absolute-maximum','Stress limit only.')
   fields.outputCurrent=field('±200 mA maximum',limits,'recommended-operating','Output capability depends on dissipation and output voltage.')
   fields.ambientRange=field('0–70 °C',limits,'recommended-operating')
   fields.thermalResistance=field((b.package==='SOIC-8'?125.4:98.5)+' °C/W θJA',doc+'#page=5','thermal-metric','TI test board metric; actual layout changes thermal performance.')
   result.supplyRails=[{pinIds:['8'],groundIds:['1'],minimum:4.5,maximum:16,source:limits}]
   result.requiredConnections={pinIds:['8','1'],source:pinSource}
   result.terminalVoltageLimits=[{positiveId:'8',negativeId:'1',maximum:18,source:limits}]
  }else if(opamp){
   const labels=['OUT1','IN1−','IN1+','V−','IN2+','IN2−','OUT2','V+']
   result.documentedLabels=Object.fromEntries(labels.map((label,i)=>[String(i+1),label]))
   result.documentedKinds=Object.fromEntries(['output','input','input','power','input','input','output','power'].map((kind,i)=>[String(i+1),kind]))
   result.packagePinout.signature=signature(p.pads.map(q=>[q.id,result.documentedLabels[q.id],q.x,q.y]))
   fields.operatingVoltage=field('3–30 V',limits,'recommended-operating','Voltage between V+ and V− for LM358, not LM358B.',{minimum:3,maximum:30,unit:'V'})
   fields.supplyAbsolute=field('32 V maximum',doc+'#page=4','absolute-maximum','Supply difference stress limit only.')
   fields.commonMode=field('V− to V+ − 2 V',limits,'recommended-operating','Input common-mode range.')
   fields.ambientRange=field('0–70 °C',limits,'recommended-operating')
   fields.supportingCircuitry=field('0.1 µF supply bypass',doc+'#page=24','application-guidance','Place near the supply pins.')
   result.supplyRails=[{pinIds:['8'],groundIds:['4'],minimum:3,maximum:30,source:limits}]
   result.requiredConnections={pinIds:['8','4'],source:pinSource}
   result.terminalVoltageLimits=[{positiveId:'8',negativeId:'4',maximum:32,source:doc+'#page=4'}]
   // TI SLOS068AB sections 5.1 and 5.3 apply to the original LM358P.
   // Common-mode limits are relative to the actual supply rails.
   result.amplifierInputs={channels:[{positiveId:'3',negativeId:'2'},{positiveId:'5',negativeId:'6'}],
    positiveSupplyId:'8',negativeSupplyId:'4',commonModeMinOffset:0,commonModeMaxOffset:-2,
    absoluteMinOffset:-0.3,absoluteMaximumV:32,differentialMaximumV:32,
    operatingSource:limits,absoluteSource:doc+'#page=4'}
  }else{
   const rating=(value,maximum,unit,condition)=>field(value,limits,'absolute-maximum',condition,{minimum:null,maximum,unit})
   fields.drainVoltageMax=rating('50 V',50,'V','Drain to source.')
   fields.drainCurrentMaxA=rating('0.2 A',0.2,'A','Continuous at 25 °C ambient; derate for temperature and layout.')
   fields.powerWatts=rating('0.225 W',0.225,'W','At 25 °C ambient under datasheet conditions.')
   fields.junctionMaximumC=rating('150 °C',150,'°C','Maximum junction temperature.')
   fields.thermalResistanceCPerW=field('556 °C/W',limits,'thermal-metric','Datasheet junction-to-ambient metric.',{minimum:null,maximum:556,unit:'°C/W'})
   fields.onResistanceOhms=field('3.5 Ω maximum',doc+'#page=2','maximum-characteristic','VGS=5 V, ID=200 mA, TA=25 °C.',{minimum:null,maximum:3.5,unit:'Ω'})
   result.terminalVoltageLimits=[{positiveId:'3',negativeId:'2',maximum:50,source:limits},{positiveId:'1',negativeId:'2',minimum:-20,maximum:20,source:limits}]
   fields.gateVoltage=field('±20 V',limits,'absolute-maximum','Continuous gate-to-source stress limit.')
  }
  return result
 }
 const bindings={
  'physical:8506ddf8c265148b3267':{variant:'sparkfun-kicad:ATmega328P-AU:SparkFun-Semiconductor-Standard:TQFP-32_7x7mm_P0.8mm',
   asset:'/assets/parts/a3446bff39e98d89aeddadf7cfcf1c2983d605e42a391693e2fbd9f953266934.svg',signature:'10e5ae52acd94cda'},
  'physical:00dfd09769e40a47ad8e':{variant:'digikey-kicad:Microchip Technology:ATMEGA328P-AU:digikey-footprints:TQFP-32_7x7mm',
   asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'3bb3c64d02d8ce5f'},
  'physical:9f41d7fb6bcd6710b7c3':{name:'ATMEGA328P-AUR',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-AUR:digikey-footprints:TQFP-32_7x7mm',
   asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'3bb3c64d02d8ce5f'},
  'physical:d4830455fe537033ec91':{name:'ATMEGA328P-PU',package:'DIP',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-PU:digikey-footprints:DIP-28_W7.62mm',
   asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',signature:'e65af7cc3eb41066'},
  'physical:c9d286f532d20b820760':{name:'ATMEGA328-PU',package:'DIP',variant:'digikey-kicad:Microchip Technology:ATMEGA328-PU:digikey-footprints:DIP-28_W7.62mm',
   asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',signature:'e65af7cc3eb41066'}
  ,'physical:4f17387e6427cf2fe4f5':{name:'ATMEGA328PB-AU',package:'TQFP',variant:'digikey-kicad:Microchip Technology:ATMEGA328PB-AU:digikey-footprints:TQFP-32_7x7mm',
   asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'30ebdb711362fac9',source:'https://ww1.microchip.com/downloads/en/DeviceDoc/40001906A.pdf',
   names:['PD3','PD4','PE0','VCC','GND','PE1','PB6','PB7','PD5','PD6','PD7','PB0','PB1','PB2','PB3','PB4','PB5','AVCC','PE2','AREF','GND','PE3','PC0','PC1','PC2','PC3','PC4','PC5','PC6','PD0','PD1','PD2']}
 }
 // TQFP top-view pin numbers, from Microchip DS40002061B, pinout figure.
 const tqfp=['PD3','PD4','GND','VCC','GND','VCC','PB6','PB7','PD5','PD6','PD7','PB0','PB1','PB2','PB3','PB4',
  'PB5','AVCC','ADC6','AREF','GND','ADC7','PC0','PC1','PC2','PC3','PC4','PC5','PC6','PD0','PD1','PD2']
 const dip=['PC6','PD0','PD1','PD2','PD3','PD4','VCC','GND','PB6','PB7','PD5','PD6','PD7','PB0','PB1','PB2',
  'PB3','PB4','PB5','AVCC','AREF','GND','PC0','PC1','PC2','PC3','PC4','PC5']
 const alternate={1:'INT1 / OC2B',2:'XCK / T0',7:'XTAL1 / TOSC1',8:'XTAL2 / TOSC2',9:'OC0B / T1',
  10:'OC0A / AIN0',11:'AIN1',12:'ICP1 / CLKO',13:'OC1A',14:'SS / OC1B',15:'MOSI / OC2A',16:'MISO',17:'SCK',
  23:'ADC0',24:'ADC1',25:'ADC2',26:'ADC3',27:'ADC4 / SDA',28:'ADC5 / SCL',29:'RESET',30:'RXD',31:'TXD',32:'INT0'}
 // Original non-B comparator variants. Bind the source artwork and raw terminal
 // signature before replacing incomplete imported labels with documented names.
 const comparators={
  'physical:f20d430acade15ebb919':{
   name:'LM339N',variant:'digikey-kicad:ON Semiconductor:LM339N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'ef83843ceccedd8e',runtimeSignature:'bff873781e77e02e',source:'https://www.onsemi.com/download/data-sheet/pdf/lm339a-d.pdf',
   names:['OUT2','OUT1','VCC','IN1−','IN1+','IN2−','IN2+','IN3−','IN3+','IN4−','IN4+','GND','OUT4','OUT3'],
   supply:'3',ground:'12',channels:[['5','4'],['7','6'],['9','8'],['11','10']],onsemi:true,
   revision:'Fairchild LM339/LM339A, Rev 1.0.5, 2012; LM339N, 14-DIP',geometry:'dip'
  },
  'physical:63798185ceab36c3ea23':{
   name:'LM2903DR',variant:'digikey-kicad:Texas Instruments:LM2903DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',
   signature:'85bb6ad6739d224a',runtimeSignature:'747d44c1bff6a6d5',source:'https://www.ti.com/lit/ds/symlink/lm2903.pdf',
   names:['1OUT','1IN−','1IN+','GND','2IN+','2IN−','2OUT','VCC'],
   supply:'8',ground:'4',channels:[['3','2'],['5','6']],thermal:[148.5,90.2],thermalPage:5,
   revision:'SLCS005AH, April 2025; LM2903DR, D SOIC-8',geometry:'soic',ambient:'−40 to 125 °C'
  },
  'physical:83f444f5cd3c6dd55de1':{
   name:'LM339ADR',variant:'digikey-kicad:Texas Instruments:LM339ADR:digikey-footprints:SOIC-14_W3.9mm',
   asset:'/assets/parts/25f440447634a6f2bc6a595a49ce136f5ca546e058daec823ba68b62d01df1bd.svg',
   signature:'367f29331fc03ccd',runtimeSignature:'aea5668d348ad759',source:'https://www.ti.com/lit/ds/symlink/lm339a.pdf',
   names:['OUT2','OUT1','VCC','IN1−','IN1+','IN2−','IN2+','IN3−','IN3+','IN4−','IN4+','GND','OUT4','OUT3'],
   supply:'3',ground:'12',channels:[['5','4'],['7','6'],['9','8'],['11','10']],thermal:[111.2,66.9],thermalPage:6,
   revision:'SLCS006Z, May 2025; LM339ADR, D SOIC-14',geometry:'soic14'
  },
  'physical:cf7ebbf98155029788dc':{
   name:'LM339N',variant:'digikey-kicad:Texas Instruments:LM339N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'ef83843ceccedd8e',runtimeSignature:'bff873781e77e02e',source:'https://www.ti.com/lit/ds/symlink/lm339a.pdf',
   names:['OUT2','OUT1','VCC','IN1−','IN1+','IN2−','IN2+','IN3−','IN3+','IN4−','IN4+','GND','OUT4','OUT3'],
   supply:'3',ground:'12',channels:[['5','4'],['7','6'],['9','8'],['11','10']],thermal:[114.9,93.8],thermalPage:6,
   revision:'SLCS006Z, May 2025; LM339N, N PDIP-14',geometry:'dip'
  },
  'physical:514ff8c457020aaed4bf':{
   name:'LM393DR',variant:'digikey-kicad:Texas Instruments:LM393DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',
   signature:'4f074dfc69dc2086',runtimeSignature:'747d44c1bff6a6d5',source:'https://www.ti.com/lit/ds/symlink/lm393.pdf',
   names:['1OUT','1IN−','1IN+','GND','2IN+','2IN−','2OUT','VCC'],
   supply:'8',ground:'4',channels:[['3','2'],['5','6']],thermal:[148.5,90.2],thermalPage:5,
   revision:'SLCS005AH, April 2025; LM393DR, D SOIC-8',geometry:'soic'
  },
  'physical:b7e6826ab292ea9b7f99':{
   name:'LM339AN',variant:'digikey-kicad:Texas Instruments:LM339AN:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'ef83843ceccedd8e',runtimeSignature:'bff873781e77e02e',source:'https://www.ti.com/lit/ds/symlink/lm339a.pdf',
   names:['OUT2','OUT1','VCC','IN1−','IN1+','IN2−','IN2+','IN3−','IN3+','IN4−','IN4+','GND','OUT4','OUT3'],
   supply:'3',ground:'12',channels:[['5','4'],['7','6'],['9','8'],['11','10']],thermal:[114.9,93.8],thermalPage:6,
   revision:'SLCS006Z, May 2025; LM339AN, N PDIP-14',geometry:'dip'
  }
 }
 function comparatorEvidence(p){
  const b=comparators[p?.id],signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||p.name!==b.name||p.variant!==b.variant||p.asset!==b.asset||p.assetStatus!=='generated-package'||
   !signature||p.pads.length!==b.names.length||signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==b.signature)return null
  const labels=Object.fromEntries(b.names.map((n,i)=>[String(i+1),n]))
  const kinds=Object.fromEntries(b.names.map((n,i)=>[String(i+1),n==='GND'?'ground':n==='VCC'?'power':n.includes('OUT')?'output':'input']))
  const dual=b.names.length===8
  const pinSource=b.source+(b.onsemi?'#page=1':dual?'#page=3':'#page=4')
  const limits=b.source+(b.onsemi?'#page=3':dual?'#page=4':'#page=6')
  const absolute=b.source+(b.onsemi?'#page=2':dual?'#page=4':'#page=5')
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pinSource,sources:[pinSource,limits,absolute],
   status:'partial',conflicts:[],documentedLabels:labels,documentedKinds:kinds,
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:b.names.length,totalPins:b.names.length,
    signature:signature(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(labels,pinSource,'manufacturer-pinout'),
   operatingVoltage:field(b.onsemi?'2–36 V':'2–30 V',limits,'recommended-operating','Original non-B variant; absolute limits also apply.',{minimum:2,maximum:b.onsemi?36:30,unit:'V'}),
    supplyAbsolute:field('36 V maximum',absolute,'absolute-maximum','Stress limit only.'),
    ambientRange:field(b.ambient||'0–70 °C',limits,'recommended-operating'),
    outputType:field('Open collector',b.source+(b.onsemi?'#page=1':dual?'#page=17':'#page=19'),'manufacturer-function',
     'A high output requires a suitable pull-up or equivalent load. Size it for the receiving voltage, sink current and rise time.'),
    commonMode:field('0 V to VCC − 2 V over temperature',limits,'recommended-operating',
     b.onsemi?'Characterized at VCC = 30 V. Other supplies need separate review.':'Relative to ground; 25 °C characterization differs.')},
   supplyRails:[{pinIds:[b.supply],groundIds:[b.ground],minimum:2,maximum:b.onsemi?36:30,source:limits}],
   requiredConnections:{pinIds:[b.supply,b.ground],source:pinSource},
   terminalVoltageLimits:[{positiveId:b.supply,negativeId:b.ground,minimum:-.3,maximum:36,source:absolute}],
   amplifierInputs:{channels:b.channels.map(([positiveId,negativeId])=>({positiveId,negativeId})),
    positiveSupplyId:b.supply,negativeSupplyId:b.ground,commonModeMinOffset:0,commonModeMaxOffset:-2,
    oneInputInRange:!b.onsemi,eachInputInRange:!!b.onsemi,...(b.onsemi?{commonModeSupplyV:30}:{}),
    absoluteMinOffset:-.3,absoluteMaximumV:36,differentialMaximumV:36,operatingSource:limits,absoluteSource:absolute},
   unknownFields:['actual circuit operating conditions','output pull-up sizing','assembled board cooling and manufacturing suitability'],
   conditions:['Open-collector outputs require a suitable pull-up to produce a high level.']}
 }
 // Exact TI sequential logic variants share supply and threshold handling,
 // while retaining their distinct pin functions and clock/control roles.
 const sequentialLogic={
  'physical:a3b2579fbc283c7b1e7b':{name:'SN74HC595N',signature:'7609e1b8cc18048a',count:16,
   pins:['QB','QC','QD','QE','QF','QG','QH','GND',"QH'",'~SRCLR','SRCLK','RCLK','~OE','SER','QA','VCC'],
   inputs:['10','11','12','13','14'],ground:'8',supply:'16',thermal:[67],thermalPage:5,limitPage:4,
   revision:'SCLS041J, October 2021',functionText:'8-bit serial-in parallel-out shift register with separate storage clock and three-state outputs',
   current:'±35 mA output and ±70 mA VCC/GND are absolute stress limits',bypassPage:15},
  'physical:d66c094079c88a168185':{name:'SN74HC74N',signature:'eee5ac46ca269bee',count:14,
   pins:['1~CLR','1D','1CLK','1~PRE','1Q','1~Q','GND','2~Q','2Q','2~PRE','2CLK','2D','2~CLR','VCC'],
   inputs:['1','2','3','4','10','11','12','13'],ground:'7',supply:'14',thermal:[61.9,49.7],thermalPage:5,limitPage:4,
   revision:'SCLS094F, June 2021',functionText:'Two positive-edge D flip-flops with asynchronous active-low preset and clear',
   current:'±25 mA output and ±50 mA VCC/GND are absolute stress limits',bypassPage:15},
  'physical:4c453e7ae84b54eec554':{name:'SN74HC164N',signature:'213cd88e1acd7ee2',count:14,
   pins:['A','B','QA','QB','QC','QD','GND','CLK','~CLR','QE','QF','QG','QH','VCC'],
   inputs:['1','2','8','9'],ground:'7',supply:'14',thermal:[80],thermalPage:7,limitPage:6,pinPage:4,
   revision:'SCLS115G, September 2015',functionText:'8-bit serial shift register with AND-gated inputs and asynchronous clear',
   current:'±25 mA output and ±50 mA VCC/GND are absolute stress limits',bypassPage:17},
  'physical:aa3a964b5b1df94e8cab':{name:'SN74HC165N',signature:'ee868e4d9d8dfb73',count:16,
   pins:['SH/~LD','CLK','E','F','G','H','~Q~H','GND','QH','SER','A','B','C','D','CLK_INH','VCC'],
   inputs:['1','2','3','4','5','6','10','11','12','13','14','15'],ground:'8',supply:'16',thermal:[67],thermalPage:4,limitPage:4,
   revision:'SCLS116H, December 2015',functionText:'8-bit parallel-load serial shift register with clock inhibit and complementary serial outputs',
   current:'±25 mA output and ±50 mA VCC/GND are absolute stress limits',bypassPage:15}
 }
 function sequentialBinding(p){
  const b=sequentialLogic[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!sig||p.name!==b.name||p.variant!=='digikey-kicad:Texas Instruments:'+b.name+':digikey-footprints:DIP-'+b.count+'_W'+(b.count===16?'7.62mm':'3mm')||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+(b.count===16?'cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a':'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4')+'.svg'||
   sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==b.signature||
   b.pins.some((n,i)=>p.pads.find(q=>q.id===String(i+1))?.label!==n))return null
  return b
 }
 function sequentialEvidence(p){
  const b=sequentialBinding(p)
  if(!b)return null
  const doc='https://www.ti.com/lit/ds/symlink/'+b.name.slice(0,-1).toLowerCase()+'.pdf'
  const pins=doc+'#page='+(b.pinPage||3),limits=doc+'#page='+b.limitPage
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits],status:'partial',conflicts:[],
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:b.count,totalPins:b.count,signature:b.signature},
   fields:{pinFunctions:field(Object.fromEntries(b.pins.map((n,i)=>[String(i+1),n])),pins,'manufacturer-pinout'),
    operatingVoltage:field('2–6 V',limits,'recommended-operating','SN74 supply range.',{minimum:2,maximum:6,unit:'V'}),
    supplyAbsolute:field('−0.5 to 7 V',limits,'absolute-maximum','Stress limit only.'),
    logicThresholds:field('VIH ≥ 1.5 / 3.15 / 4.2 V; VIL ≤ 0.5 / 1.35 / 1.8 V',limits,'recommended-operating','At VCC = 2 / 4.5 / 6 V respectively.'),
    ambientRange:field(b.name==='SN74HC164N'||b.name==='SN74HC165N'?'−40 to 125 °C':'−40 to 85 °C',limits,'recommended-operating')},
   supplyRails:[{pinIds:[b.supply],groundIds:[b.ground],minimum:2,maximum:6,source:limits}],
   requiredConnections:{pinIds:[b.supply,b.ground],source:pins},
   terminalVoltageLimits:[{positiveId:b.supply,negativeId:b.ground,minimum:-.5,maximum:7,source:limits}],
   logicInputGuidance:{pinIds:b.inputs,supplyId:b.supply,groundId:b.ground,source:limits,
    thresholds:[{supplyV:2,highMin:1.5,lowMax:.5},{supplyV:4.5,highMin:3.15,lowMax:1.35},{supplyV:6,highMin:4.2,lowMax:1.8}]},
   unknownFields:['actual timing and load conditions','assembled board cooling and manufacturing suitability'],
   conditions:['Unused inputs must be held at a defined level. Verify setup, hold and clock timing for the application.']}
 }
 // The source symbol calls pin 7 VCC. TI's CD4011BE PDIP pinout identifies
 // it as VSS. Bind the correction to the original geometry and identity.
 function cmosNandEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const schmitt=p?.id==='physical:7f611698f36b5e5a2f1e',name=schmitt?'CD4093BE':'CD4011BE'
  if(!['physical:694ca40e4e81542fa25e','physical:7f611698f36b5e5a2f1e'].includes(p?.id)||p.name!==name||
   p.variant!=='digikey-kicad:Texas Instruments:'+name+':digikey-footprints:DIP-14_W3mm'||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg'||
   !sig||!['196125f15df8b34d','171441b190c32e0d'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const source='https://www.ti.com/lit/ds/symlink/'+(schmitt?'cd4093b':'cd4011b')+'.pdf'
  const pins=source+'#page='+(schmitt?1:3),limits=source
  const labels=['A','B','J','K','C','D','VSS','E','F','L','M','G','H','VDD']
  const documentedLabels=Object.fromEntries(labels.map((label,i)=>[String(i+1),label]))
  const documentedKinds=Object.fromEntries(labels.map((label,i)=>[String(i+1),
   i===6?'ground':i===13?'power':['J','K','L','M'].includes(label)?'output':'input']))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits],
   status:'partial',conflicts:[],documentedLabels,documentedKinds,
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,
    signature:sig(p.pads.map(q=>[q.id,documentedLabels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(documentedLabels,pins,'manufacturer-pinout','Four independent two-input NAND gates.'),
    operatingVoltage:field('3–18 V',limits,'recommended-operating','VDD relative to VSS.',{minimum:3,maximum:18,unit:'V'}),
    supplyAbsolute:field('−0.5 to 20 V',limits,'absolute-maximum','Stress limit only.'),
    inputAbsolute:field('−0.5 V to VDD + 0.5 V',limits,'absolute-maximum','Input relative to VSS.'),
    ...(schmitt?{schmittThresholds:field('Supply- and temperature-dependent switching thresholds',source+'#page=3',
     'manufacturer-characteristics','Typical hysteresis is not a guaranteed logic threshold.'),
     outputTransistorDissipation:field('100 mW per output transistor',source+'#page=1','absolute-maximum',
      'Full package-temperature range; this is not total package dissipation.')} : {}),
    ambientRange:field('−55 to 125 °C',schmitt?pins:source+'#page=5','recommended-operating',name+' orderable temperature range.')},
   supplyRails:[{pinIds:['14'],groundIds:['7'],minimum:3,maximum:18,source:limits}],
   requiredConnections:{pinIds:['14','7'],source:pins},
   terminalVoltageLimits:[{positiveId:'14',negativeId:'7',minimum:-.5,maximum:20,source:limits}],
   relativeInputLimits:{pinIds:['1','2','5','6','8','9','12','13'],supplyId:'14',groundIds:['7'],
    minimumOffset:-.5,maximumOffset:.5,source:limits},
   unknownFields:['actual circuit operating conditions','land-pattern manufacturing suitability','application thermal conditions'],
   ...(schmitt?{logicInputGuidance:{pinIds:['1','2','5','6','8','9','12','13'],supplyId:'14',groundId:'7',
    thresholdKind:'schmitt',source:source+'#page=3',thresholds:[]}}:{}),
   conditions:[schmitt?'Schmitt thresholds depend on supply and temperature. Verify switching thresholds for the actual conditions.':
    'Define unused inputs and verify logic thresholds at the actual supply voltage.']}
 }
 // Legacy FET-input amplifiers. The H and M grades have different limits.
 const fetAmplifiers={
  'physical:2a1b3331b794b8c60f79':['TL072IP','3ee8093fc1428caf','dbc0161d2c1e481b'],
  'physical:01f39e5f520c33e10518':['TL072CP','3ee8093fc1428caf','dbc0161d2c1e481b'],
  'physical:61eb3c901f2398bb04e1':['TL082IP','3ee8093fc1428caf','dbc0161d2c1e481b'],
  'physical:1304cf6990b906a10d71':['TL074CN','5a5b6a496a86d2d7','6ab882de7b4faaac'],
  'physical:23debbd95dd905287946':['TL084CN','5a5b6a496a86d2d7','6ab882de7b4faaac']
 }
 function fetAmplifierEvidence(p){
  const b=fetAmplifiers[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!sig)return null
  const quad=b[0][4]==='4',count=quad?14:8,packageName=quad?'DIP-14_W3mm':'DIP-8_W7.62mm'
  const asset=quad?'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4':'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1'
  if(p.name!==b[0]||p.variant!=='digikey-kicad:Texas Instruments:'+b[0]+':digikey-footprints:'+packageName||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+asset+'.svg'||p.pads.length!==count||
   ![b[1],b[2]].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const labels=quad?['1OUT','1IN−','1IN+','VCC+','2IN+','2IN−','2OUT','3OUT','3IN−','3IN+','VCC−','4IN+','4IN−','4OUT']:
   ['1OUT','1IN−','1IN+','VCC−','2IN+','2IN−','2OUT','VCC+']
  const documentedLabels=Object.fromEntries(labels.map((v,i)=>[String(i+1),v]))
  const documentedKinds=Object.fromEntries(labels.map((v,i)=>[String(i+1),v.startsWith('VCC')?'power':v.includes('OUT')?'output':'input']))
  const source='https://www.ti.com/lit/ds/symlink/'+b[0].slice(0,5).toLowerCase()+'.pdf'
  const pins=source+'#page='+(quad?(b[0].startsWith('TL07')?8:7):5)
  const specPage=b[0].startsWith('TL07')?10:9,limits=source+'#page='+specPage,operating=source+'#page='+(specPage+1)
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,operating],status:'partial',conflicts:[],
   documentedLabels,documentedKinds,packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:count,totalPins:count,signature:b[2]},
   fields:{pinFunctions:field(documentedLabels,pins,'manufacturer-pinout'),
    operatingVoltage:field('4.5–40 V',operating,'recommended-operating','Total supply difference for this PDIP grade.',{minimum:4.5,maximum:40,unit:'V'}),
    supplyAbsolute:field('42 V maximum',limits,'absolute-maximum','Stress limit only.'),
    inputAbsolute:field('VCC− − 0.5 V to VCC+ + 0.5 V',limits,'absolute-maximum','Limit input clamp current to 10 mA or less for excursions.'),
    commonMode:field('±11 V at ±15 V supply',source+'#page='+(b[0].startsWith('TL07')?15:14),'characterized','Legacy device, 25 °C test point; other supply conditions require review.'),
    ambientRange:field(b[0].includes('I')?'−40 to 85 °C':'0–70 °C',operating,'recommended-operating')},
   supplyRails:[{pinIds:[quad?'4':'8'],groundIds:[quad?'11':'4'],minimum:4.5,maximum:40,source:operating}],
   requiredConnections:{pinIds:quad?['4','11']:['8','4'],source:pins},
   terminalVoltageLimits:[{positiveId:quad?'4':'8',negativeId:quad?'11':'4',maximum:42,source:limits}],
   amplifierInputs:{channels:[{positiveId:'3',negativeId:'2'},{positiveId:'5',negativeId:'6'},
    ...(quad?[{positiveId:'10',negativeId:'9'},{positiveId:'12',negativeId:'13'}]:[])],
    positiveSupplyId:quad?'4':'8',negativeSupplyId:quad?'11':'4',commonModeMinOffset:4,commonModeMaxOffset:-4,
    commonModeSupplyV:30,absoluteMinOffset:-.5,absoluteMaximumV:42.5,differentialMaximumV:42.2,
    absoluteMaxFromSupplyOffset:.5,differentialFromSupplyOffset:.2,operatingSource:operating,absoluteSource:limits},
   unknownFields:['land-pattern manufacturing validation','actual cooling and load','common-mode performance away from the characterized supply point'],
   conditions:['Legacy C/I grade. Verify input common-mode range and output swing at the actual supply and load.']}
 }
 // ST order codes are independently bound to their own datasheets. Shared
 // package artwork does not imply shared electrical limits.
 const stAnalog={
  'physical:15a8f8e9bce7edc50cea':{name:'LM324DT',signature:'aa85ac8e5348a8bc',runtimeSignature:'a745dddf917c0bf3',family:'lm324',count:14},
  'physical:d95e653910d29e5c3de7':{name:'LM358DT',signature:'ff92c5779a925e6f',runtimeSignature:'89837f87fd995edf',family:'lm358',count:8},
  'physical:d1d4bbaea73e35fcb367':{name:'LM393DT',signature:'85bb6ad6739d224a',runtimeSignature:'747d44c1bff6a6d5',family:'lm393',count:8},
  'physical:c1e8f96384b1cc5425ae':{name:'LM339DT',signature:'d32e2bf4ee367cb4',runtimeSignature:'aea5668d348ad759',family:'lm339',count:14}
 }
 function stAnalogEvidence(p){
  const b=stAnalog[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!sig)return null
  const quad=b.count===14,comparator=b.family==='lm393'||b.family==='lm339'
  const asset='/assets/parts/'+(quad?'25f440447634a6f2bc6a595a49ce136f5ca546e058daec823ba68b62d01df1bd':'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de')+'.svg'
  const variant='digikey-kicad:STMicroelectronics:'+b.name+':digikey-footprints:SOIC-'+b.count+'_W3.9mm'
  if(p.name!==b.name||p.variant!==variant||p.asset!==asset||p.assetStatus!=='generated-package'||
   p.pads.length!==b.count||![b.signature,b.runtimeSignature].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const labels=b.family==='lm324'?['1OUT','1IN−','1IN+','VCC+','2IN+','2IN−','2OUT','3OUT','3IN−','3IN+','VCC−','4IN+','4IN−','4OUT']:
   b.family==='lm339'?['OUT2','OUT1','VCC','IN1−','IN1+','IN2−','IN2+','IN3−','IN3+','IN4−','IN4+','GND','OUT4','OUT3']:
   ['1OUT','1IN−','1IN+','VCC−','2IN+','2IN−','2OUT','VCC+'].map(v=>comparator&&v==='VCC−'?'GND':comparator&&v==='VCC+'?'VCC':v)
  const documentedLabels=Object.fromEntries(labels.map((n,i)=>[String(i+1),n]))
  const documentedKinds=Object.fromEntries(labels.map((n,i)=>[String(i+1),n==='GND'?'ground':n.startsWith('VCC')?'power':n.includes('OUT')?'output':'input']))
  const source='https://www.st.com/resource/en/datasheet/'+b.family+'.pdf',pin=source+'#page='+(quad&&!comparator?2:3)
  const operating=source+'#page='+(b.family==='lm339'||b.family==='lm393'||!quad?5:5)
  const absolute=source+'#page='+(b.family==='lm358'?5:4)
  const supply=b.family==='lm324'?'4':b.family==='lm339'?'3':'8',ground=b.family==='lm339'?'12':quad?'11':'4'
  const channels=b.family==='lm339'?[['5','4'],['7','6'],['9','8'],['11','10']]:
   [['3','2'],['5','6'],...(quad?[['10','9'],['12','13']]:[])]
  const minimum=comparator?2:3,maximum=b.family==='lm393'?36:b.family==='lm339'?32:30
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pin,sources:[pin,operating,absolute],status:'partial',
   conflicts:b.family==='lm339'?['ST LM339 Rev 4 lists 36 V in the feature summary and 32 V in Table 2; use the narrower operating range pending clarification. '+operating]:[],
   documentedLabels,documentedKinds,packagePinout:{scope:'manufacturer-package-pinout',source:pin,matchedPins:b.count,totalPins:b.count,
    signature:sig(p.pads.map(q=>[q.id,documentedLabels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(documentedLabels,pin,'manufacturer-pinout'),
    operatingVoltage:field(minimum+'–'+maximum+' V',operating,'recommended-operating',
     b.family==='lm339'?'Table 2 specifies 2–32 V; feature summary lists up to 36 V. Use the narrower table range pending clarification.':'Supply difference for this order code.',{minimum,maximum,unit:'V'}),
    supplyAbsolute:field((comparator?36:32)+' V maximum',absolute,'absolute-maximum','Stress limit only.'),
    commonMode:field(comparator?'See manufacturer common-mode conditions':'VCC− to VCC+ − 2 V over temperature',operating,'recommended-operating'),
    ambientRange:field('0–70 °C',operating,'recommended-operating'),
    ...(comparator?{outputType:field('Open collector',pin,'manufacturer-function','A suitable pull-up is needed for a high output.')}:{})},
   supplyRails:[{pinIds:[supply],groundIds:[ground],minimum,maximum,source:operating}],
   requiredConnections:{pinIds:[supply,ground],source:pin},terminalVoltageLimits:[{positiveId:supply,negativeId:ground,maximum:comparator?36:32,source:absolute}],
   amplifierInputs:{channels:channels.map(([positiveId,negativeId])=>({positiveId,negativeId})),positiveSupplyId:supply,negativeSupplyId:ground,
    commonModeMinOffset:0,commonModeMaxOffset:-2,...(comparator?{commonModeSupplyV:30,oneInputInRange:true}:{}),
    ...(b.family==='lm339'?{independentOfConflictingFields:true}:{}),
    absoluteMinOffset:-.3,absoluteMaximumV:comparator?36:32,differentialMaximumV:comparator?36:32,operatingSource:operating,absoluteSource:absolute},
   unknownFields:['actual circuit operating conditions','assembled board cooling and manufacturing suitability'],
   conditions:['Generated package projection. Verify actual loading, cooling and assembly separately.']}
 }
 // The Fairchild/onsemi DIP order codes have different ratings from similarly
 // named TI devices. Bind the original imported labels before replacing them.
 const onsemiDipDevices={
  'physical:8bb13c395ee3105f51e7':{
   name:'LM393N',count:8,signature:'3f9741ac8970e186',runtimeSignature:'db2200cdc12730dd',
   labels:['1OUT','1IN−','1IN+','GND','2IN+','2IN−','2OUT','VCC'],
   source:'https://www.onsemi.com/download/data-sheet/pdf/lm393-d.pdf',
   revision:'LM393/D Rev 35; LM393NG, PDIP-8',
   powerDissipation:{source:'https://www.onsemi.com/download/data-sheet/pdf/lm393-d.pdf#page=2',
    value:'570 mW at 25 °C; derate 5.7 mW/°C',absoluteMaximumW:.57,maximumW:.57,
    derateWPerC:.0057,derateAboveC:25,minimumAmbientC:0,maximumAmbientC:70,
    condition:'Maximum ratings table; actual board cooling and load must be evaluated.'},
   minimum:2,maximum:36,absolute:36,ground:'4',supply:'8',comparator:true
  },
  'physical:591eabb9d64858da14a8':{
   name:'LM324N',count:14,signature:'7fc6c5be699d4876',runtimeSignature:'6ab882de7b4faaac',
   nameSuffix:'N',
   labels:['1OUT','1IN−','1IN+','VCC+','2IN+','2IN−','2OUT','3OUT','3IN−','3IN+','VCC−','4IN+','4IN−','4OUT'],
   source:'https://www.onsemi.com/download/data-sheet/pdf/lm2902a-d.pdf',
   revision:'LM324/LM324A, LM2902/LM2902A Rev 1.0.9; LM324N, 14-DIP',
   thermal:[95],minimum:3,maximum:32,absolute:32,ground:'11',supply:'4'
  }
 }
 function onsemiDipEvidence(p){
  const b=onsemiDipDevices[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset=b?.count===8?'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1':'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4'
  if(!b||!sig||p.name!==b.name||p.variant!=='digikey-kicad:ON Semiconductor:'+b.name+':digikey-footprints:DIP-'+b.count+'_W'+(b.count===8?'7.62mm':'3mm')||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+asset+'.svg'||p.pads.length!==b.count||
   ![b.signature,b.runtimeSignature].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const pins=b.source+'#page='+(b.comparator?1:2),limits=b.source+'#page='+(b.comparator?1:2),
   characteristics=b.source+'#page='+(b.comparator?3:5)
  const labels=Object.fromEntries(b.labels.map((n,i)=>[String(i+1),n]))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  const result={identity:b.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,characteristics],status:'partial',conflicts:[],
   documentedLabels:labels,documentedKinds:Object.fromEntries(b.labels.map((n,i)=>[String(i+1),
    [b.supply,b.ground].includes(String(i+1))?'power':n.includes('OUT')?'output':'input'])),
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:b.count,totalPins:b.count,
    signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),
    operatingVoltage:field(b.minimum+'–'+b.maximum+' V',pins,'recommended-operating','Supply difference for the non-A grade.',
     {minimum:b.minimum,maximum:b.maximum,unit:'V'}),
    supplyAbsolute:field(b.absolute+' V maximum',limits,'absolute-maximum','Stress limit only.'),
    ambientRange:field('0–70 °C',limits,'recommended-operating')},
   supplyRails:[{pinIds:[b.supply],groundIds:[b.ground],minimum:b.minimum,maximum:b.maximum,source:pins}],
   requiredConnections:{pinIds:[b.supply,b.ground],source:pins},
   terminalVoltageLimits:[{positiveId:b.supply,negativeId:b.ground,maximum:b.absolute,source:limits}],
   amplifierInputs:{channels:(b.comparator?[['3','2'],['5','6']]:[['3','2'],['5','6'],['10','9'],['12','13']])
    .map(([positiveId,negativeId])=>({positiveId,negativeId})),positiveSupplyId:b.supply,negativeSupplyId:b.ground,
    commonModeMinOffset:0,commonModeMaxOffset:-2,commonModeSupplyV:30,absoluteMinOffset:-.3,absoluteMaximumV:b.absolute,
    differentialMaximumV:b.comparator?36:32,operatingSource:characteristics,absoluteSource:limits},
   unknownFields:['actual circuit loading and cooling','assembled land-pattern suitability'],
   conditions:['Generated package projection. Supply and thermal limits do not certify an assembled circuit.']}
  if(b.comparator)result.fields.outputType=field('Open collector; provide a suitable pull-up',pins,'manufacturer-function')
  else result.fields.supportingCircuitry=field('Internally compensated amplifiers; external feedback depends on the circuit',pins,'application-guidance')
  return result
 }
 function dcyrRegulatorEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const source='https://www.ti.com/lit/ds/symlink/lm317.pdf'
  if(p?.id!=='physical:b8a2b42ef4d1b6b07f3a'||p.name!=='LM317DCYR'||
   p.variant!=='digikey-kicad:Texas Instruments:LM317DCYR:digikey-footprints:SOT-223-4'||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/b15e6be9c060b458a22b19a44faa9a64451d68e8178413adcdc91afb5ac8010b.svg'||
   !sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='492de2420201c094'||
   ['ADJ','OUT','IN','OUT'].some((n,i)=>p.pads.find(q=>q.id===String(i+1))?.label!==n))return null
  const pins=source+'#page=5',limits=source+'#page=6',characteristics=source+'#page=8'
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,characteristics],
   status:'partial',conflicts:[],packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:4,totalPins:4,
    signature:'492de2420201c094'},
   internalConnections:[{pinIds:['2','4'],source:pins}],
   fields:{pinFunctions:field({'1':'Adjust','2':'Output','3':'Input','4':'Output tab'},pins,'manufacturer-pinout'),
    referenceVoltage:field('1.2–1.3 V output to adjust',characteristics,'characterized-range',
     '3–40 V input-to-output, 10–1500 mA, PD ≤ 20 W under the stated test conditions.'),
    supplyAbsolute:field('−0.3 to 40 V input-to-output',limits,'absolute-maximum','Differential stress limit.'),
    currentGuidance:field('10 mA to 1.5 A recommended',limits,'recommended-operating','Actual current depends on headroom and cooling.'),
    thermalGuidance:field('DCY θJA 66.8 °C/W legacy; 59.6 °C/W new chip',source+'#page=7','thermal-metric',
     'Reference board metrics; actual copper area and chip revision affect cooling.'),
    supportingCircuitry:field('OUT–ADJ and ADJ–return setting resistors',source+'#page=1','application-guidance',
     'Select bypass and protection for the actual application.')},
   requiredConnections:{pinIds:['1','2','3','4'],source:pins},
   terminalVoltageLimits:[{positiveId:'3',negativeId:'2',minimum:-.3,maximum:40,source:limits}],
   adjustableRegulator:{inputId:'3',outputId:'2',adjustId:'1',referenceMinimum:1.2,referenceMaximum:1.3,
    minimumCharacterizedHeadroom:3,source:characteristics,absoluteSource:limits},
   unknownFields:['actual load, board copper and cooling','silicon revision','assembled board suitability'],
   conditions:['Pin 4 is the output tab and is internally connected to pin 2.']}
 }
 const microchipAmps={
  'physical:90f96ed7fb91440f9dcb':{name:'MCP6002-I/P',count:8,signature:'a2579fe7d24213a5',
   runtimeSignature:'60682ec02cad4aba',supply:'8',ground:'4',theta:85,
   labels:['OUT A','IN A−','IN A+','VSS','IN B+','IN B−','OUT B','VDD']},
  'physical:197c76992d0e8eb0fe09':{name:'MCP6004-I/P',count:14,signature:'f30ce74749b802a1',
   runtimeSignature:'79101b0dec5339c1',supply:'4',ground:'11',theta:70,
   labels:['OUT A','IN A−','IN A+','VDD','IN B+','IN B−','OUT B','OUT C','IN C−','IN C+','VSS','IN D+','IN D−','OUT D']}
 }
 const microchipAmpSource='https://www.microchip.com/content/dam/mchp/documents/MSLD/ProductDocuments/DataSheets/MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L.pdf'
 function microchipAmpEvidence(p){
  const b=microchipAmps[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset=b?.count===8?'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1':'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4'
  if(!b||!sig||p.name!==b.name||p.variant!=='digikey-kicad:Microchip Technology:'+b.name+':digikey-footprints:DIP-'+b.count+'_W'+(b.count===8?'7.62mm':'3mm')||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/'+asset+'.svg'||
   ![b.signature,b.runtimeSignature].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const pins=microchipAmpSource+'#page=11',limits=microchipAmpSource+'#page=3',absolute=microchipAmpSource+'#page=2'
  const labels=Object.fromEntries(b.labels.map((n,i)=>[String(i+1),n]))
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  const pairs=b.count===8?[['3','2'],['5','6']]:[['3','2'],['5','6'],['10','9'],['12','13']]
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,absolute],
   status:'partial',conflicts:[],documentedLabels:labels,
   documentedKinds:Object.fromEntries(b.labels.map((n,i)=>[String(i+1),['VDD','VSS'].includes(n)?'power':n.startsWith('OUT')?'output':'input'])),
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:b.count,totalPins:b.count,
    signature:b.runtimeSignature},
   fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),
    operatingVoltage:field('1.8–6.0 V',limits,'recommended-operating','Other specifications are characterized at 1.8 V and 5.5 V.',{minimum:1.8,maximum:6,unit:'V'}),
    supplyAbsolute:field('7 V maximum',absolute,'absolute-maximum','Supply differential stress limit.'),
    currentGuidance:field('±30 mA at output and supply pins',absolute,'absolute-maximum','Stress limit, not a continuous output design target.'),
    commonMode:field('VSS − 0.3 V to VDD + 0.3 V',limits,'characterized-range'),
    ambientRange:field('−40 to 85 °C',microchipAmpSource+'#page=4','recommended-operating')},
   supplyRails:[{pinIds:[b.supply],groundIds:[b.ground],minimum:1.8,maximum:6,source:limits}],
   requiredConnections:{pinIds:[b.supply,b.ground],source:pins},
   terminalVoltageLimits:[{positiveId:b.supply,negativeId:b.ground,maximum:7,source:absolute}],
   amplifierInputs:{channels:pairs.map(([positiveId,negativeId])=>({positiveId,negativeId})),
    positiveSupplyId:b.supply,negativeSupplyId:b.ground,commonModeMinOffset:-.3,commonModeMaxOffset:.3,
    eachInputInRange:true,absoluteMinOffset:-1,absoluteMaximumV:7,absoluteMaxFromSupplyOffset:1,
    differentialMaximumV:7,differentialFromSupplyOffset:0,operatingSource:limits,absoluteSource:absolute},
   unknownFields:['actual load, stability and cooling','assembled board suitability'],
   conditions:['Input clamp current must also be limited to the documented ±2 mA absolute maximum.']}
 }
 const axialDiodes={
  'physical:14349dea0a8d03c8b0cc':{name:'1N5817',reverse:20},
  'physical:74ffcd61e9d82aaaffd9':{name:'1N5819',reverse:40}
 }
 function oneN4007Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset='/assets/parts/65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06.svg'
  if(!sig||p?.name!=='1N4007-T'||p.variant!=='digikey-kicad:Diodes Incorporated:1N4007-T:digikey-footprints:DO-41'||
   p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==2||
   sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='d648e00bbc02ef2f')return null
  const doc='https://www.diodes.com/datasheet/download/1N4007.pdf',ratings=doc+'#page=2',pins=doc+'#page=1'
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'discrete-component',status:'partial',source:pins,
   sources:[pins,ratings,doc+'#page=4'],conflicts:[],documentedLabels:{K:'Cathode',A:'Anode'},
   documentedKinds:{K:'passive',A:'passive'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:2,totalPins:2,
    signature:sig(p.pads.map(q=>[q.id,({K:'Cathode',A:'Anode'})[q.id],q.x,q.y]))},
   fields:{pinFunctions:field({K:'Cathode',A:'Anode'},pins,'manufacturer-pinout'),
    reverseVoltageMax:field(1000,ratings,'absolute-maximum','DC blocking and repetitive peak reverse voltage.'),
    reverseRmsVoltageMax:field('700 V RMS',ratings,'absolute-maximum','RMS reverse voltage.'),
    forwardCurrentMaxA:field(1,ratings,'absolute-maximum','Average rectified current at Ta = 75 °C with leads 9.5 mm from case maintained at ambient. The datasheet requires 20% current derating for capacitive loads; derate for other conditions.'),
    surgeCurrent:field('30 A for one 8.3 ms half sine wave',ratings,'nonrepetitive-surge','Single pulse; not a continuous current rating.'),
    forwardVoltage:field('1.0 V maximum at IF = 1 A',ratings,'characterized','Instantaneous forward voltage at stated test current.'),
    thermalResistance:field('100 °C/W θJA typical',ratings,'thermal-metric','Actual mounting and cooling may differ.'),
    lifecycle:field('Not recommended for new designs',pins,'manufacturer-lifecycle','Order code 1N4007-T remains an exact documented variant; lifecycle is not a purchasing recommendation.')},
   stressProfile:{kind:'diode',pins:['A','K']},
   unknownFields:['actual current waveform, lead temperature and cooling','reverse recovery at circuit frequency',
    'lead forming and assembly suitability']}
 }
 function lm741Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset='/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg'
  if(!sig||p?.name!=='LM741CN/NOPB'||p.variant!=='digikey-kicad:Texas Instruments:LM741CN/NOPB:digikey-footprints:DIP-8_W7.62mm'||
   p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==8||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='56f57ffa244f4316')return null
  const doc='https://www.ti.com/lit/ds/symlink/lm741.pdf',pins=doc+'#page=3',limits=doc+'#page=4',thermal=doc+'#page=4',power=doc+'#page=10'
  const labels={'1':'OFFSET NULL','2':'INVERTING','3':'NONINVERTING','4':'V-','5':'OFFSET NULL','6':'OUTPUT','7':'V+','8':'NC'}
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,power],conflicts:[],documentedLabels:labels,
   documentedKinds:{'1':'input','2':'input','3':'input','4':'power','5':'input','6':'output','7':'power','8':'nc'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:8,totalPins:8,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),
    operatingVoltage:field('±10 to ±18 V recommended for LM741C; ±22 V absolute family limit',limits,'recommended-operating','LM741CN/NOPB is the LM741C grade, 0–70 °C.',{minimum:10,maximum:18,unit:'V supply magnitude'}),
    supplyAbsolute:field('±18 V for LM741C; differential input ±30 V',limits,'absolute-maximum','Stress limits, not general operating conditions.'),
    inputVoltageRange:field('±12 V typical, ±13 V maximum at ±15 V supply',limits,'characterized-range','Common-mode input range depends on supply and load.'),
    supplyCurrent:field('1.7 mA typical, 2.8 mA maximum at 25 °C',doc+'#page=5','characterized','Specified at ±15 V supply.'),
    outputShortCircuit:field('25 mA at 25 °C',doc+'#page=5','characterized','Short-circuit current is not a continuous output design target.'),
    thermalResistance:field('100 °C/W θJA for PDIP',thermal,'thermal-metric','Reference package metric; board copper and ambient conditions determine actual junction temperature.'),
    powerDissipation:field('500 mW maximum',limits,'absolute-maximum','Derate at elevated temperature using the documented junction and thermal conditions.'),
    supportingCircuitry:field('0.1 µF supply bypass capacitor close to V+ and V−',power,'application-guidance','Feedback and offset-null networks depend on the actual circuit.')},
   supplyRails:[{pinIds:['7'],groundIds:['4'],minimum:10,maximum:18,source:limits,condition:'LM741C recommended supply magnitude; use dual-rail context.'}],
   requiredConnections:{pinIds:['7','4'],source:pins},terminalVoltageLimits:[{positiveId:'7',negativeId:'4',maximum:36,source:limits}],
   amplifierInputs:{channels:[{positiveId:'3',negativeId:'2'}],positiveSupplyId:'7',negativeSupplyId:'4',commonModeMinOffset:0,commonModeMaxOffset:-2,absoluteMinOffset:-30,absoluteMaximumV:30,operatingSource:limits,absoluteSource:limits},
   unknownFields:['actual common-mode range at the wired supply and load','output swing under the actual load','assembled cooling, feedback stability and offset-null use'],
   conditions:['Generated PDIP package projection. The LM741C is not a rail-to-rail, low-voltage single-supply amplifier.']}
 }
 function tlv62569Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/6e52eb4216329ea87a1d77cd8bbcdc653bb6be7a891a370f75bfa0bf2564bc5b.svg'
  if(!sig||p?.name!=='TLV62569'||p.variant!=='sparkfun-kicad:TLV62569:SparkFun-Semiconductor-Standard:SOT23-5'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==5||!['73bdb01ffa2671f1','9169a995c143c5f5'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://www.ti.com/lit/ds/symlink/tlv62569.pdf',pins=doc+'#page=3',limits=doc+'#page=3',thermal=doc+'#page=4',support=doc+'#page=13',labels={'1':'EN','2':'GND','3':'SW','4':'VIN','5':'FB'},field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal,support],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'input','2':'ground','3':'power_out','4':'power','5':'input'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:5,totalPins:5,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('2.5–5.5 V VIN',limits,'recommended-operating','Input voltage range for the converter.',{minimum:2.5,maximum:5.5,unit:'V'}),outputVoltage:field('0.6 V to VIN adjustable',limits,'recommended-operating','External feedback divider determines VOUT.'),outputCurrent:field('0–2 A recommended',limits,'recommended-operating','Actual current depends on inductor, thermal design and operating conditions.'),supplyAbsolute:field('VIN/EN/PG −0.3 to 6 V; FB −0.3 to 5.5 V',limits,'absolute-maximum','Stress limits only.'),switchingFrequency:field('1.5 MHz typical',doc+'#page=1','characterized','Frequency varies with mode and conditions.'),thermalResistance:field('188.2 °C/W θJA for DBV SOT23-5',thermal,'thermal-metric','Reference board metric; actual copper and ambient determine junction temperature.'),supportingCircuitry:field('Input/output ceramic capacitors, inductor and external FB divider',support,'application-guidance','Choose components from the documented layout and output-voltage equations.')},supplyRails:[{pinIds:['4'],groundIds:['2'],minimum:2.5,maximum:5.5,source:limits}],requiredConnections:{pinIds:['1','2','3','4','5'],source:pins},terminalVoltageLimits:[{positiveId:'4',negativeId:'2',maximum:6,source:limits}],unknownFields:['actual output voltage, inductor ripple and load transient','assembled thermal performance and EMI','feedback resistor tolerance and layout'],conditions:['Generated SOT23-5 projection. Do not treat the IC alone as a complete buck converter.']}
 }
 function axialDiodeEvidence(p){
  const b=axialDiodes[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!sig||p.name!==b.name||p.variant!=='digikey-kicad:ON Semiconductor:'+b.name+':digikey-footprints:DO-41'||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06.svg'||
   sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='d648e00bbc02ef2f')return null
  const source='https://www.onsemi.com/pub/Collateral/1N5817-D.PDF',pins=source+'#page=7',ratings=source+'#page=2'
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:b.name,variant:p.variant,componentKind:'discrete-component',status:'partial',source:pins,sources:[pins,ratings],conflicts:[],
   documentedLabels:{K:'Cathode',A:'Anode'},documentedKinds:{K:'passive',A:'passive'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:2,totalPins:2,
    signature:sig(p.pads.map(q=>[q.id,q.id==='K'?'Cathode':'Anode',q.x,q.y]))},
   fields:{pinFunctions:field({K:'Cathode',A:'Anode'},pins,'manufacturer-pinout'),
    forwardCurrentMaxA:field(1,ratings,'absolute-maximum','Average rectified current at specified lead, ambient and reverse-voltage conditions. Derating applies.'),
    reverseVoltageMax:field(b.reverse,ratings,'absolute-maximum','DC blocking and repetitive reverse voltage.'),
    thermalResistance:field('80 °C/W θJA',ratings,'thermal-metric','Specified PCB mounting and temperature conditions.'),
    forwardVoltage:field(b.name==='1N5817'?'0.45 V max at 1 A':'0.60 V max at 1 A',ratings,'characterized','TL = 25 °C, pulse test.'),
    surgeCurrent:field('25 A, one cycle',ratings,'nonrepetitive-surge','Half-wave 60 Hz, TL = 70 °C; rated load conditions.')},
   stressProfile:{kind:'diode',pins:['A','K']},
   unknownFields:['actual current waveform and cooling','reverse leakage and thermal runaway under actual conditions','lead forming and assembly suitability']}
 }
 const fastDiodeBatch={
  'physical:9d7aae22de718cadb902':{name:'1N4148TA',variant:'digikey-kicad:ON Semiconductor:1N4148TA:digikey-footprints:DO-35',asset:'/assets/parts/c919b2a3d19d1c60354d482db6050aff67f994f93e426cedefe67ec549eb400c.svg',signature:'b67e6d3223b85b30',source:'https://www.onsemi.com/pub/Collateral/1N914-D.PDF',host:'www.onsemi.com',reverse:100,current:.15,forward:'1.0 V max at IF = 10 mA',surge:'2 A for 1 µs',spanMm:8.56,package:'DO-35',revision:'1N914 Rev 10; 1N4148TA DO-35 orderable'},
  'physical:332f14c41ad0337186b0':{name:'1N4148W-7-F',variant:'digikey-kicad:Diodes Incorporated:1N4148W-7-F:digikey-footprints:SOD-123',asset:'/assets/parts/e227630d8be411e191348877c6abcd31e0b02cb597c995ddd0a2873358202631.svg',signature:'cfcf1c1368837c6f',source:'https://www.diodes.com/assets/Datasheets/ds30086.pdf',host:'www.diodes.com',reverse:100,current:.15,forward:'1.25 V max at IF = 150 mA',surge:'2 A for 1 µs',spanMm:3.145,package:'SOD-123',revision:'DS30086 Rev 10-3; 1N4148W-7-F SOD-123 orderable'},
  'physical:8e9ea57014c68a381266':{name:'1N4148WS',variant:'digikey-kicad:ON Semiconductor:1N4148WS:digikey-footprints:SOD-323F',asset:'/assets/parts/ba6b444464ea8f065c651439a7e5e26c8ee1c43ca3c5fc76ecb7027c280f1178.svg',signature:'25a1bd27ecd2d029',source:'https://www.onsemi.com/pub/Collateral/1N914BWS-D.pdf',host:'www.onsemi.com',reverse:100,current:.15,forward:'1.25 V max at IF = 150 mA',surge:'2 A for 1 µs',spanMm:2.10,package:'SOD-323F',revision:'1N914BWS Rev 5; 1N4148WS SOD-323F orderable'},
  'physical:f9ac42514f3b34eec819':{name:'1N4148WS-7-F',variant:'digikey-kicad:Diodes Incorporated:1N4148WS-7-F:digikey-footprints:SOD-323',asset:'/assets/parts/22875037ee186beda04de7004f90836032f884c721a11d1fa4763c48a4875212.svg',signature:'e99184a81ee85356',source:'https://www.diodes.com/assets/Datasheets/ds30097.pdf',host:'www.diodes.com',reverse:100,current:.15,forward:'1.25 V max at IF = 150 mA',surge:'2 A for 1 µs',spanMm:3.29,package:'SOD-323',revision:'DS30097 Rev 10-3; 1N4148WS-7-F SOD-323 orderable'},
  'physical:974a69d4f7b6bdf0cf66':{name:'1N4148X-TP',variant:'digikey-kicad:Micro Commercial Co:1N4148X-TP:digikey-footprints:SOD-523',asset:'/assets/parts/b4afb86df46505e5c8eb38d7b127a9619bcb11f5f0b00a675202ca8a61995140.svg',signature:'cb34c7005f70f2b6',source:'https://www.mccsemi.com/pdf/Products/1N4148X(SOD-523).PDF',host:'www.mccsemi.com',reverse:100,current:.15,forward:'1.25 V max at IF = 150 mA',surge:'2 A for 1 µs',spanMm:1.70,package:'SOD-523',revision:'MCC 1N4148X; SOD-523 orderable'},
  'physical:4d967ee70294e73a689e':{name:'1N5819HW-7-F',variant:'digikey-kicad:Diodes Incorporated:1N5819HW-7-F:digikey-footprints:SOD-123',asset:'/assets/parts/e227630d8be411e191348877c6abcd31e0b02cb597c995ddd0a2873358202631.svg',signature:'cfcf1c1368837c6f',source:'https://www.diodes.com/assets/Datasheets/ds30217.pdf',host:'www.diodes.com',reverse:40,current:1,forward:'0.60 V max at IF = 1 A',surge:'25 A for one 8.3 ms half sine wave',spanMm:3.145,package:'SOD-123',revision:'DS30217 Rev 11-2; 1N5819HW-7-F SOD-123 orderable'}
 }
 const fastDiodeSourceSignatures={
  'physical:9d7aae22de718cadb902':'ffbc6cb3224c004f',
  'physical:332f14c41ad0337186b0':'ce51057e542c29a0',
  'physical:8e9ea57014c68a381266':'522112fa6387a996',
  'physical:f9ac42514f3b34eec819':'8e9dae89acb74921',
  'physical:974a69d4f7b6bdf0cf66':'26203b4960c2d029',
  'physical:4d967ee70294e73a689e':'ce51057e542c29a0'
 }
 function fastDiodeEvidence(p){
  const b=fastDiodeBatch[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!sig||p.name!==b.name||p.variant!==b.variant||p.assetStatus!=='generated-package'||p.asset!==b.asset||p.pads?.length!==2||![b.signature,b.runtimeSignature,fastDiodeSourceSignatures[p.id]].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const pins=b.source+'#page=1',ratings=b.source+'#page=2',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'discrete-component',status:'partial',source:pins,sources:[pins,ratings],conflicts:[],documentedLabels:{K:'Cathode',A:'Anode'},documentedKinds:{K:'passive',A:'passive'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:2,totalPins:2,signature:sig(p.pads.map(q=>[q.id,q.id==='K'?'Cathode':'Anode',q.x,q.y]))},fields:{pinFunctions:field({K:'Cathode',A:'Anode'},pins,'manufacturer-pinout'),reverseVoltageMax:field(b.reverse,ratings,'absolute-maximum','DC blocking and repetitive reverse voltage.'),forwardCurrentMaxA:field(b.current,ratings,'absolute-maximum','Average forward/rectified current under the datasheet thermal conditions; derate for the actual board.'),forwardVoltage:field(b.forward,ratings,'characterized','Forward drop is specified only at the stated test current and temperature.'),surgeCurrent:field(b.surge,ratings,'nonrepetitive-surge','Single-pulse or half-sine surge rating; do not treat it as continuous current.'),supportingCircuitry:field('Use a current-limited source and assess reverse, forward, surge and thermal conditions.',ratings,'application-guidance','No fixed external component is mandated by the device datasheet.')},stressProfile:{kind:'diode',pins:['A','K']},unknownFields:['actual current waveform, reverse recovery at circuit frequency and cooling','lead forming and assembly suitability'],conditions:['Generated '+b.package+' projection. Ratings remain conditional on the manufacturer test conditions.']}
 }
 const rectifierBatch={
  'physical:270c160f4869751e9920':{name:'1N4001-TP',variant:'digikey-kicad:Micro Commercial Co:1N4001-TP:digikey-footprints:DO-41',source:'https://www.mccsemi.com/pdf/Products/1N4001-1N4007(1A).pdf',host:'www.mccsemi.com',reverse:50,signature:'d648e00bbc02ef2f',revision:'MCC 1N4001-TP; DO-41 orderable'},
  'physical:b2eaf939d50be944b61a':{name:'1N4004-T',variant:'digikey-kicad:Diodes Incorporated:1N4004-T:digikey-footprints:DO-41',source:'https://www.diodes.com/datasheet/download/1N4004.pdf',host:'www.diodes.com',reverse:400,signature:'d648e00bbc02ef2f',revision:'DS28002; 1N4004-T DO-41 orderable'}
 }
 const rectifierRuntimeSignature='0e1410a22d8a5290'
 function rectifierEvidence(p){
  const b=rectifierBatch[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06.svg'
  if(!b||!sig||p.name!==b.name||p.variant!==b.variant||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==2||![b.signature,rectifierRuntimeSignature].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const pins=b.source+'#page=1',ratings=b.source+'#page=2',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'discrete-component',status:'partial',source:pins,sources:[pins,ratings],conflicts:[],documentedLabels:{K:'Cathode',A:'Anode'},documentedKinds:{K:'passive',A:'passive'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:2,totalPins:2,signature:sig(p.pads.map(q=>[q.id,q.id==='K'?'Cathode':'Anode',q.x,q.y]))},fields:{pinFunctions:field({K:'Cathode',A:'Anode'},pins,'manufacturer-pinout'),reverseVoltageMax:field(b.reverse,ratings,'absolute-maximum','DC blocking and repetitive reverse voltage.'),forwardCurrentMaxA:field(1,ratings,'absolute-maximum','Average rectified current under the datasheet thermal conditions; derate for the actual board.'),forwardVoltage:field('1.1 V maximum at IF = 1 A',ratings,'characterized','Forward drop is specified at the stated test current and temperature.'),surgeCurrent:field('30 A for one 8.3 ms half sine wave',ratings,'nonrepetitive-surge','Single-pulse surge; not a continuous rating.'),supportingCircuitry:field('Assess current limiting, reverse blocking, surge and thermal conditions.',ratings,'application-guidance','No fixed external component is mandated by the rectifier datasheet.')},stressProfile:{kind:'diode',pins:['A','K']},unknownFields:['actual current waveform, reverse recovery and cooling','lead forming and assembly suitability'],conditions:['Generated DO-41 projection. Ratings remain conditional on the manufacturer test conditions.']}
 }
 const instrumentation={
  'physical:2029032344fcba30ec18':{name:'AD620ANZ',signature:'ab61f5334402fe3b',family:'AD620',
   labels:['RG','−IN','+IN','−VS','REF','OUTPUT','+VS','RG'],range:[4.6,36],absolute:36,theta:95,
   revision:'AD620 Rev H, A grade, N PDIP-8',current:'1.3 mA maximum at 25 °C; 1.6 mA over temperature',
   gain:'G = 1 + 49.4 kΩ / RG',absoluteText:'±18 V supply, 25 V differential input, 650 mW package dissipation'},
  'physical:94419c196f5483d6af20':{name:'AD623ANZ',signature:'630e3f5444495556',family:'AD623',
   labels:['−RG','−IN','+IN','−VS','REF','OUTPUT','+VS','+RG'],range:[2.7,12],absolute:12,theta:95,
   revision:'AD623 Rev G, A grade, N PDIP-8',current:'550 µA maximum on dual supply at 25 °C; 625 µA over temperature',
   gain:'G = 1 + 100 kΩ / RG',absoluteText:'12 V supply, ±6 V differential input, 650 mW package dissipation'}
 }
 function instrumentationEvidence(p){
  const b=instrumentation[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!b||!sig||p.name!==b.name||p.variant!=='digikey-kicad:Analog Devices Inc.:'+b.name+':digikey-footprints:DIP-8_W7.62mm'||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg'||
   sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='5f47199fd29e2879'||p.pads.length!==8)return null
  const source='https://www.analog.com/media/en/technical-documentation/data-sheets/'+b.family+'.pdf'
  const labels=Object.fromEntries(b.labels.map((n,i)=>[String(i+1),n]))
  const pinSource=source+'#page='+(b.family==='AD620'?1:10),operating=source+'#page='+(b.family==='AD620'?3:8)
  const absolute=source+'#page='+(b.family==='AD620'?5:9)
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',conflicts:[],source:pinSource,
   sources:[pinSource,operating,absolute],documentedLabels:labels,
   documentedKinds:{'1':'passive','2':'input','3':'input','4':'power','5':'input','6':'output','7':'power','8':'passive'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:8,totalPins:8,
    signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(labels,pinSource,'manufacturer-pinout'),
    operatingVoltage:field(b.range.join('–')+' V supply difference',operating,'recommended-operating',
     b.family==='AD623'?'Single supply 2.7–12 V; dual supply ±2.5–6 V.':'Dual supply ±2.3–18 V.'),
    supplyAbsolute:field(b.absoluteText,absolute,'absolute-maximum','Stress limits only.'),
    supplyCurrent:field(b.current,operating,'current-guidance','Supply current depends on temperature and conditions.'),
    gainSetting:field(b.gain,pinSource,'application-guidance','Leave RG open for unity gain; use a resistor for higher gain.')},
   supplyRails:[{pinIds:['7'],groundIds:['4'],minimum:b.range[0],maximum:b.range[1],source:operating}],
   requiredConnections:{pinIds:['7','4','5'],source:pinSource},
   terminalVoltageLimits:[{positiveId:'7',negativeId:'4',maximum:b.absolute,source:absolute}],
   unknownFields:['actual input common-mode and output headroom','application gain and loading','assembled board cooling']}
 }
 function tlv700Evidence(p){
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const names=['VIN','GND','EN','NC','VOUT'],asset='/assets/parts/e46d060954de459990cab379a39897c13e48786f473aade1aa66acf8b739aeb0.svg'
  if(!signature||p.name!=='TLV70018DCKR'||p.variant!=='sparkfun-kicad:TLV70018DCKR:SparkFun-Semiconductor-Standard:SOT-353'||
   p.assetStatus!=='generated-package'||p.asset!==asset||p.pads.length!==5||
   signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='686ebb6541e1fe9b'||
   names.some((name,i)=>p.pads.find(q=>q.id===String(i+1))?.label!==name))return null
  const doc='https://www.ti.com/lit/ds/symlink/tlv700.pdf',pins=doc+'#page=4',limits=doc+'#page=5',capacitors=doc+'#page=13'
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,
   sources:[pins,limits,doc+'#page=6',capacitors,doc+'#page=33'],status:'partial',conflicts:[],
   documentedLabels:Object.fromEntries(names.map((name,i)=>[String(i+1),name])),
   documentedKinds:{'1':'power','2':'ground','3':'input','4':'nc','5':'power'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:5,totalPins:5,
    signature:signature(p.pads.map(q=>[q.id,names[Number(q.id)-1],q.x,q.y]))},
   fields:{pinFunctions:field(Object.fromEntries(names.map((name,i)=>[String(i+1),name])),pins,'manufacturer-pinout'),
    operatingVoltage:field('2–5.5 V',limits,'recommended-operating','VIN to GND.',{minimum:2,maximum:5.5,unit:'V'}),
    outputVoltage:field('1.8 V nominal; ±2% over specified junction temperature',doc+'#page=6','characterized-range','Requires sufficient input headroom and specified output capacitance.'),
    outputCurrent:field('0–200 mA',limits,'recommended-operating','Output load current; current limit is not a continuous load rating.'),
    supplyAbsolute:field('VIN −0.3 to 6 V',limits,'absolute-maximum','Stress limit only.'),
    enableThresholds:field('EN high ≥0.9 V; low ≤0.4 V',pins,'manufacturer-pinout','EN maximum also depends on VIN.'),
    junctionOperating:field('−40 to 125 °C',doc+'#page=6','recommended-operating'),
    interfaces:field(['Analog fixed-output linear regulator','Active-high enable'],pins,'manufacturer-interface'),
    supportingCircuitry:field('Output capacitor effective capacitance ≥0.1 µF and ESR <200 mΩ; 1 µF ceramic recommended. Input bypass is conditional.',capacitors,'application-guidance')},
   supplyRails:[{pinIds:['1'],groundIds:['2'],minimum:2,maximum:5.5,source:limits}],
   requiredConnections:{pinIds:['1','2','5'],source:pins},
   terminalVoltageLimits:[{positiveId:'1',negativeId:'2',minimum:-.3,maximum:6,source:limits}],
   supportingRequirements:[{kind:'decoupling-capacitor',classification:'required',value:'≥0.1 µF effective',requiredPads:['5','2'],nonpolar:true,
    source:capacitors,specification:'Effective output capacitance ≥0.1 µF under bias and temperature; ESR <200 mΩ'},
    {kind:'decoupling-capacitor',classification:'conditional',value:'0.1–1 µF',requiredPads:['1','2'],nonpolar:true,
     source:doc+'#page=14',condition:'Input source impedance >2 Ω or long supply wiring / fast load transients',
     specification:'Input bypass near IN when input network requires it'}],
   unknownFields:['actual input headroom and output load','assembled board cooling','input source impedance','manufacturing suitability'],
   conditions:['Generated package projection; regulator stability depends on effective capacitor value and ESR.']}
 }
 function mcp1700Evidence(p){
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset='/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg'
  if(!signature||p.name!=='MCP1700-3302E/TO'||p.variant!=='digikey-kicad:Microchip Technology:MCP1700-3302E/TO:digikey-footprints:TO-92-3'||
   p.assetStatus!=='generated-package'||p.asset!==asset||p.pads.length!==3||
   signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='1351fa93b1a00739'||
   [['1','GND'],['2','VIN'],['3','VOUT']].some(([id,label])=>p.pads.find(q=>q.id===id)?.label!==label))return null
  const doc='https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf'
  const pins=doc+'#page=11',limits=doc+'#page=3',support=doc+'#page=14'
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,
   sources:[pins,limits,doc+'#page=5',support,doc+'#page=24',doc+'#page=29'],status:'partial',conflicts:[],
   documentedLabels:{'1':'GND','2':'VIN','3':'VOUT'},documentedKinds:{'1':'ground','2':'power','3':'power'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,
    signature:signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))},
   fields:{pinFunctions:field({'1':'GND','2':'VIN','3':'VOUT'},pins,'manufacturer-pinout'),
    operatingVoltage:field('2.3–6 V',limits,'recommended-operating','3.3 V regulation additionally requires VIN ≥ 3.3 V + output tolerance + load-dependent dropout.',
     {minimum:2.3,maximum:6,unit:'V'}),
    outputVoltage:field('3.3 V nominal; ±3% over specified junction range',doc+'#page=29','characterized-range','Requires adequate input headroom.'),
    outputCurrent:field('0–250 mA continuous for output ≥2.5 V',support,'recommended-operating','Thermal derating and input/output differential apply.'),
    supplyAbsolute:field('6.5 V maximum input',limits,'absolute-maximum','Stress limit only.'),
    junctionOperating:field('−40 to 125 °C',doc+'#page=5','recommended-operating'),
    interfaces:field(['Analog fixed-output linear regulator'],pins,'manufacturer-interface'),
    supportingCircuitry:field('At least 1 µF output capacitor, ESR 0–2 Ω; input capacitance depends on source impedance and load.',support,'application-guidance')},
   supplyRails:[{pinIds:['2'],groundIds:['1'],minimum:2.3,maximum:6,source:limits}],
   requiredConnections:{pinIds:['1','2','3'],source:pins},
   terminalVoltageLimits:[{positiveId:'2',negativeId:'1',maximum:6.5,source:limits}],
   supportingRequirements:[{kind:'decoupling-capacitor',classification:'required',value:'≥1 µF',requiredPads:['3','1'],nonpolar:true,
    source:support,specification:'Output capacitor at least 1 µF, ESR 0–2 Ω'},
    {kind:'decoupling-capacitor',classification:'conditional',value:'1 µF typical',requiredPads:['2','1'],nonpolar:true,
     source:support,condition:'Input source impedance, proximity and load current require local capacitance',
     specification:'Input capacitor sized for source and load'}],
   unknownFields:['actual input headroom and load-dependent dropout','assembled board cooling','manufacturing suitability'],
   conditions:['Generated TO-92 projection. The 2.3 V family minimum does not guarantee 3.3 V output regulation.']}
 }
 function mcp1700ToAliasEvidence(p){
  const base=mcp1700Evidence({...p,id:'physical:4b01d2f4a8d4e8855cbd',name:'MCP1700-3302E/TO',variant:'digikey-kicad:Microchip Technology:MCP1700-3302E/TO:digikey-footprints:TO-92-3'})
  if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated TO-92 projection. Digi-Key -ND is a supplier ordering alias for the documented MCP1700-3302E/TO order code; electrical limits remain bound to Microchip DS20001826F.']}
 }
 function mcp1700SotEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg'
  if(!sig||p?.id!=='physical:8896cf2d68a16ce2f49d'||p.name!=='MCP1700T-3302E/TT'||p.variant!=='digikey-kicad:Microchip Technology:MCP1700T-3302E/TT:digikey-footprints:SOT-23-3'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==3||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='d5b2569bcd6e8d57')return null
  const doc='https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf',pins=doc+'#page=11',limits=doc+'#page=3',support=doc+'#page=14',labels={'1':'GND','2':'OUT','3':'IN'},field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,support],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'ground','2':'power','3':'power'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('2.3–6 V',limits,'recommended-operating','3.3 V regulation additionally requires VIN ≥ 3.3 V + load-dependent dropout.',{minimum:2.3,maximum:6,unit:'V'}),outputVoltage:field('3.3 V nominal; ±3% over specified temperature range',doc+'#page=29','characterized-range','Requires input headroom and the documented output capacitor.'),outputCurrent:field('Up to 250 mA continuous for output ≥2.5 V',support,'recommended-operating','Thermal derating and input/output differential apply.'),supplyAbsolute:field('6.5 V maximum input',limits,'absolute-maximum','Stress limit only.'),junctionOperating:field('−40 to 125 °C',doc+'#page=5','recommended-operating'),interfaces:field(['Analog fixed-output linear regulator'],pins,'manufacturer-interface'),supportingCircuitry:field('At least 1 µF output capacitor, ESR 0–2 Ω; input capacitance depends on source impedance and load.',support,'application-guidance')},supplyRails:[{pinIds:['3'],groundIds:['1'],minimum:2.3,maximum:6,source:limits}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits:[{positiveId:'3',negativeId:'1',maximum:6.5,source:limits}],supportingRequirements:[{kind:'decoupling-capacitor',classification:'required',value:'≥1 µF',requiredPads:['2','1'],nonpolar:true,source:support,specification:'Output capacitor at least 1 µF, ESR 0–2 Ω'}],unknownFields:['actual input headroom and load-dependent dropout','assembled board cooling','manufacturing suitability'],conditions:['Generated SOT-23-3 projection; the TT order code is the 3.3 V extended-grade variant.']}
 }
 function ld1117Evidence(p){
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset='/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg'
  if(!signature||p.name!=='LD1117V33'||p.variant!=='digikey-kicad:STMicroelectronics:LD1117V33:digikey-footprints:TO-220-3'||
   p.assetStatus!=='generated-package'||p.asset!==asset||p.pads.length!==3||
   signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='6e20fcde64055f12'||
   [['1','GND'],['2','VOUT'],['3','VIN']].some(([id,label])=>p.pads.find(q=>q.id===id)?.label!==label))return null
  const doc='https://www.st.com/resource/en/datasheet/ld1117.pdf',pins=doc+'#page=6',limits=doc+'#page=12',absolute=doc+'#page=7'
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,
   sources:[pins,limits,absolute,doc+'#page=1',doc+'#page=27',doc+'#page=44'],status:'partial',conflicts:[],
   documentedLabels:{'1':'GND','2':'VOUT','3':'VIN'},documentedKinds:{'1':'ground','2':'power','3':'power'},
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,
    signature:signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))},
   fields:{pinFunctions:field({'1':'GND','2':'VOUT','3':'VIN'},pins,'manufacturer-pinout'),
    operatingVoltage:field('4.75–10 V for specified 0–800 mA 3.3 V output range',limits,'characterized-range',
     'Other input/load combinations are not certified by this range; the family has a 15 V upper operating statement.',
     {minimum:4.75,maximum:10,unit:'V'}),
    outputVoltage:field('3.235–3.365 V at VIN 4.75–10 V, IOUT 0–800 mA, TJ 0–125 °C',limits,'characterized-range',
     'Standard LD1117V33, not the C grade.'),
    outputCurrent:field('Up to 800 mA under documented load and cooling conditions',limits,'characterized-range',
     'Thermal derating depends on VIN−VOUT and cooling.'),
    supplyAbsolute:field('15 V input; 18 V only when IOUT <20 mA',absolute,'absolute-maximum','Stress limits, not general operating conditions.'),
    junctionOperating:field('0–125 °C',absolute,'recommended-operating','Standard version.'),
    interfaces:field(['Analog fixed-output linear regulator'],pins,'manufacturer-interface'),
    supportingCircuitry:field('Minimum 10 µF output capacitor for stability; input filtering depends on source and layout.',doc+'#page=1','application-guidance'),
    tabConnection:field('Metal tab is electrically connected to VOUT',pins,'manufacturer-pinout')},
   supplyRails:[{pinIds:['3'],groundIds:['1'],minimum:4.75,maximum:10,source:limits,
    condition:'Full 0–800 mA characterized 3.3 V output range; other conditions require review.'}],
   requiredConnections:{pinIds:['1','2','3'],source:pins},
   terminalVoltageLimits:[{positiveId:'3',negativeId:'1',maximum:15,source:absolute}],
   supportingRequirements:[{kind:'decoupling-capacitor',classification:'required',value:'≥10 µF',requiredPads:['2','1'],nonpolar:true,
    source:doc+'#page=1',specification:'Output capacitance at least 10 µF for stability'}],
   unknownFields:['actual load and heat sinking','output stability with chosen capacitor ESR','input filtering need','manufacturing suitability'],
   conditions:['Generated TO-220 projection. Metal tab is connected to VOUT; insulation may be needed at a heatsink.']}
 }
 function uln2003Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg'
  if(!sig||p?.name!=='ULN2003AN'||p.variant!=='digikey-kicad:Texas Instruments:ULN2003AN:digikey-footprints:DIP-16_W7.62mm'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==16||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='88b17dbb6e3f6a17')return null
  const doc='https://www.ti.com/lit/ds/symlink/uln2003a.pdf',pins=doc+'#page=3',limits=doc+'#page=4',thermal=doc+'#page=5',labels={'1':'IN1','2':'IN2','3':'IN3','4':'IN4','5':'IN5','6':'IN6','7':'IN7','8':'GND','9':'COM','10':'OUT7','11':'OUT6','12':'OUT5','13':'OUT4','14':'OUT3','15':'OUT2','16':'OUT1'},field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal],conflicts:[],documentedLabels:labels,documentedKinds:Object.fromEntries(Object.keys(labels).map(k=>[k,k==='8'?'ground':(Number(k)>=10?'output':(k==='9'?'power_input':'input'))])),packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:16,totalPins:16,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('4.75–5.25 V recommended VCC; outputs switch external loads',limits,'recommended-operating','Logic input thresholds and output current depend on VCC and temperature.'),supplyAbsolute:field('7 V maximum VCC; input −0.5 to 30 V; output −0.5 to 50 V',limits,'absolute-maximum','Stress limits only; COM must match the inductive-load clamp arrangement.'),outputCurrent:field('500 mA peak per channel; 2.5 A package total at 25 °C with derating',limits,'absolute-maximum','Actual current is limited by duty cycle, voltage drop and package thermal conditions.'),thermalResistance:field('70 °C/W θJA for PDIP',thermal,'thermal-metric','Reference board metric; actual copper, ambient and simultaneous-channel use determine junction temperature.'),supportingCircuitry:field('COM connects to load-supply clamp for inductive loads; add supply bypass',doc+'#page=1','application-guidance','Do not connect COM as a logic ground when using clamp diodes.')},supplyRails:[{pinIds:['9'],groundIds:['8'],minimum:4.75,maximum:5.25,source:limits,condition:'VCC/logic supply context must be checked against the chosen load supply.'}],requiredConnections:{pinIds:Object.keys(labels),source:pins},terminalVoltageLimits:[{positiveId:'9',negativeId:'8',maximum:7,source:limits}],unknownFields:['actual load current waveform and duty cycle','simultaneous channel thermal rise','board copper and package cooling','whether COM clamp is required for the connected load'],conditions:['Generated PDIP-16 projection. Each channel is an open-collector Darlington sink; do not use as a sourcing driver.']}
 }
 function uln2003AdrEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/6c650c41192175bcdc55c8cc7e61d3ac5ecf5c21c21f988cb3b952a6e14a01c0.svg'
  const labels={'1':'IN1','2':'IN2','3':'IN3','4':'IN4','5':'IN5','6':'IN6','7':'IN7','8':'GND','9':'COM','10':'OUT7','11':'OUT6','12':'OUT5','13':'OUT4','14':'OUT3','15':'OUT2','16':'OUT1'}
  if(!sig||p?.id!=='physical:7369a43a265bb1ef1ae4'||p.name!=='ULN2003ADR'||p.variant!=='digikey-kicad:Texas Instruments:ULN2003ADR:digikey-footprints:SOIC-16_W3.90mm'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==16||!['c867dd41be7e45f3','e7b3f335f94d0f33'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://www.ti.com/lit/ds/symlink/uln2003a.pdf',pins=doc+'#page=3',limits=doc+'#page=4',thermal=doc+'#page=5',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal],conflicts:[],documentedLabels:labels,documentedKinds:Object.fromEntries(Object.keys(labels).map(k=>[k,k==='8'?'ground':(Number(k)>=10?'output':(k==='9'?'power_input':'input'))])),packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:16,totalPins:16,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('4.75–5.25 V recommended VCC; outputs switch external loads',limits,'recommended-operating','Logic input thresholds and output current depend on VCC and temperature.'),supplyAbsolute:field('7 V maximum VCC; input −0.5 to 30 V; output −0.5 to 50 V',limits,'absolute-maximum','Stress limits only; COM must match the inductive-load clamp arrangement.'),outputCurrent:field('500 mA peak per channel; 2.5 A package total at 25 °C with derating',limits,'absolute-maximum','Actual current is limited by duty cycle, voltage drop and package thermal conditions.'),thermalResistance:field('95 °C/W θJA for SOIC',thermal,'thermal-metric','Reference board, package and copper conditions; actual cooling determines junction temperature.'),supportingCircuitry:field('COM connects to load-supply clamp for inductive loads; add supply bypass',doc+'#page=1','application-guidance','Do not connect COM as a logic ground when using clamp diodes.')},supplyRails:[{pinIds:['9'],groundIds:['8'],minimum:4.75,maximum:5.25,source:limits}],requiredConnections:{pinIds:Object.keys(labels),source:pins},terminalVoltageLimits:[{positiveId:'9',negativeId:'8',maximum:7,source:limits}],interfacesData:{bus:'open-collector sink array',channels:7},unknownFields:['actual load current waveform and duty cycle','simultaneous channel thermal rise','board copper and package cooling','whether COM clamp is required for the connected load'],conditions:['Generated SOIC-16 projection. Each channel is an open-collector Darlington sink; do not use as a sourcing driver.']}
 }
 function transistorEvidence(p){
  const cfg={
   'physical:bc4907d0decd17da7427':{name:'2N2222A',variant:'digikey-kicad:Central Semiconductor Corp:2N2222A:digikey-footprints:TO-18-3',asset:'/assets/parts/c7ef7302cc1143b2c730bbcc4f1a091b8a1736d357fa81af797e09eea69f0ff4.svg',sig:'ecf1e507c5ecdb6f',runtime:'ca261c9956d74e8f',source:'https://www.centralsemi.com/PDFs/products/2N2222A.PDF',host:'www.centralsemi.com',thermal:250,vceo:30,ic:'600 mA',package:'TO-18-3',geometry:{kind:'three-lead',first:'1',next:'2',opposite:'3',distances:{ab:1.7961,ac:2.53999,bc:1.79605},count:3},labels:{'1':'Emitter','2':'Base','3':'Collector'}},
   'physical:e2064fadb63bf7d1fd8d':{name:'BC547BTA',variant:'digikey-kicad:ON Semiconductor:BC547BTA:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',sig:'35850a1291f6f09e',runtime:'15af1d5cbec3a90e',source:'https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf',host:'www.onsemi.com',thermal:357,vceo:45,ic:'100 mA',package:'TO-92-3 Formed Leads',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},labels:{'1':'Collector','2':'Base','3':'Emitter'}},
   'physical:d8680c274b94814bbd69':{name:'2N3904BU',variant:'digikey-kicad:ON Semiconductor:2N3904BU:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',sig:'dc52edef350cb125',runtime:'dc52edef350cb125',source:'https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf',host:'www.onsemi.com',thermal:357,vceo:40,ic:'200 mA',package:'TO-92-3',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},labels:{'1':'Emitter','2':'Base','3':'Collector'}},
   'physical:5099401afb40a82f0b91':{name:'2N3904TA',variant:'digikey-kicad:ON Semiconductor:2N3904TA:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',sig:'45b18d2e70bf5196',runtime:'5cb4f5928ce76c62',source:'https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf',host:'www.onsemi.com',thermal:357,vceo:40,ic:'200 mA',package:'TO-92-3 Formed Leads',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},labels:{'1':'Emitter','2':'Base','3':'Collector'}},
   'physical:85384ec553ab5ad6a872':{name:'2N3904TF',variant:'digikey-kicad:ON Semiconductor:2N3904TF:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',sig:'45b18d2e70bf5196',runtime:'5cb4f5928ce76c62',source:'https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf',host:'www.onsemi.com',thermal:357,vceo:40,ic:'200 mA',package:'TO-92-3 Formed Leads',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},labels:{'1':'Emitter','2':'Base','3':'Collector'}},
   'physical:501e863c2210172bbec4':{name:'BC33725TA',variant:'digikey-kicad:ON Semiconductor:BC33725TA:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',sig:'35850a1291f6f09e',runtime:'15af1d5cbec3a90e',source:'https://www.onsemi.com/download/data-sheet/pdf/bc337-d.pdf',host:'www.onsemi.com',thermal:357,vceo:45,ic:'800 mA',package:'TO-92-3 Formed Leads',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},labels:{'1':'Collector','2':'Base','3':'Emitter'}},
   'physical:aa05acad1d1ffb52f1c3':{name:'BC33740TA',variant:'digikey-kicad:ON Semiconductor:BC33740TA:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',sig:'35850a1291f6f09e',runtime:'15af1d5cbec3a90e',source:'https://www.onsemi.com/download/data-sheet/pdf/bc337-d.pdf',host:'www.onsemi.com',thermal:357,vceo:45,ic:'800 mA',package:'TO-92-3 Formed Leads',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},labels:{'1':'Collector','2':'Base','3':'Emitter'}}
  }[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const padSignature=cfg&&sig&&p?.pads?sig(p.pads.map(q=>[q.id,q.label,q.x,q.y])):null
  const repairedBjt=['physical:d8680c274b94814bbd69','physical:5099401afb40a82f0b91','physical:85384ec553ab5ad6a872','physical:501e863c2210172bbec4','physical:aa05acad1d1ffb52f1c3'].includes(p?.id)
  if(!cfg||!sig||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==3||(!repairedBjt&&padSignature!==cfg.sig))return null
  const pins=cfg.source+'#page=2',limits=cfg.source+'#page=3',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits],conflicts:[],documentedLabels:cfg.labels,documentedKinds:{'1':'passive','2':'input','3':'passive'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,cfg.labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(cfg.labels,pins,'manufacturer-pinout'),operatingVoltage:field(cfg.vceo+' V collector-emitter maximum; use the bias and load conditions from the datasheet',limits,'absolute-maximum','VCEO is a stress limit, not a recommended operating rail.'),supplyAbsolute:field(cfg.vceo+' V VCEO maximum; verify VCB, VEB and current limits separately',limits,'absolute-maximum','Do not use the transistor as a voltage regulator.'),collectorCurrent:field(cfg.ic,limits,'absolute-maximum','Continuous current depends on temperature, duty cycle and package dissipation.'),thermalResistance:field(cfg.thermal+' °C/W θJA reference',limits,'thermal-metric','Actual junction temperature requires the wired load and ambient conditions.'),supportingCircuitry:field('Base resistor and bias network are required; add flyback protection for inductive loads',cfg.source,'application-guidance','Select the resistor from the actual GPIO drive, desired base current and transistor gain conditions.')},supplyRails:[{pinIds:['3'],groundIds:['1'],minimum:0,maximum:cfg.vceo,source:limits,condition:'Collector-emitter voltage must remain below the documented VCEO limit.'}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits:[{positiveId:'3',negativeId:'1',maximum:cfg.vceo,source:limits}],unknownFields:['actual gain at the chosen current','base drive and resistor value','load transient, SOA and thermal rise','assembly and lead-forming suitability'],conditions:['Generated '+cfg.package+' projection. Electrical safety depends on the base network and actual load topology.']}
 }
 const exactIcBatch={
  'physical:13d98bc237d4487b2cc1':{name:'74HC595D,118',variant:'digikey-kicad:Nexperia USA Inc.:74HC595D,118:digikey-footprints:SOIC-16_W3.90mm',source:'https://assets.nexperia.com/documents/data-sheet/74HC_HCT595.pdf',host:'assets.nexperia.com',asset:'/assets/parts/6c650c41192175bcdc55c8cc7e61d3ac5ecf5c21c21f988cb3b952a6e14a01c0.svg',signature:'1c83aef1b92f25a1',runtimeSignature:'7c470226e7a0573a',labels:{'1':'QB','2':'QC','3':'QD','4':'QE','5':'QF','6':'QG','7':'QH','8':'GND','9':'QH\'','10':'MR','11':'SHCP','12':'STCP','13':'OE','14':'DS','15':'QA','16':'VCC'},kinds:{'1':'output','2':'output','3':'output','4':'output','5':'output','6':'output','7':'output','8':'ground','9':'output','10':'input','11':'input','12':'input','13':'input','14':'input','15':'output','16':'power'},supplyPins:['16','8'],minimum:2,maximum:6,absolute:7,current:'±35 mA output; ±70 mA through VCC/GND are absolute stress limits',thermal:[64],power:'500 mW maximum package dissipation; derate above the documented package reference temperature',geometry:{first:'1',next:'2',opposite:'16',last:'8',pitchMm:1.27,rowSpacingMm:5.4,count:16},revision:'Nexperia 74HC/HCT595 Rev 12, March 2024; 74HC595D,118 SO16'},
  'physical:65ca8e738e8f62cc9cfa':{name:'TB6612FNG,C,8,EL',variant:'digikey-kicad:Toshiba Semiconductor and Storage:TB6612FNG,C,8,EL:digikey-footprints:LSSOP-24_W5.6mm',source:'https://toshiba.semicon-storage.com/info/docget.jsp?did=10660&prodName=TB6612FNG',host:'toshiba.semicon-storage.com',asset:'/assets/parts/e06e7d7fc8c41b5bdb706aac7e8e2d6cf6e80e82cc64201ae21a13f901292cbe.svg',signature:'16be11aebeb3c7e8',runtimeSignature:'16be11aebeb3c7e8',labels:{'1':'AO1','2':'AO1','3':'PGND1','4':'PGND1','5':'AO2','6':'AO2','7':'BO2','8':'BO2','9':'PGND2','10':'PGND2','11':'BO1','12':'BO1','13':'VM2','14':'VM3','15':'PWMB','16':'BIN2','17':'BIN1','18':'GND','19':'STBY','20':'VCC','21':'AIN1','22':'AIN2','23':'PWMA','24':'VM1'},kinds:{'1':'output','2':'output','3':'ground','4':'ground','5':'output','6':'output','7':'output','8':'output','9':'ground','10':'ground','11':'output','12':'output','13':'power','14':'power','15':'input','16':'input','17':'input','18':'ground','19':'input','20':'power','21':'input','22':'input','23':'input','24':'power'},supplyPins:['20','18'],minimum:2.7,maximum:5.5,absolute:6,current:'1.2 A average and 3.2 A peak output current under the documented pulse conditions',thermal:[160],geometry:{first:'1',next:'2',opposite:'24',last:'12',pitchMm:.64,rowSpacingMm:8.8,count:24},revision:'Toshiba TB6612FNG Rev 2014-10-01; SSOP24-P-300-0.65A'},
  'physical:60f2797fa8f22aae0864':{name:'L293D',variant:'digikey-kicad:STMicroelectronics:L293D:digikey-footprints:DIP-16_W7.62mm',source:'https://www.st.com/content/ccc/resource/technical/document/datasheet/04/ac/22/f9/20/5d/43/a1/CD00000059.pdf/files/CD00000059.pdf/jcr:content/translations/en.CD00000059.pdf',host:'www.st.com',asset:'/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg',signature:'257b4c2004fd5356',runtimeSignature:'257b4c2004fd5356',labels:{'1':'EN1','2':'IN1','3':'OUT1','4':'GND','5':'GND','6':'OUT2','7':'IN2','8':'VS','9':'EN2','10':'IN3','11':'OUT3','12':'GND','13':'GND','14':'OUT4','15':'IN4','16':'VSS'},kinds:{'1':'input','2':'input','3':'output','4':'ground','5':'ground','6':'output','7':'input','8':'power','9':'input','10':'input','11':'output','12':'ground','13':'ground','14':'output','15':'input','16':'power'},supplyPins:['16','4'],minimum:4.5,maximum:36,absolute:36,current:'600 mA continuous per channel; 1.2 A nonrepetitive peak for ≤100 µs',thermal:[36.4,22.5],geometry:{first:'1',next:'2',opposite:'16',last:'8',pitchMm:2.54,rowSpacingMm:7.62,count:16},revision:'ST L293D Rev 7, January 2025; PDIP-16 orderable'}
 }
 exactIcBatch['physical:c7dde2af7207b4949035']={name:'LM7812CT',variant:'digikey-kicad:ON Semiconductor:LM7812CT:digikey-footprints:TO-220-3',source:'https://www.onsemi.com/download/data-sheet/pdf/lm78xx-d.pdf',host:'www.onsemi.com',asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',signature:'a5bff386de748e3a',runtimeSignature:'7e1da66823e24f96',labels:{'1':'IN','2':'GND','3':'OUT'},kinds:{'1':'power','2':'ground','3':'power'},supplyPins:['1','2'],minimum:14,maximum:35,absolute:35,current:'1 A class output; dropout, thermal and current limits apply',thermal:[50],geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},revision:'ON Semiconductor LM78xx Rev 17, January 2023; LM7812CT TO-220'}
 exactIcBatch['physical:13d98bc237d4487b2cc1'].signature='1c83aef1b92f25a1'
 function exactIcEvidence(p){
  const c=exactIcBatch[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!p?.pads||!Array.isArray(p.pads))return null
  const rawSignature=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))
  if(!c||!sig||p.name!==c.name||p.variant!==c.variant||p.asset!==c.asset||p.assetStatus!=='generated-package'||p.pads?.length!==Object.keys(c.labels).length||![c.signature,'7c470226e7a0573a'].includes(rawSignature))return null
  const pins=c.source+'#page=3',limits=c.source+'#page=4',field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  const e={identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits],conflicts:[],documentedLabels:c.labels,documentedKinds:c.kinds,packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:p.pads.length,totalPins:p.pads.length,signature:sig(p.pads.map(q=>[q.id,c.labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(c.labels,pins,'manufacturer-pinout'),operatingVoltage:field(c.minimum+'–'+c.maximum+' V',limits,'recommended-operating','Use the documented supply domain and actual load conditions.',{minimum:c.minimum,maximum:c.maximum,unit:'V'}),supplyAbsolute:field(c.absolute+' V maximum',limits,'absolute-maximum','Stress limit only.'),outputCurrent:field(c.current,limits,'current-guidance','Current and pulse duration remain conditional on temperature, duty cycle and package dissipation.'),supportingCircuitry:field('Place the manufacturer-recommended local bypass and keep motor/output transients within the documented limits.',c.source,'application-guidance','Use the actual board layout and load topology.')},supplyRails:[{pinIds:[c.supplyPins[0]],groundIds:[c.supplyPins[1]],minimum:c.minimum,maximum:c.maximum,source:limits}],requiredConnections:{pinIds:c.supplyPins,source:pins},terminalVoltageLimits:[{positiveId:c.supplyPins[0],negativeId:c.supplyPins[1],minimum:-.5,maximum:c.absolute,source:limits}],unknownFields:['actual circuit operating conditions','assembled board cooling and manufacturing suitability','load transients and application-specific support sizing'],conditions:['Generated package projection. Ratings remain conditional on the manufacturer test conditions.']}
  manufacturerReviews[p.id].sourceSignatures=[rawSignature,'7c470226e7a0573a','1c83aef1b92f25a1'];manufacturerReviews[p.id].runtimeSignature=sig(p.pads.map(q=>[q.id,e.documentedLabels?.[q.id]||q.label,q.x,q.y]))
  if(p?.id==='physical:65ca8e738e8f62cc9cfa'){manufacturerReviews[p.id].geometry.last='12';manufacturerReviews[p.id].geometry.rowSpacingMm=7.15;c.geometry.rowSpacingMm=7.15}
  return applyManufacturerReview(p,e,manufacturerReviews[p.id],sig)
 }
 function additionalBjtEvidence(p){
  const ids=['physical:29da1ef1a604c8dba1b0','physical:fc497550bcdf75ce7233','physical:9ab2b7e33fede09bcccd','physical:37bfa1dbd3bd638a930e','physical:43884b83708f557667dd','physical:12069d1a7a0734dabcd5','physical:daf0a5f2b58f4a406bee','physical:90e3370461886b190316','physical:e822b6e0036eda95534c','physical:c2d20d911ce87ffc56f2','physical:bf855969a69d30780f80','physical:5ea9a0aa46de66dc20d6','physical:21095d6b51caa67db377','physical:3b8ccc7b3b598ad822b7','physical:761d67898f365455e481','physical:86d7e63c8004ee926100','physical:a40aa6ffcb06ae4161b7','physical:6433d9456572d67cd135','physical:f5c1b422dc23f0f88623','physical:f9cee6b2dea9519b2867','physical:2197054f5d2501058bea','physical:d0763e26dd01cbf4094f','physical:49cffff7e95e94813c2d','physical:22b83dd91761b1f27351','physical:125ceecfff7275133548','physical:cc7681bb5f6eac1bc6d7','physical:675b029373401d65cb03','physical:8c4e32137430947dedbd','physical:35bfd96e528f6071f364','physical:cd1b18253507cc68b1cb','physical:af315b093d4d2ae42bcd','physical:b8bab70e7a1b59615644','physical:2d7789eddf626fa36b9f','physical:9157c0ea40bf6cfba1ca','physical:f64d1198a62cc073fd9f','physical:1b5f128ca8cddf89ea7c','physical:901561b308a1f48a7003','physical:f2928d50279bd93fc0fe','physical:78256b0d7351a91117f6'];
  if(!ids.includes(p?.id)||p?.pads?.length!==3)return null
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),r=manufacturerReviews[p.id]
  if(!sig||!r||p.name!==r.name||p.variant!==r.variant||p.asset!==r.asset||p.assetStatus!=='generated-package')return null
  const labels=['physical:fc497550bcdf75ce7233','physical:9ab2b7e33fede09bcccd','physical:37bfa1dbd3bd638a930e','physical:f9cee6b2dea9519b2867','physical:2197054f5d2501058bea'].includes(p.id)?{'1':'Collector','2':'Base','3':'Emitter'}:p.id==='physical:d0763e26dd01cbf4094f'?{'1':'Base','2':'Collector','3':'Emitter'}:['physical:125ceecfff7275133548','physical:cc7681bb5f6eac1bc6d7','physical:35bfd96e528f6071f364','physical:cd1b18253507cc68b1cb','physical:af315b093d4d2ae42bcd','physical:2d7789eddf626fa36b9f','physical:9157c0ea40bf6cfba1ca','physical:f64d1198a62cc073fd9f','physical:1b5f128ca8cddf89ea7c','physical:901561b308a1f48a7003','physical:f2928d50279bd93fc0fe','physical:78256b0d7351a91117f6'].includes(p.id)?{'1':'Base','2':'Emitter','3':'Collector'}:p.id==='physical:b8bab70e7a1b59615644'?{'1':'Base','2':'Collector','3':'Emitter'}:{'1':'Emitter','2':'Base','3':'Collector'},pnp=['physical:21095d6b51caa67db377','physical:3b8ccc7b3b598ad822b7','physical:761d67898f365455e481','physical:86d7e63c8004ee926100','physical:a40aa6ffcb06ae4161b7','physical:6433d9456572d67cd135','physical:f5c1b422dc23f0f88623','physical:f9cee6b2dea9519b2867','physical:2197054f5d2501058bea','physical:d0763e26dd01cbf4094f','physical:8c4e32137430947dedbd','physical:b8bab70e7a1b59615644'].includes(p.id),maxVoltage=p.id==='physical:a40aa6ffcb06ae4161b7'?60:p.id==='physical:f9cee6b2dea9519b2867'||p.id==='physical:2197054f5d2501058bea'?45:p.id==='physical:29da1ef1a604c8dba1b0'||p.id==='physical:49cffff7e95e94813c2d'?40:p.id==='physical:22b83dd91761b1f27351'?45:p.id==='physical:125ceecfff7275133548'||p.id==='physical:cc7681bb5f6eac1bc6d7'? (p.id==='physical:cc7681bb5f6eac1bc6d7'?65:45):p.id==='physical:43884b83708f557667dd'||p.id==='physical:12069d1a7a0734dabcd5'||p.id==='physical:bf855969a69d30780f80'||p.id==='physical:5ea9a0aa46de66dc20d6'||p.id==='physical:21095d6b51caa67db377'||p.id==='physical:3b8ccc7b3b598ad822b7'||p.id==='physical:761d67898f365455e481'||p.id==='physical:86d7e63c8004ee926100'||p.id==='physical:6433d9456572d67cd135'||p.id==='physical:f5c1b422dc23f0f88623'||p.id==='physical:d0763e26dd01cbf4094f'||p.id==='physical:8c4e32137430947dedbd'?40:p.id==='physical:35bfd96e528f6071f364'||p.id==='physical:cd1b18253507cc68b1cb'||p.id==='physical:af315b093d4d2ae42bcd'?45:p.id==='physical:b8bab70e7a1b59615644'?45:p.id==='physical:2d7789eddf626fa36b9f'||p.id==='physical:9157c0ea40bf6cfba1ca'||p.id==='physical:f64d1198a62cc073fd9f'||p.id==='physical:1b5f128ca8cddf89ea7c'||p.id==='physical:901561b308a1f48a7003'||p.id==='physical:f2928d50279bd93fc0fe'||p.id==='physical:78256b0d7351a91117f6'?40:p.id==='physical:fc497550bcdf75ce7233'?65:p.id==='physical:9ab2b7e33fede09bcccd'||p.id==='physical:37bfa1dbd3bd638a930e'?30:p.id==='physical:c2d20d911ce87ffc56f2'?80:p.id==='physical:e822b6e0036eda95534c'?30:p.id==='physical:daf0a5f2b58f4a406bee'?160:300
  const doc=r.source,pins=doc+'#page=2',limits=doc+'#page=3',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'passive','2':'input','3':'passive'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field((pnp?'VEC':'VCE')+'O '+maxVoltage+' V maximum; use the actual bias and load conditions',limits,'absolute-maximum','Voltage rating is a stress limit, not a recommended operating rail.'),collectorCurrent:field(r.currentText,limits,'absolute-maximum','Continuous current depends on temperature, duty cycle and package dissipation.'),thermalResistance:field(r.thermal[0]+' °C/W θJA reference',limits,'thermal-metric','Actual junction temperature requires the wired load and ambient conditions.'),supportingCircuitry:field(r.bypassText,doc,'application-guidance',r.bypassCondition)},supplyRails:[{pinIds:[pnp?r.supplyPins[1]:r.supplyPins[0]],groundIds:[pnp?r.supplyPins[0]:r.supplyPins[1]],minimum:0,maximum:maxVoltage,source:limits}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits:[{positiveId:pnp?r.supplyPins[1]:r.supplyPins[0],negativeId:pnp?r.supplyPins[0]:r.supplyPins[1],maximum:maxVoltage,source:limits}],unknownFields:['actual gain and base drive','load transient, SOA and thermal rise','assembly suitability'],conditions:['Generated TO-92 projection. Electrical safety depends on the base network and actual load topology.']}
 }
 function mosfetEvidence(p){
  const cfg={
   'physical:a08059010e77b0f15089':{name:'2N7000',variant:'digikey-kicad:ON Semiconductor:2N7000:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',sig:'52c96e5ffed2fcf5',runtime:'4b55016b273b7303',source:'https://www.onsemi.com/download/data-sheet/pdf/2n7000-d.pdf',revision:'2N7000/D Rev 14, February 2025; TO-92',thermal:208,vds:60,id:'200 mA',rds:'5 Ω at VGS 10 V',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},labels:{'1':'Source','2':'Gate','3':'Drain'}},
   'physical:d431c9425a6d64b0c30f':{name:'FQP30N06L',variant:'digikey-kicad:ON Semiconductor:FQP30N06L:digikey-footprints:TO-220-3',asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',sig:'c2b02d22a161f1a6',runtime:'9ee545e81d9bb28c',source:'https://www.onsemi.com/download/data-sheet/pdf/fqp30n06l-d.pdf',revision:'FQP30N06L Rev 7, November 2021; TO-220AB',thermal:62.5,vds:60,id:'32 A',rds:'35 mΩ at VGS 10 V',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},labels:{'1':'Gate','2':'Drain','3':'Source'}},
   'physical:52d76be5f5fcdfda0637':{name:'2N7000TA',variant:'digikey-kicad:ON Semiconductor:2N7000TA:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',sig:'52c96e5ffed2fcf5',runtime:'4b55016b273b7303',source:'https://www.onsemi.com/download/data-sheet/pdf/2n7000ta-d.pdf',revision:'2N7000BU/2N7000TA Rev 1, July 2023; TO-92',thermal:312.5,vds:60,id:'200 mA',rds:'5 Ω at VGS 10 V',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},labels:{'1':'Source','2':'Gate','3':'Drain'}},
   'physical:157c4e4986e8e07a03f2':{name:'BSS138-7-F',variant:'digikey-kicad:Diodes Incorporated:BSS138-7-F:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.diodes.com/datasheet/download/BSS138.pdf',revision:'DS30144 Rev. 25-2, June 2024; BSS138-7-F SOT-23',thermal:417,vds:50,gateMaximum:20,id:'200 mA',rds:'3.5 Ω at VGS 10 V',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:0e6938181c2f1dc60301':{name:'2N7002',variant:'digikey-kicad:ON Semiconductor:2N7002:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/pdf/datasheet/nds7002a-d.pdf',revision:'NDS7002A/D Rev. 1, October 2023; 2N7002 SOT-23',thermal:625,vds:60,id:'115 mA continuous; 800 mA pulsed',rds:'7.5 Ω at VGS 10 V, ID 500 mA',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:a64fa2d44daf737a9f02':{name:'2N7002-7-F',variant:'digikey-kicad:Diodes Incorporated:2N7002-7-F:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.diodes.com/_files/datasheets/2N7002.pdf',revision:'DS11303 Rev. 40-2, July 2024; 2N7002-7-F SOT-23',thermal:348,vds:60,id:'170 mA continuous; 800 mA pulsed',rds:'7.5 Ω at VGS 5 V, ID 50 mA',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:4f0311f31cc3d03d075a':{name:'2N7002LT1G',variant:'digikey-kicad:ON Semiconductor:2N7002LT1G:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/download/data-sheet/pdf/2n7002l-d.pdf',revision:'2N7002L/D Rev. 3, April 2023; 2N7002LT1G SOT-23',thermal:556,vds:60,id:'115 mA continuous; 800 mA pulsed',rds:'7.5 Ω at VGS 10 V, ID 500 mA',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:773ea9311906bfc9c778':{name:'2N7002P,215',variant:'digikey-kicad:Nexperia USA Inc.:2N7002P,215:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://assets.nexperia.com/documents/data-sheet/2N7002P.pdf',revision:'Nexperia 2N7002P Rev. 3, November 2020; SOT23',thermal:347,vds:60,id:'360 mA continuous; 1.2 A pulsed',rds:'See RDS(on) curves at the actual VGS and load current',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:c10a533eee70cc059e52':{name:'BSS138',variant:'digikey-kicad:ON Semiconductor:BSS138:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/download/data-sheet/pdf/bss138-d.pdf',revision:'BSS138/D Rev. 7, April 2024; SOT-23-3',thermal:350,vds:50,id:'220 mA continuous; 880 mA pulsed',rds:'3.5 Ω at VGS 10 V, 6.0 Ω at VGS 4.5 V',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:682b9066ec68d40682ee':{name:'BSS138LT1G',variant:'digikey-kicad:ON Semiconductor:BSS138LT1G:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf',revision:'BSS138LT1/D Rev. 4, April 2024; SOT-23-3',thermal:556,vds:50,gateMaximum:20,sourceId:'2',id:'200 mA continuous; 800 mA pulsed',rds:'3.5 Ω at VGS 5 V',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:560067dafcfae66af56f':{name:'2N7002K-T1-E3',variant:'digikey-kicad:Vishay Siliconix:2N7002K-T1-E3:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.vishay.com/docs/71333/2n7002k.pdf',revision:'Vishay document 71333, 2023; 2N7002K-T1-E3 SOT-23',thermal:350,vds:60,id:'300 mA continuous; 800 mA pulsed',rds:'2 Ω at VGS 10 V, 4 Ω at VGS 4.5 V',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:dc02b9ab569b003bbd47':{name:'BSS123',variant:'digikey-kicad:ON Semiconductor:BSS123:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/download/data-sheet/pdf/bss123-d.pdf',revision:'BSS123/D Rev. 6, April 2024; SOT-23-3',thermal:350,vds:100,id:'170 mA continuous; 680 mA pulsed',rds:'6 Ω at VGS 10 V, 10 Ω at VGS 4.5 V',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:1ba27466fbb4fcf7f5d2':{name:'FDV301N',variant:'digikey-kicad:ON Semiconductor:FDV301N:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/download/data-sheet/pdf/fdv301n-d.pdf',revision:'FDV301N/D, May 2025; SOT-23-3',thermal:357,vds:25,id:'220 mA continuous; 500 mA peak',rds:'5 Ω at VGS 2.7 V, 4 Ω at VGS 4.5 V',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:d03141569336c50ad841':{name:'FDV303N',variant:'digikey-kicad:ON Semiconductor:FDV303N:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',sig:'ddec1e45f69c45ef',runtime:'99ccdce36bad0d1d',source:'https://www.onsemi.com/download/data-sheet/pdf/fdv303n-d.pdf',revision:'FDV303N/D, May 2025; SOT-23-3',thermal:357,vds:25,id:'680 mA continuous; 2 A peak',rds:'About 0.8 Ω at VGS 4.5 V and ID 0.5 A',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},labels:{'1':'Gate','2':'Source','3':'Drain'}}
   ,'physical:e481923a54d5682a7a0b':{name:'BS170',variant:'digikey-kicad:ON Semiconductor:BS170:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',sig:'8a1c1a2de64e0b21',runtime:'5e777bd1f2f6bb27',source:'https://www.onsemi.com/pdf/datasheet/mmbf170-d.pdf',revision:'MMBF170/D Rev. 9, February 2026; BS170 TO-92',thermal:150,vds:60,id:'500 mA continuous; 1.2 A pulsed',rds:'5 Ω at VGS 10 V, ID 200 mA',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},labels:{'1':'Drain','2':'Gate','3':'Source'}}
  }[p?.id],sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!cfg||!sig||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==3||![cfg.sig,cfg.runtime].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const pins=cfg.source+'#page=2',limits=cfg.source+'#page=3',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  const sourceId=cfg.sourceId||'1',terminalVoltageLimits=[{positiveId:'3',negativeId:sourceId,maximum:cfg.vds,source:limits}]
  if(Number.isFinite(cfg.gateMaximum))terminalVoltageLimits.push({positiveId:'1',negativeId:sourceId,minimum:-cfg.gateMaximum,maximum:cfg.gateMaximum,source:limits})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits],conflicts:[],documentedLabels:cfg.labels,documentedKinds:{'1':'power_in','2':'input','3':'power_out'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,cfg.labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(cfg.labels,pins,'manufacturer-pinout'),drainSourceVoltage:field(cfg.vds+' V maximum VDS',limits,'absolute-maximum','Stress limit; switching voltage overshoot and avalanche must be evaluated separately.'),continuousDrainCurrent:field(cfg.id,limits,'absolute-maximum','Current is conditional on package temperature, duty cycle and gate drive.'),onResistance:field(cfg.rds,limits,'characterized','Specified at the datasheet gate drive and temperature; do not extrapolate to 3.3 V without evidence.'),gateDrive:field('Use the documented VGS test condition before applying RDS(on)',limits,'application-guidance','GPIO compatibility depends on the actual threshold, drive voltage and load.'),thermalResistance:field(cfg.thermal+' °C/W θJA reference',limits,'thermal-metric','Actual junction temperature requires the wired load and board cooling.'),supportingCircuitry:field('Gate resistor/pulldown and inductive-load protection may be required',cfg.source,'application-guidance','Select support components from the switching topology.')},supplyRails:[{pinIds:['3'],groundIds:['1'],minimum:0,maximum:cfg.vds,source:limits,condition:'Drain-source potential must remain below the documented VDS limit.'}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits,unknownFields:['actual VGS waveform and threshold at temperature','switching losses and SOA','body-diode current and reverse recovery','assembled thermal rise and gate-drive impedance'],conditions:['Generated '+(cfg.geometry.kind==='triangle'?'SOT-23-3':'TO-92/TO-220-3')+' projection. RDS(on) is not guaranteed at an arbitrary GPIO voltage.']}
 }
 function lm7805Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg'
  if(!sig||p?.id!=='physical:f91358d15b6516588345'||p.name!=='LM7805CT'||p.variant!=='digikey-kicad:ON Semiconductor:LM7805CT:digikey-footprints:TO-220-3'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==3||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='a5bff386de748e3a')return null
  const doc='https://www.onsemi.com/download/data-sheet/pdf/lm7805-d.pdf',pins=doc+'#page=2',limits=doc+'#page=3',thermal=doc+'#page=4',labels={'1':'Input','2':'Ground','3':'Output'},field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'power_in','2':'ground','3':'power_out'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('7–20 V recommended input for regulated 5 V output',limits,'recommended-operating','Maintain the documented input-output headroom and actual load conditions.'),outputVoltage:field('5 V nominal',limits,'characterized','Line/load regulation depends on input, load, temperature and capacitors.'),outputCurrent:field('1 A class output; thermal and dropout limits apply',limits,'recommended-operating','Do not treat the nominal current as guaranteed under every package temperature.'),dropoutVoltage:field('About 2 V at rated load',limits,'characterized','Dropout varies with current and temperature.'),thermalResistance:field('50 °C/W θJA reference for TO-220',thermal,'thermal-metric','Actual junction temperature depends on copper, heatsinking and ambient.'),supportingCircuitry:field('Input and output bypass capacitors are recommended; heatsinking may be required',doc+'#page=1','application-guidance','Use the application circuit and verify stability with the selected capacitors.')},supplyRails:[{pinIds:['1'],groundIds:['2'],minimum:7,maximum:20,source:limits,condition:'Input headroom must be available at the actual load.'}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits:[{positiveId:'1',negativeId:'2',maximum:35,source:limits}],unknownFields:['actual load current and heat-sink impedance','capacitor ESR and transient response','input source ripple and wiring drop'],conditions:['Generated TO-220-3 projection. The tab is output-connected on this package family; verify heatsink isolation.']}
 }
 function ncp1117Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/67cd1eb9748bc732cf790ea849f495a89c1b45af18175f393b97ece428f04abc.svg'
  if(!sig||p?.id!=='physical:f55ed2f2a7818e2d1419'||p.name!=='NCP1117ST33T3G'||p.variant!=='digikey-kicad:ON Semiconductor:NCP1117ST33T3G:digikey-footprints:SOT-223'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==4||!['37b357b25bc16514','ad13513562e1b0ef'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://www.onsemi.com/download/data-sheet/pdf/ncp1117-d.pdf',pins=doc+'#page=2',limits=doc+'#page=3',thermal=doc+'#page=4',labels={'1':'Ground/Adjust','2':'Output','3':'Input','4':'Output'},field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'ground','2':'power_out','3':'power_in','4':'power_out'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:4,totalPins:4,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('3.3 V fixed-output variant; input headroom and dropout must be maintained',limits,'recommended-operating','The exact output grade and actual load determine regulation margin.'),outputVoltage:field('3.3 V nominal',limits,'characterized','Line/load regulation depends on input, load, temperature and capacitors.'),outputCurrent:field('800 mA class output; thermal and dropout limits apply',limits,'recommended-operating','Current depends on package temperature and input-output differential.'),dropoutVoltage:field('About 1.2 V at rated current',limits,'characterized','Dropout varies with current and temperature.'),thermalResistance:field('62.5 °C/W θJA reference for SOT-223',thermal,'thermal-metric','Actual junction temperature depends on copper, heatsinking and ambient.'),supportingCircuitry:field('Input/output bypass capacitors and tab isolation may be required',doc+'#page=1','application-guidance','The exposed tab duplicates output; verify heatsink isolation and capacitor ESR.')},supplyRails:[{pinIds:['3'],groundIds:['1'],minimum:4.5,maximum:10,source:limits,condition:'Input headroom must be available at the actual load.'}],requiredConnections:{pinIds:['1','2','3','4'],source:pins},terminalVoltageLimits:[{positiveId:'3',negativeId:'1',maximum:20,source:limits}],unknownFields:['actual load current and heat-spreader impedance','capacitor ESR and transient response','input source ripple and wiring drop'],conditions:['Generated SOT-223 projection. Pad 4 is an output-connected tab; it is not a separate signal.']}
 }
 function evidenceFor(p){
  if(p?.id==='physical:f55ed2f2a7818e2d1419')return ncp1117Evidence(p)
  if(p?.id==='physical:f91358d15b6516588345')return lm7805Evidence(p)
  if(['physical:a08059010e77b0f15089','physical:d431c9425a6d64b0c30f','physical:52d76be5f5fcdfda0637','physical:157c4e4986e8e07a03f2','physical:0e6938181c2f1dc60301','physical:a64fa2d44daf737a9f02','physical:4f0311f31cc3d03d075a','physical:773ea9311906bfc9c778','physical:c10a533eee70cc059e52','physical:e481923a54d5682a7a0b','physical:682b9066ec68d40682ee','physical:560067dafcfae66af56f','physical:dc02b9ab569b003bbd47','physical:1ba27466fbb4fcf7f5d2','physical:d03141569336c50ad841'].includes(p?.id))return mosfetEvidence(p)
  if(['physical:bc4907d0decd17da7427','physical:e2064fadb63bf7d1fd8d'].includes(p?.id))return transistorEvidence(p)
  if(exactIcBatch[p?.id])return exactIcEvidence(p)
  if(['physical:d8680c274b94814bbd69','physical:5099401afb40a82f0b91','physical:85384ec553ab5ad6a872','physical:501e863c2210172bbec4','physical:aa05acad1d1ffb52f1c3'].includes(p?.id))return transistorEvidence(p)
  if(['physical:29da1ef1a604c8dba1b0','physical:fc497550bcdf75ce7233','physical:9ab2b7e33fede09bcccd','physical:37bfa1dbd3bd638a930e','physical:43884b83708f557667dd','physical:12069d1a7a0734dabcd5','physical:daf0a5f2b58f4a406bee','physical:90e3370461886b190316','physical:e822b6e0036eda95534c','physical:c2d20d911ce87ffc56f2','physical:bf855969a69d30780f80','physical:5ea9a0aa46de66dc20d6','physical:21095d6b51caa67db377','physical:3b8ccc7b3b598ad822b7','physical:761d67898f365455e481','physical:86d7e63c8004ee926100','physical:a40aa6ffcb06ae4161b7','physical:6433d9456572d67cd135','physical:f5c1b422dc23f0f88623','physical:f9cee6b2dea9519b2867','physical:2197054f5d2501058bea','physical:d0763e26dd01cbf4094f','physical:49cffff7e95e94813c2d','physical:22b83dd91761b1f27351','physical:125ceecfff7275133548','physical:cc7681bb5f6eac1bc6d7','physical:675b029373401d65cb03','physical:8c4e32137430947dedbd','physical:35bfd96e528f6071f364','physical:cd1b18253507cc68b1cb','physical:af315b093d4d2ae42bcd','physical:b8bab70e7a1b59615644','physical:2d7789eddf626fa36b9f','physical:9157c0ea40bf6cfba1ca','physical:f64d1198a62cc073fd9f','physical:1b5f128ca8cddf89ea7c','physical:901561b308a1f48a7003','physical:f2928d50279bd93fc0fe','physical:78256b0d7351a91117f6'].includes(p?.id))return additionalBjtEvidence(p)
  if(p?.id==='physical:063927d0af6b31884d97')return uln2003Evidence(p)
  if(p?.id==='physical:7369a43a265bb1ef1ae4')return uln2003AdrEvidence(p)
  if(p?.id==='physical:b80fc153a2354f7edf53')return uln2003StEvidence(p)
  if(sn74lvc1gConfigs[p?.id])return sn74lvc1gEvidence(p,sn74lvc1gConfigs[p.id])
  if(p?.id==='physical:b435bbc6d83d7bc6d1da')return sn74lvc1g123Evidence(p)
  if(p?.id==='physical:a644512851dd9c3764f7')return tlv700Evidence(p)
  if(p?.id==='physical:4b01d2f4a8d4e8855cbd')return mcp1700Evidence(p)
  if(p?.id==='physical:a576fdd4c90b08c1aaf5')return mcp1700ToAliasEvidence(p)
  if(p?.id==='physical:8896cf2d68a16ce2f49d')return mcp1700SotEvidence(p)
  if(p?.id==='physical:8cc39207eb83455905b6'){
   const e=mcp1700SotEvidence({...p,id:'physical:8896cf2d68a16ce2f49d',name:'MCP1700T-3302E/TT',variant:'digikey-kicad:Microchip Technology:MCP1700T-3302E/TT:digikey-footprints:SOT-23-3'})
   if(e){e.identity=p.name;e.variant=p.variant;e.conditions=['Generated SOT-23-3 projection. Digi-Key -ND is a supplier ordering alias for MCP1700T-3302E/TT; electrical limits remain bound to Microchip DS20001826F.']}
   return e
  }
  if(p?.id==='physical:28138ad7461964b6b98b')return ld1117Evidence(p)
  if(p?.id==='physical:0c8910cd50c5bfc866ea')return oneN4007Evidence(p)
  if(p?.id==='physical:ee988f1a0f8c5de33912')return lm741Evidence(p)
  if(p?.id==='physical:63a22ee2222f8936f874')return tlv62569Evidence(p)
  if(p?.id==='physical:4e4378813ed654563017')return mcp3008Evidence(p)
  if(p?.id==='physical:d147988509476712b1de')return mcp3008NdEvidence(p)
  if(['physical:eee63060353eed50ce6f','physical:6d16244b56e70c9ba805'].includes(p?.id))return mcp600NdEvidence(p)
  if(['physical:b74074c1a7a3c257b77c','physical:8c490636e8176dc4f481'].includes(p?.id))return mcp6001Evidence(p)
  const atmegaNdBase={
   'physical:8467c74be5301fc08169':'physical:00dfd09769e40a47ad8e',
   'physical:077bec71546c635c15d5':'physical:00dfd09769e40a47ad8e',
   'physical:5e5cf3cee34c9439c4ed':'physical:c9d286f532d20b820760',
   'physical:de020210f215c06562ac':'physical:d4830455fe537033ec91',
   'physical:78b61d953de5bed3d6c1':'physical:4f17387e6427cf2fe4f5'
  }[p?.id]
  if(atmegaNdBase)return atmegaNdEvidence(p,atmegaNdBase)
  if(fastDiodeBatch[p?.id])return fastDiodeEvidence(p)
  if(rectifierBatch[p?.id])return rectifierEvidence(p)
  if(axialDiodes[p?.id])return axialDiodeEvidence(p)
  if(instrumentation[p?.id])return instrumentationEvidence(p)
  if(microchipAmps[p?.id])return microchipAmpEvidence(p)
  if(p?.id==='physical:b8a2b42ef4d1b6b07f3a')return dcyrRegulatorEvidence(p)
  if(onsemiDipDevices[p?.id])return onsemiDipEvidence(p)
  if(['physical:2a5a80e113d5e4b4ba3e','physical:94801988b058dc6993e9'].includes(p?.id))return onsemiDualAmplifierEvidence(p)
  if(stAnalog[p?.id])return stAnalogEvidence(p)
  if(fetAmplifiers[p?.id])return fetAmplifierEvidence(p)
  if(['physical:694ca40e4e81542fa25e','physical:7f611698f36b5e5a2f1e'].includes(p?.id))return cmosNandEvidence(p)
  if(sequentialLogic[p?.id])return sequentialEvidence(p)
  if(['physical:654e9334071f1139d6e7','physical:5fa343bb2965478a404f','physical:9bfaf587a80d6dfa8861'].includes(p?.id))return adjustableRegulatorEvidence(p)
  if(p?.id==='physical:ffdb58865877848c2df2')return shuntReferenceEvidence(p)
  if(p?.id==='physical:9e4b3868c477ff09e801')return tl431To92Evidence(p)
  if(p?.id==='physical:7323cdb9efc52ae91eb2')return tl431NexperiaEvidence(p)
  if(comparators[p?.id])return comparatorEvidence(p)
  if(p?.id==='physical:80a8d1584da038b0e9e9')return l293dEvidence(p)
  if(trinamic[p?.id])return trinamicEvidence(p)
  if(quadAmplifiers[p?.id])return quadAmplifierEvidence(p)
  if(logicAndRegulator[p?.id])return logicOrRegulatorEvidence(p)
  if(otherDevices[p?.id])return otherEvidence(p)
  const binding=bindings[p?.id]
  const names=binding?.names||(binding?.package==='DIP'?dip:tqfp)
  if(!binding||String(p.name).toUpperCase()!==(binding.name||'ATMEGA328P-AU')||p.variant!==binding.variant||
   p.assetStatus!=='generated-package'||p.asset!==binding.asset||p.pads?.length!==names.length)return null
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!signature||signature(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==binding.signature)return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]))
  if(byNumber.size!==names.length||names.some((name,i)=>!String(byNumber.get(String(i+1))?.label||'').split(/[^A-Z0-9]+/i).includes(name)))return null
  const ids=numbers=>numbers.map(n=>byNumber.get(String(n)).id)
  const pinAlternate=binding?.alternate||alternate
  const pinFunctions=Object.fromEntries(names.map((name,i)=>{
   const functionName=binding?.alternate?pinAlternate[i+1]:alternate[tqfp.indexOf(name)+1]
   return [byNumber.get(String(i+1)).id,name+(functionName?' · '+functionName:'')]
  }))
  const numbers=label=>names.flatMap((name,i)=>name===label?[i+1]:[])
  const vcc=numbers('VCC'),grounds=numbers('GND'),avcc=numbers('AVCC')[0]
  const adc=names.flatMap((name,i)=>/^(PC[0-5]|ADC[67])$/.test(name)?[i+1]:[])
  const deviceSource=binding?.source||source
  const pinSource=deviceSource+'#page=12',powerSource=deviceSource+'#page=2',adcSource=deviceSource+'#page=246'
  return {identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,powerSource,deviceSource+'#page=308',adcSource],status:'partial',conflicts:[],
   fields:{packagePinout:{value:names.length+' of '+names.length+' '+(binding.package||'TQFP')+' pin numbers and names match the manufacturer pinout',source:pinSource},
    pinFunctions:{value:pinFunctions,source:pinSource},
    supplyGuidance:{value:'1.8–5.5 V, subject to clock frequency',source:powerSource,ratingType:'recommended-operating'},
    speedGrades:{value:'Up to 4 MHz at 1.8 V; 10 MHz at 2.7 V; 20 MHz at 4.5 V',source:powerSource,condition:'Each voltage is the lower bound of its speed grade.'},
    supplyAbsolute:{value:'6.0 V maximum',source:deviceSource+'#page=308',ratingType:'absolute-maximum',condition:'Stress limit only; recommended operation ends at 5.5 V.'},
    ambientRange:{value:'−40 to 85 °C',source:deviceSource+'#page=2',ratingType:'recommended-operating'},
    interfaces:{value:['USART','SPI','I²C-compatible TWI','ADC','PWM'],source:powerSource},
    supportingCircuitry:{value:'Connect AVCC to VCC through a suitable filter when using the ADC; decouple AREF when appropriate.',source:adcSource,
     condition:'External AREF voltage and internal reference selection must not be shorted together.'},
    ioCurrentAbsolute:{value:'40 mA per I/O; 200 mA at VCC/GND pins',source:deviceSource+'#page=308',ratingType:'absolute-maximum',condition:'Stress limits only. Port-group and output voltage conditions also apply.'},
    adcReference:{value:'ADC conversion range depends on the selected reference',source:adcSource}},
   supplyRails:[{pinIds:ids(vcc),groundIds:ids(grounds),minimum:1.8,maximum:5.5,source:powerSource},
    {pinIds:ids([avcc]),groundIds:ids(grounds),minimum:1.8,maximum:5.5,source:adcSource}],
   requiredConnections:{pinIds:ids([...vcc,...grounds,avcc]),source:adcSource},
   railRelations:[{leftIds:ids(vcc),rightIds:ids([avcc]),maximumDifferenceV:0.3,source:adcSource}],
   clockGuidance:{supplyIds:ids(vcc),groundIds:ids(grounds),source:powerSource,
    grades:[{minimumV:1.8,maximumHz:4000000},{minimumV:2.7,maximumHz:10000000},
     {minimumV:4.5,maximumHz:20000000}],maximumV:5.5},
   adcInputs:{pinIds:ids(adc),supplyId:ids([avcc])[0],absoluteSupplyId:ids(vcc)[0],groundId:ids(grounds)[0],
    operatingMinOffset:0,operatingMaxOffset:0,absoluteMinOffset:-0.5,absoluteMaxOffset:0.5,source:adcSource},
   packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:names.length,totalPins:names.length,signature:binding.signature},
   unknownFields:['land-pattern manufacturing validation','complete thermal model','actual clock configuration','total application current'],
   conditions:['Generated KiCad package projection. Verify land pattern and board wiring separately.']}
 }
 function shuntReferenceEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p.name!=='TL431AIDBZR'||p.variant!=='digikey-kicad:Texas Instruments:TL431AIDBZR:digikey-footprints:SOT-23-3'||
   p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg'||
   !sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='8c08c98479d97610'||
   ['K','REF','A'].some((label,i)=>p.pads.find(q=>q.id===String(i+1))?.label!==label))return null
  const doc='https://www.ti.com/lit/ds/symlink/tl431.pdf',pins=doc+'#page=4',limits=doc+'#page=5'
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,doc+'#page=10',doc+'#page=62'],
   status:'partial',conflicts:[],packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:'8c08c98479d97610'},
   fields:{pinFunctions:field({'1':'Cathode','2':'Reference','3':'Anode'},pins,'manufacturer-pinout'),
    referenceVoltage:field('2.470–2.520 V at 25 °C',doc+'#page=10','characterized-range','A grade; VKA = Vref, IKA = 10 mA.'),
    cathodeCurrent:field('1–100 mA',limits,'recommended-operating','Continuous cathode current; thermal limits also apply.'),
    cathodeAbsolute:field('37 V, −100 to 150 mA',limits,'absolute-maximum','Stress limits only.'),
    ambientRange:field('−40 to 85 °C',limits,'recommended-operating','I temperature grade.'),
    thermalResistance:field('206 °C/W θJA; 76 °C/W θJC(top)',limits,'thermal-metric','DBZ reference metrics; actual cooling varies.'),
    supportingCircuitry:field('Series current limiting and feedback for adjustable shunt operation',doc+'#page=23','application-guidance',
     'Size the series resistor for supply, load and cathode current. Check capacitive-load stability.')},
   terminalVoltageLimits:[{positiveId:'1',negativeId:'3',maximum:37,source:limits}],
   shuntReference:{cathodeId:'1',anodeId:'3',referenceId:'2',maximumOperatingV:36,
    minimumCathodeA:.001,maximumCathodeA:.1,source:limits},
   unknownFields:['physical lead overlap and assembly suitability','actual cathode current and thermal conditions','feedback and stability under load'],
   conditions:['Package pinout is documented. Physical lead overlap has not been independently verified.']}
 }
 function tl431To92Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg'
  if(!sig||p?.id!=='physical:9e4b3868c477ff09e801'||p.name!=='TL431CLPM'||p.variant!=='digikey-kicad:Texas Instruments:TL431CLPM:digikey-footprints:TO-92-3_Formed_Leads'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==3||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='09c0a50799127d45')return null
  const doc='https://www.ti.com/lit/ds/symlink/tl431.pdf',pins=doc+'#page=4',limits=doc+'#page=5',labels={'1':'REF','2':'A','3':'K'},field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,doc+'#page=23'],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'input','2':'ground','3':'power'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('2.5–36 V cathode/reference operating range',limits,'recommended-operating','Actual cathode current and power dissipation must remain within the selected grade limits.',{minimum:2.5,maximum:36,unit:'V'}),supplyAbsolute:field('37 V cathode voltage; 150 mA cathode current',limits,'absolute-maximum','Stress limits only.'),referenceVoltage:field('2.495 V nominal reference',limits,'characterized-range','Reference accuracy depends on cathode current, temperature and grade.'),cathodeCurrent:field('1–100 mA recommended cathode current',limits,'recommended-operating','Use a current-limiting network and calculate actual power dissipation.'),thermalResistance:field('TO-92 thermal reference',doc+'#page=5','thermal-metric','Actual board cooling and ambient conditions determine junction temperature.'),interfaces:field(['Adjustable precision shunt reference'],pins,'manufacturer-interface'),supportingCircuitry:field('Series current limiting and feedback resistors are required; assess capacitive-load stability.',doc+'#page=23','application-guidance')},supplyRails:[{pinIds:['3'],groundIds:['2'],minimum:2.5,maximum:36,source:limits}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits:[{positiveId:'3',negativeId:'2',maximum:37,source:limits}],unknownFields:['actual cathode current and power','reference divider values','assembled-board thermal rise'],conditions:['Generated TO-92 formed-lead projection; shunt-reference safety depends on the wired current-limiting and feedback network.']}
 }
 function sn74lvc1g123Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/259c5185246e343b07ec88b0528a3fe127904e7efbc0c2cb7233ef1fdbfb591c.svg',labels={'1':'~A','2':'B','3':'~CLR','4':'GND','5':'Q','6':'Cext','7':'Rext/Cext','8':'VCC'}
  if(!sig||p?.id!=='physical:b435bbc6d83d7bc6d1da'||p.name!=='SN74LVC1G123DCTR'||p.variant!=='digikey-kicad:Texas Instruments:SN74LVC1G123DCTR:digikey-footprints:MSOP-8_W2.80mm'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==8||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='8e45e1ff2bf11961')return null
  const doc='https://www.ti.com/lit/ds/symlink/sn74lvc1g123.pdf',pins=doc+'#page=4',limits=doc+'#page=5',field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,doc+'#page=10'],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'input','2':'input','3':'input','4':'ground','5':'output','6':'passive','7':'passive','8':'power'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:8,totalPins:8,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('1.65–5.5 V',limits,'recommended-operating','Trigger thresholds and pulse timing depend on VCC and temperature.',{minimum:1.65,maximum:5.5,unit:'V'}),supplyAbsolute:field('6.5 V maximum VCC',limits,'absolute-maximum','Stress limit only.'),inputVoltage:field('−0.5 V to VCC + 0.5 V',limits,'absolute-maximum','Clamp-current limits apply.'),outputCurrent:field('±24 mA class output drive; ±50 mA pin stress limit',limits,'characterized-range','Actual output drive depends on VCC, temperature and load.'),interfaces:field(['Retriggerable monostable multivibrator'],pins,'manufacturer-interface'),timingNetwork:field('External Rext/Cext network sets pulse width; component tolerances and leakage affect timing.',doc+'#page=10','application-guidance','Do not treat Cext/Rext pins as digital GPIO.'),supportingCircuitry:field('Use the documented Rext/Cext timing network and local VCC bypass.',doc+'#page=10','application-guidance')},supplyRails:[{pinIds:['8'],groundIds:['4'],minimum:1.65,maximum:5.5,source:limits}],requiredConnections:{pinIds:Object.keys(labels),source:pins},terminalVoltageLimits:[{positiveId:'8',negativeId:'4',maximum:6.5,source:limits}],unknownFields:['actual pulse width and tolerance stack','input edge rate and retrigger timing','assembled-board thermal rise'],conditions:['Generated MSOP-8 projection; timing-network behavior remains topology-dependent.']}
 }
 function sn74lvc1gEvidence(p,cfg){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(!cfg||!sig||p?.id!==cfg.id||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==5||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==cfg.signature)return null
  const doc=cfg.source,pins=doc+'#page=4',limits=doc+'#page=5',labels=cfg.labels,field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,doc+'#page=10'],conflicts:[],documentedLabels:labels,documentedKinds:Object.fromEntries(Object.keys(labels).map(k=>[k,labels[k]==='GND'?'ground':labels[k]==='VCC'?'power':labels[k]==='Y'?'output':'input'])),packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:5,totalPins:5,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('1.65–5.5 V',limits,'recommended-operating','Input thresholds and output drive depend on VCC and temperature.',{minimum:1.65,maximum:5.5,unit:'V'}),supplyAbsolute:field('6.5 V maximum VCC',limits,'absolute-maximum','Stress limit only.'),inputVoltage:field('−0.5 V to VCC + 0.5 V',limits,'absolute-maximum','Clamp-current limits and powered/unpowered operation must be checked separately.'),outputCurrent:field('±24 mA class output drive at 3.3 V; ±50 mA pin stress limit',limits,'characterized-range','Actual drive depends on VCC, temperature and load.'),interfaces:field([cfg.interface],pins,'manufacturer-interface'),supportingCircuitry:field(cfg.support,doc+'#page=10','application-guidance','Use the documented support network and verify the actual topology.')},supplyRails:[{pinIds:['5'],groundIds:['3'],minimum:1.65,maximum:5.5,source:limits}],requiredConnections:{pinIds:['1','2','3','4','5'],source:pins},terminalVoltageLimits:[{positiveId:'5',negativeId:'3',maximum:6.5,source:limits}],unknownFields:['actual input threshold at the selected VCC','output edge rate and load capacitance','assembled-board thermal rise'],conditions:['Generated SOT-23-5 projection; verify logic thresholds, pull-up requirements and powered/unpowered behavior in the actual topology.']}
 }
 function uln2003StEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/6c650c41192175bcdc55c8cc7e61d3ac5ecf5c21c21f988cb3b952a6e14a01c0.svg',labels={'1':'IN1','2':'IN2','3':'IN3','4':'IN4','5':'IN5','6':'IN6','7':'IN7','8':'GND','9':'COM','10':'OUT7','11':'OUT6','12':'OUT5','13':'OUT4','14':'OUT3','15':'OUT2','16':'OUT1'}
  if(!sig||p?.id!=='physical:b80fc153a2354f7edf53'||p.name!=='ULN2003D1013TR'||p.variant!=='digikey-kicad:STMicroelectronics:ULN2003D1013TR:digikey-footprints:SOIC-16_W3.90mm'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==16||!['c867dd41be7e45f3','e7b3f335f94d0f33'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://www.st.com/resource/en/datasheet/uln2003.pdf',pins=doc+'#page=3',limits=doc+'#page=4',thermal=doc+'#page=5',field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal],conflicts:[],documentedLabels:labels,documentedKinds:Object.fromEntries(Object.keys(labels).map(k=>[k,k==='8'?'ground':(k==='9'?'power_input':Number(k)>=10?'output':'input')])),packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:16,totalPins:16,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('4.75–5.25 V recommended logic supply; outputs switch external loads',limits,'recommended-operating','Input thresholds and output current depend on supply, temperature and load.'),supplyAbsolute:field('7 V maximum VCC; input −0.5 to 30 V; output −0.5 to 50 V',limits,'absolute-maximum','Stress limits only; COM must match the inductive-load clamp arrangement.'),outputCurrent:field('500 mA peak per channel; package total and duty-cycle thermal derating apply',limits,'absolute-maximum','Actual current is limited by voltage drop and package thermal conditions.'),thermalResistance:field('95 °C/W θJA reference for SOIC',thermal,'thermal-metric','Actual copper, ambient and simultaneous-channel use determine junction temperature.'),interfaces:field(['Seven-channel open-collector Darlington sink driver'],pins,'manufacturer-interface'),supportingCircuitry:field('COM connects to the load-supply clamp for inductive loads; add supply bypass.',doc+'#page=1','application-guidance','COM is not a logic ground.')},supplyRails:[{pinIds:['9'],groundIds:['8'],minimum:4.75,maximum:5.25,source:limits}],requiredConnections:{pinIds:Object.keys(labels),source:pins},terminalVoltageLimits:[{positiveId:'9',negativeId:'8',maximum:7,source:limits}],unknownFields:['actual load waveform and duty cycle','simultaneous channel thermal rise','board copper and package cooling','whether COM clamp is required'],conditions:['Generated SOIC-16 projection; each channel is an open-collector Darlington sink and cannot source a load.']}
 }
 function tl431NexperiaEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg'
  if(!sig||p?.id!=='physical:7323cdb9efc52ae91eb2'||p.name!=='TL431AQDBZR,215'||p.variant!=='digikey-kicad:Nexperia USA Inc.:TL431AQDBZR,215:digikey-footprints:SOT-23-3'||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==3||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='8c08c98479d97610')return null
  const doc='https://assets.nexperia.com/documents/data-sheet/TL431.pdf',pins=doc+'#page=4',limits=doc+'#page=5',labels={'1':'K','2':'REF','3':'A'},field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits],conflicts:[],documentedLabels:labels,documentedKinds:{'1':'power','2':'input','3':'ground'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('2.5–36 V cathode/reference operating range',limits,'recommended-operating','Actual cathode current and dissipation must remain within grade limits.',{minimum:2.5,maximum:36,unit:'V'}),supplyAbsolute:field('37 V cathode voltage; 150 mA cathode current',limits,'absolute-maximum','Stress limits only.'),referenceVoltage:field('2.495 V nominal reference',limits,'characterized-range','Reference accuracy depends on cathode current and temperature.'),cathodeCurrent:field('1–100 mA recommended cathode current',limits,'recommended-operating','Use a current-limiting network and calculate actual power.'),thermalResistance:field('SOT-23 thermal reference',limits,'thermal-metric','Actual board cooling determines junction temperature.'),interfaces:field(['Adjustable precision shunt reference'],pins,'manufacturer-interface'),supportingCircuitry:field('Series current limiting and feedback resistors are required.',doc+'#page=18','application-guidance')},supplyRails:[{pinIds:['1'],groundIds:['3'],minimum:2.5,maximum:36,source:limits}],requiredConnections:{pinIds:['1','2','3'],source:pins},terminalVoltageLimits:[{positiveId:'1',negativeId:'3',maximum:37,source:limits}],unknownFields:['actual cathode current and power','reference divider and stability','assembled-board thermal rise'],conditions:['Generated SOT-23-3 projection; Nexperia orderable pinout and limits remain source-bound to the family datasheet.']}
 }
 function adjustableRegulatorEvidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset='/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg'
  const onsemi=p.id==='physical:5fa343bb2965478a404f'||p.id==='physical:9bfaf587a80d6dfa8861'
  const name=p.id==='physical:9bfaf587a80d6dfa8861'?'LM317TG':'LM317T'
  const vendor=onsemi?'ON Semiconductor':'STMicroelectronics'
  if(p.name!==name||p.variant!=='digikey-kicad:'+vendor+':'+name+':digikey-footprints:TO-220-3'||
   p.asset!==asset||p.assetStatus!=='generated-package'||!sig||
   sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='65cf1e5610cf672c'||
   ['ADJ','OUT','IN'].some((label,i)=>p.pads.find(q=>q.id===String(i+1))?.label!==label))return null
  const doc=onsemi?(name==='LM317TG'?'https://www.onsemi.com/pub/Collateral/LM317-D.PDF':'https://www.onsemi.com/pdf/datasheet/lm317t-d.pdf'):
   'https://www.st.com/resource/en/datasheet/lm217.pdf'
  const pins=doc+'#page='+(name==='LM317TG'?2:onsemi?1:2),limits=doc+'#page='+(name==='LM317TG'?3:onsemi?3:6),absolute=doc+'#page='+(name==='LM317TG'?3:onsemi?2:3)
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',source:pins,sources:[pins,limits,absolute,doc+'#page=10'],
   status:'partial',conflicts:[],packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:3,totalPins:3,signature:'65cf1e5610cf672c'},
   fields:{pinFunctions:field({'1':'Adjust','2':'Output and metal tab','3':'Input'},pins,'manufacturer-pinout'),
    operatingVoltage:field('1.2–37 V adjustable output',doc+'#page=1','application-range','Requires external setting resistors and sufficient headroom.'),
    supplyAbsolute:field('40 V maximum input-to-output differential',absolute,'absolute-maximum','The device floats; this is not an input-to-ground rating.'),
    referenceVoltage:field('1.2–1.3 V output to adjust',limits,'characterized-range',onsemi?'VI−VO = 3–40 V, IO = 10 mA to IMAX, PD ≤ PMAX.':'VI−VO = 2.5–40 V, IO = 10 mA to IMAX, PD ≤ PMAX.',{minimum:1.2,maximum:1.3,unit:'V'}),
    currentGuidance:field('1.5 A at VI−VO ≤ 15 V and PD < PMAX',limits,'characterized-range','Available current depends on differential voltage and cooling.'),
    thermalResistance:field((onsemi?(name==='LM317TG'?65:80):50)+' °C/W θJA; 5 °C/W θJC',absolute,'thermal-metric','TO-220 reference metrics; actual cooling varies.'),
    supportingCircuitry:field('Two output-setting resistors in voltage-regulator mode',doc+'#page='+(onsemi?(name==='LM317TG'?9:9):10),'application-guidance',
     'R1 connects OUT to ADJ; R2 connects ADJ to the return. Bypass and protection depend on the circuit.')},
   requiredConnections:{pinIds:['1','2','3'],source:pins},
   terminalVoltageLimits:[{positiveId:'3',negativeId:'2',maximum:40,source:absolute}],
   adjustableRegulator:{inputId:'3',outputId:'2',adjustId:'1',referenceMinimum:1.2,referenceMaximum:1.3,
    minimumCharacterizedHeadroom:onsemi?3:2.5,source:limits,absoluteSource:absolute},
   unknownFields:['actual output load and cooling','feedback network and operating mode','assembled board suitability'],
   conditions:['TO-220 metal tab is electrically connected to OUT. Current-regulator operation is also possible.']}
 }
 // TI example land patterns are reference layouts, not mandatory dimensions.
 // Measurements of these exact assets are replayed by the audit tool.
 const landPatterns={
  'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de':{
   package:'D0008A',count:8,pitch:1.27,rowSpacing:4.9,padAlongRow:.6,padAcrossRow:2,
   reference:{pitch:1.27,rowSpacing:5.4,padAlongRow:.6,padAcrossRow:1.55}},
  '25f440447634a6f2bc6a595a49ce136f5ca546e058daec823ba68b62d01df1bd':{
   package:'D0014A',count:14,pitch:1.27,rowSpacing:5.4,padAlongRow:.55,padAcrossRow:1.5,
   reference:{pitch:1.27,rowSpacing:5.4,padAlongRow:.6,padAcrossRow:1.55}}
 }
 const landSources={
  LM2903DR:'https://www.ti.com/lit/ds/symlink/lm2903.pdf#page=44',
  LM339ADR:'https://www.ti.com/lit/ds/symlink/lm339a.pdf#page=38',
  LM358DR:'https://www.ti.com/lit/ds/symlink/lm358.pdf#page=55',
  NE555DR:'https://www.ti.com/lit/ds/symlink/ne555.pdf#page=29',
  LM324ADR:'https://www.ti.com/lit/ds/symlink/lm324.pdf#page=50'
 }
 function compareLandPattern(pattern){
  const keys=['pitch','rowSpacing','padAlongRow','padAcrossRow']
  if(!pattern?.reference||keys.some(k=>!Number.isFinite(pattern[k])||!Number.isFinite(pattern.reference[k])))return null
  const deltas=Object.fromEntries(keys.map(k=>[k,+(pattern[k]-pattern.reference[k]).toFixed(4)]))
  return {scope:'manufacturer-example-land-pattern-comparison',package:pattern.package,deltasMm:deltas,
   matchesExample:keys.every(k=>Math.abs(deltas[k])<1e-4)}
 }

 // Manufacturer-profile reviews describe the orderable device and its generated
 // package projection. They do not certify a particular assembled circuit.
 const manufacturerReviews={
  'physical:682b9066ec68d40682ee':{
   name:'BSS138LT1G',variant:'digikey-kicad:ON Semiconductor:BSS138LT1G:digikey-footprints:SOT-23-3',
   asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',
   signature:'ddec1e45f69c45ef',manufacturerHost:'www.onsemi.com',source:'https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf',
   revision:'BSS138LT1/D Rev 15, September 2026; orderable BSS138LT1G, SOT-23',
   thermal:[556],thermalPage:1,functionPage:1,functionText:'N-channel enhancement MOSFET',currentField:'currentGuidance',currentPage:1,
   currentText:'200 mA continuous at TA = 25 °C; 800 mA pulsed for pulses ≤ 10 µs. Both are stress limits.',
   supplyPins:['1','2'],support:[],supportField:'supportingCircuitry',bypassText:'Gate bias and protection depend on the circuit and drive conditions',
   bypassCondition:'Assess gate drive, load transients and protection for the actual application.',
   bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf#page=2',
   geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3,
    leadEnvelope:{span:[2.1,2.64],length:[.3,.55],width:[.37,.5],
     source:'https://www.onsemi.com/download/package-drawing/pdf/318-08.pdf'}},
   checks:{
    identity:{section:'Ordering information',detail:'BSS138LT1G, SOT-23, case 318 style 21'},
    revision:{section:'Document revision',detail:'BSS138LT1/D Rev 15, September 2026'},
    artwork:{section:'Case 318, issue AU',detail:'Generated land projection; centered lead overlap checked against onsemi drawing'},
    pinout:{section:'Page 1, style 21',detail:'Pin 1 gate, pin 2 source, pin 3 drain'},
    operatingLimits:{section:'Electrical characteristics',detail:'On resistance depends on gate voltage and drain current; threshold is not a drive recommendation'},
    absoluteLimits:{section:'Maximum ratings',detail:'50 V drain-source, ±20 V gate-source, 150 °C junction; stress limits only'},
    current:{section:'Maximum ratings and safe operating area',detail:'200 mA continuous at 25 °C, 800 mA pulsed ≤ 10 µs; check derating and SOA'},
    thermal:{section:'Maximum ratings, thermal resistance',detail:'RθJA 556 °C/W and 225 mW at 25 °C under datasheet conditions'},
    interfaces:{section:'Page 1, device symbol',detail:'Gate, drain and source; no digital interface'},
    supportingCircuitry:{section:'Application-dependent gate drive',detail:'Gate bias, transient protection and load suppression depend on the circuit'}
   }
  },
  'physical:571bdb2d54b03a5749f6':{
   name:'L7805CV',variant:'digikey-kicad:STMicroelectronics:L7805CV:digikey-footprints:TO-220-3',
   asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',
   signature:'a5bff386de748e3a',manufacturerHost:'www.st.com',source:'https://www.st.com/resource/en/datasheet/l78.pdf',
   revision:'DS0422 Rev 38, February 2025; orderable L7805CV, TO-220',
   thermal:[50,5],thermalMetric:'θJC',thermalPage:4,functionText:'Fixed 5 V positive linear regulator',
   currentText:'Output up to 1.5 A with adequate heat sinking; current limiting is internal',currentPage:1,currentField:'currentGuidance',
   supplyPins:['1','2'],bypassSource:'https://www.st.com/resource/en/datasheet/l78.pdf#page=22',
   bypassText:'Input bypass 0.33 µF or larger when required; 0.1 µF output in test circuits',
   bypassCondition:'Place the input bypass close to the regulator when supply wiring or load conditions require it.',
   support:[{kind:'decoupling-capacitor',classification:'recommended',value:'330 nF',requiredPads:['1','2'],nonpolar:true,
    specification:'Input bypass near regulator when supply wiring or load conditions require it'},
    {kind:'decoupling-capacitor',classification:'recommended',value:'100 nF',requiredPads:['3','2'],nonpolar:true,
     specification:'Output bypass shown in test circuits'}],
   geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},
   checks:{
    identity:{section:'Ordering information',detail:'L7805CV, TO-220, 5 V version'},
    revision:{section:'Revision history',detail:'DS0422 Rev 38, February 2025'},
    artwork:{section:'Sections 2 and 8, TO-220 outline',detail:'Generated footprint projection; 2.54 mm nominal pitch within drawing limits'},
    pinout:{section:'Section 2, pin configuration',detail:'Pin 1 input, pin 2 ground, pin 3 output'},
    operatingLimits:{section:'Table 10, L7805C characteristics',detail:'4.75–5.25 V at 5 mA–1 A and 7–18 V input'},
    absoluteLimits:{section:'Table 1, absolute maximum ratings',detail:'35 V input stress limit; junction operating range 0–125 °C'},
    current:{section:'Features and Table 10',detail:'Output current depends on heat sinking; 1 A regulation characterized'},
    thermal:{section:'Table 2, thermal data',detail:'TO-220 RθJA 50 °C/W and RθJC 5 °C/W; actual cooling varies'},
    interfaces:{section:'Section 2, pin configuration',detail:'Three-terminal fixed linear regulator'},
    supportingCircuitry:{section:'Figure 4 and Section 6',detail:'Input bypass depends on wiring and load; output capacitor shown in test circuit'}
   }
  },
  'physical:2175694b7550da13504c':{
   name:'LM324AN',variant:'digikey-kicad:Texas Instruments:LM324AN:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'7fc6c5be699d4876',runtimeSignature:'6ab882de7b4faaac',manufacturerHost:'www.ti.com',
   source:'https://www.ti.com/lit/ds/symlink/lm324.pdf',revision:'SLOS066AE, September 2025; orderable LM324AN, PDIP-14',
   thermal:[83.5,62],functionText:'Four operational amplifiers',currentText:'Output short-circuit duration is conditional on one amplifier, TA ≤ 25 °C and VCC ≤ 15 V',
   supplyPins:['4','11'],bypassSource:'https://www.ti.com/lit/ds/symlink/lm324.pdf#page=26',
   bypassCondition:'For single supply, bypass VCC+ to ground. Split supplies require bypassing each rail to ground.',
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'LM324AN, N PDIP-14; excludes LM324B'},
    revision:{section:'Document revision history',detail:'SLOS066AE; document revision, not a silicon lot revision'},
    artwork:{section:'Mechanical data, N (PDIP-14)',detail:'Generated package projection; nominal pitch and row spacing checked against TI drawing'},
    pinout:{section:'Section 5, Table 5-1',detail:'All 14 pin functions match; VCC− is the negative supply'},
    operatingLimits:{section:'Section 6.3, recommended operating conditions',detail:'3–30 V, 0–70 °C; common mode VCC− to VCC+ − 2 V'},
    absoluteLimits:{section:'Section 6.1, absolute maximum ratings',detail:'32 V supply, ±32 V differential input, 150 °C junction; stress limits only'},
    current:{section:'Sections 6.1 and 6.5, output characteristics',detail:'Short-circuit conditions are not a continuous output current rating'},
    thermal:{section:'Section 6.4, thermal information',detail:'PDIP RθJA 83.5 °C/W, RθJC(top) 62.0 °C/W; actual cooling varies'},
    interfaces:{section:'Section 5, pin functions',detail:'Four independent amplifiers with positive and negative inputs'},
    supportingCircuitry:{section:'Section 9.4, power supply recommendations',detail:'0.1 µF local bypass recommended; feedback and compensation depend on the circuit'}
   }
  },
  'physical:bd0aa1b8cce05bb495cc':{
   name:'LM358P',variant:'digikey-kicad:Texas Instruments:LM358P:digikey-footprints:DIP-8_W7.62mm',
   asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',
   signature:'3f9741ac8970e186',runtimeSignature:'cc769ee3b42c3837',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/lm358.pdf',
   revision:'SLOS068AB, October 2024; orderable LM358P, PDIP-8',
   thermal:[80.9,70.4],functionText:'Two operational amplifiers',bypassSource:'https://www.ti.com/lit/ds/symlink/lm358.pdf#page=28',
   bypassCondition:'For single supply, bypass V+ to ground. Split supplies require bypassing each rail to ground.',
   currentText:'Output short-circuit duration is conditional on one amplifier, TA ≤ 25 °C and VS ≤ 15 V; output-to-supply shorts can destroy the device',supplyPins:['8','4'],
   geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'LM358P, P PDIP-8; excludes LM358B'},
    revision:{section:'Document revision history',detail:'SLOS068AB; document revision, not a silicon lot revision'},
    artwork:{section:'Mechanical data, P (PDIP-8)',detail:'Generated package projection; nominal pitch and row spacing checked against TI drawing'},
    pinout:{section:'Section 4, Table 4-1',detail:'All eight pin functions match; V− is the negative supply, not necessarily ground'},
    operatingLimits:{section:'Section 5.3, recommended operating conditions',detail:'LM358: 3–30 V supply difference, 0–70 °C; common mode V− to V+ − 2 V'},
    absoluteLimits:{section:'Section 5.1, absolute maximum ratings',detail:'32 V supply difference and ±32 V differential input, 150 °C junction; stress limits only'},
    current:{section:'Sections 5.1 and 5.6, output characteristics',detail:'Short-circuit conditions are not a continuous output current rating'},
    thermal:{section:'Section 5.4, thermal information',detail:'PDIP RθJA 80.9 °C/W, RθJC(top) 70.4 °C/W; actual cooling varies'},
    interfaces:{section:'Section 4, pin functions',detail:'Two independent amplifiers with positive and negative inputs'},
    supportingCircuitry:{section:'Power supply recommendations',detail:'Local supply bypass recommended; feedback and compensation depend on the circuit'}
   }
  },
  'physical:02734db0489704292b37':{
   name:'SN74HC08N',variant:'digikey-kicad:Texas Instruments:SN74HC08N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'4e5ae6f4c5f7d0e6',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/sn74hc08.pdf',
   revision:'SCLS081J, February 2025; orderable SN74HC08N, PDIP-14',
   thermal:[66,53.7],functionText:'Four 2-input AND gates',currentText:'±25 mA per output; ±50 mA through VCC or GND',supplyPins:['14','7'],
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'SN74HC08N, N PDIP-14'},
    revision:{section:'Document revision history',detail:'SCLS081J; document revision, not a silicon lot revision'},
    artwork:{section:'Mechanical data N (R-PDIP-T14)',detail:'Generated package projection; nominal lead pitch and row spacing checked against the TI drawing'},
    pinout:{section:'Section 4, pin configuration',detail:'All 14 pin numbers and functions match'},
    operatingLimits:{section:'Section 5.3, recommended operating conditions',detail:'2–6 V; logic thresholds at documented test voltages'},
    absoluteLimits:{section:'Section 5.1, absolute maximum ratings',detail:'VCC −0.5 to 7 V, output ±25 mA, supply/ground ±50 mA, junction 150 °C; stress limits only'},
    current:{section:'Sections 5.1 and 5.5, current and output characterization',detail:'Absolute current limits and characterized drive conditions are distinct'},
    thermal:{section:'Section 5.4, thermal information',detail:'PDIP RθJA 66.0 °C/W, RθJC(top) 53.7 °C/W; actual cooling varies'},
    interfaces:{section:'Sections 4 and 7, functions',detail:'Four independent two-input AND gates'},
    supportingCircuitry:{section:'Sections 9 and 10, supply and layout',detail:'0.1 µF local bypass recommended; tie unused inputs to a defined level'}
   }
  },
  'physical:d5e7f4ce2226a50a4fa5':{
   name:'SN74HC00N',variant:'digikey-kicad:Texas Instruments:SN74HC00N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'4e5ae6f4c5f7d0e6',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/sn74hc00.pdf',
   revision:'SCLS181H, August 2021; orderable SN74HC00N, PDIP-14',
   thermal:[57.5,45.1],functionText:'Four 2-input NAND gates',currentText:'±25 mA per output; ±50 mA through VCC or GND',supplyPins:['14','7'],
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'SN74HC00N, N PDIP-14'},
    revision:{section:'Document revision history',detail:'SCLS181H; document revision, not a silicon lot revision'},
    artwork:{section:'Mechanical data N (R-PDIP-T14), drawing 4040049/E',detail:'Generated package projection; nominal lead pitch and row spacing checked against the TI drawing'},
    pinout:{section:'Section 5, pin configuration',detail:'All 14 pin numbers and functions match'},
    operatingLimits:{section:'Section 6.3, recommended operating conditions',detail:'2–6 V, −40 to 85 °C; logic thresholds at documented test voltages'},
    absoluteLimits:{section:'Section 6.1, absolute maximum ratings',detail:'VCC −0.5 to 7 V, output ±25 mA, supply/ground ±50 mA, junction 150 °C; stress limits only'},
    current:{section:'Sections 6.1 and 6.5, current and output characterization',detail:'Absolute current limits and characterized drive conditions are distinct'},
    thermal:{section:'Section 6.4, thermal information',detail:'PDIP RθJA 57.5 °C/W, RθJC(top) 45.1 °C/W; actual cooling varies'},
    interfaces:{section:'Sections 5 and 8, functions',detail:'Four independent two-input NAND gates'},
    supportingCircuitry:{section:'Sections 10 and 11, supply and layout',detail:'0.1 µF local bypass recommended; tie unused inputs to a defined level'}
   }
  },
  'physical:1cecf9e6aa1a5f7998f5':{
   name:'SN74HC04N',variant:'digikey-kicad:Texas Instruments:SN74HC04N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'60cbfb1683ee73de',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/sn74hc04.pdf',
   revision:'SCLS078H, April 2021; orderable SN74HC04N, PDIP-14',
   thermal:[60.7,47.8],functionText:'Six inverters',currentText:'±25 mA per output; ±50 mA through VCC or GND',supplyPins:['14','7'],
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'SN74HC04N, N PDIP-14'},
    revision:{section:'Document revision history',detail:'SCLS078H; document revision, not a silicon lot revision'},
    artwork:{section:'Mechanical data N (R-PDIP-T14), plastic dual-in-line mechanical data',detail:'Generated package projection; nominal lead pitch and row spacing checked against the TI drawing'},
    pinout:{section:'Section 5, pin configuration',detail:'All 14 pin numbers and functions match'},
    operatingLimits:{section:'Section 6.3, recommended operating conditions',detail:'2–6 V, −40 to 85 °C; logic thresholds at documented test voltages'},
    absoluteLimits:{section:'Section 6.1, absolute maximum ratings',detail:'VCC −0.5 to 7 V, output ±25 mA, supply/ground ±50 mA, junction 150 °C; stress limits only'},
    current:{section:'Sections 6.1 and 6.5, current and output characterization',detail:'Absolute current limits and characterized drive conditions are distinct'},
    thermal:{section:'Section 6.4, thermal information',detail:'PDIP RθJA 60.7 °C/W, RθJC(top) 47.8 °C/W; actual cooling varies'},
    interfaces:{section:'Sections 5 and 8, functions',detail:'Six independent inverters'},
    supportingCircuitry:{section:'Sections 10 and 11, supply and layout',detail:'0.1 µF local bypass recommended; tie unused inputs to a defined level'}
   }
  },
  'physical:27d764b6a757a2c36ca2':{
   name:'NE555P',variant:'digikey-kicad:Texas Instruments:NE555P:digikey-footprints:DIP-8_W7.62mm',
   asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',
   signature:'5dcc7f9adf2d0aae',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/ne555.pdf',
   revision:'SLFS022K, Rev K; orderable NE555P, PDIP-8',
   thermal:[98.5,77.8],functionText:'Precision timer',currentText:'±225 mA absolute output current; ±200 mA recommended maximum',supplyPins:['8','1'],
   geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'NE555P, P PDIP-8'},
    revision:{section:'Document revision history',detail:'Rev K; document revision, not a silicon lot revision'},
    artwork:{section:'Mechanical data, P (R-PDIP-T8)',detail:'Generated package projection; 2.54 mm pitch and 7.62 mm nominal row spacing'},
    pinout:{section:'Table 4-1, pin functions',detail:'All 8 pin numbers and functions match'},
    operatingLimits:{section:'Section 5.3, recommended operating conditions',detail:'4.5–16 V, 0 to 70 °C for NE555'},
    absoluteLimits:{section:'Section 5.1, absolute maximum ratings',detail:'18 V supply, ±225 mA output, 150 °C junction; stress limits only'},
    current:{section:'Sections 5.1, 5.3 and 5.5',detail:'±200 mA recommended output maximum, subject to voltage and dissipation'},
    thermal:{section:'Section 5.4, thermal information',detail:'PDIP RθJA 98.5 °C/W, RθJC(top) 77.8 °C/W; actual cooling varies'},
    interfaces:{section:'Pin functions and detailed description',detail:'Analog timing inputs, reset, discharge and output'},
    supportingCircuitry:{section:'Section 7.3, power supply recommendations',detail:'0.1 µF ceramic bypass highly recommended; timing components depend on operating mode'}
   }
  }
 }
 // SOIC land centers are PCB pads, not package lead centers. Keep the
 // manufacturer drawing and the measured land geometry as separate evidence.
 function soicReview(base,details){
  const {drawing,packageName,geometry,...identity}=details
  const leadEnvelope={span:[5.8,6.2],length:[.4,1.27],width:[.31,.51],source:drawing}
  return {...base,...identity,geometry:{...geometry,leadEnvelope},checks:{...base.checks,
   identity:{section:'Device information and orderable addendum',detail:identity.name+', '+packageName},
   artwork:{section:'Package outline '+packageName,detail:'Generated land projection; centered lead overlap checked against TI drawing'},
   thermal:{section:'Thermal information',detail:'Package-specific reference metrics; actual cooling varies'}}}
 }
 const soic8={first:'1',next:'2',opposite:'8',last:'4',pitchMm:1.27,rowSpacingMm:4.9,count:8}
 function comparatorReview(b){
  const soic=b.geometry.startsWith('soic'),count=b.names.length
  if(b.onsemi)return {name:b.name,variant:b.variant,asset:b.asset,signature:b.signature,runtimeSignature:b.runtimeSignature,
   source:b.source,manufacturerHost:'www.onsemi.com',revision:b.revision,
   powerDissipation:{source:b.source+'#page=2',value:'570 mW absolute package dissipation',absoluteMaximumW:.57,
    condition:'The legacy document does not specify a derating curve. Do not infer safe dissipation at elevated ambient temperature.'},
   geometry:{kind:'dip',first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   functionText:'Four independent open-collector voltage comparators',currentField:'currentGuidance',currentPage:3,
   currentText:'6 mA minimum sink at the specified input and output test conditions; output loading requires review',
   supplyPins:['3','12'],support:[],supportField:'supportingCircuitry',bypassSource:b.source+'#page=1',
   bypassText:'Open-collector outputs need an appropriate pull-up',bypassCondition:'Size the pull-up for sink current and rise time.',
   checks:{identity:{section:'Ordering information',detail:'LM339N, 14-DIP, 0–70 °C'},
    revision:{section:'Document footer',detail:b.revision},
    artwork:{section:'14-DIP package; onsemi case 646 outline',detail:'Generated projection checked at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Internal block diagram',detail:'All 14 numbered pins match the comparator diagram'},
    operatingLimits:{section:'Features and electrical characteristics',detail:'2–36 V supply; common mode characterized at 30 V'},
    absoluteLimits:{section:'Absolute maximum ratings',detail:'36 V supply and differential input stress limits'},
    current:{section:'Electrical characteristics',detail:'6 mA minimum sink under stated test conditions'},
    thermal:{section:'Absolute maximum ratings',detail:'570 mW package dissipation; derating unspecified in this document'},
    interfaces:{section:'Description and pin diagram',detail:'Open-collector outputs'},
    supportingCircuitry:{section:'Features and description',detail:'Provide output pull-ups as required by the receiving circuit'}}}
  const geometry=soic?{...(count===8?soic8:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:1.27,rowSpacingMm:5.4,count:14}),
   leadEnvelope:{span:[5.8,6.2],length:[.4,1.27],width:[.31,.51],
   source:b.source+'#page='+(count===8?43:37)}}:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14}
  return {name:b.name,variant:b.variant,asset:b.asset,signature:b.signature,runtimeSignature:b.runtimeSignature,
   source:b.source,manufacturerHost:'www.ti.com',revision:b.revision,thermal:b.thermal,thermalPage:b.thermalPage,
   geometry,supplyPins:[b.supply,b.ground],functionText:count===8?'Two independent open-collector comparators':'Four independent open-collector comparators',
   currentText:'20 mA output current absolute maximum; sink voltage depends on load',currentPage:count===8?4:5,
   functionPage:count===8?17:19,bypassSource:b.source+'#page='+(count===8?20:22),
   bypassText:'0.1 µF supply bypass shown in the layout example',
   bypassCondition:'Bypass supply to ground near the device; size external pull-ups for the actual load.',
   checks:{
    identity:{section:'Orderable addendum',detail:b.name+' package and temperature grade'},
    revision:{section:'Document revision',detail:b.revision},
    artwork:{section:soic?(count===8?'D0008A':'D0014A')+' mechanical data':'N PDIP mechanical data',detail:'Generated package projection checked against nominal pitch and row spacing'},
    pinout:{section:count===8?'Table 4-1':'Table 5-1 and function descriptions',detail:'All '+count+' physical pins mapped to documented functions'},
    operatingLimits:{section:count===8?'Section 5.2':'Section 6.5',detail:'2–30 V, '+(b.ambient||'0–70 °C')+'; full-range common mode 0 to VCC − 2 V'},
    absoluteLimits:{section:count===8?'Section 5.1':'Section 6.2',detail:'36 V supply and output stress limits, 150 °C junction'},
    current:{section:count===8?'Section 5.1':'Section 6.2',detail:'20 mA output stress limit; load and pull-up determine sink current'},
    thermal:{section:count===8?'Section 5.3':'Section 6.6',detail:b.thermal[0]+' °C/W θJA; '+b.thermal[1]+' °C/W θJC(top)'},
    interfaces:{section:count===8?'Section 6.1':'Section 7.1',detail:'Open-collector comparator outputs require pull-up for logic high'},
    supportingCircuitry:{section:count===8?'Section 7.2.5.2 layout example':'Sections 8.3–8.4',detail:'Local supply bypass and appropriately sized output pull-ups'}
   }}
 }
 function sequentialReview(b){
  const source='https://www.ti.com/lit/ds/symlink/'+b.name.slice(0,-1).toLowerCase()+'.pdf'
  return {name:b.name,variant:'digikey-kicad:Texas Instruments:'+b.name+':digikey-footprints:DIP-'+b.count+'_W'+(b.count===16?'7.62mm':'3mm'),
   asset:'/assets/parts/'+(b.count===16?'cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a':'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4')+'.svg',
   signature:b.signature,manufacturerHost:'www.ti.com',source,revision:b.revision+'; '+b.name+' PDIP-'+b.count,
   thermal:b.thermal,thermalPage:b.thermalPage,functionText:b.functionText,functionPage:1,
   currentText:b.current,currentField:'currentGuidance',currentPage:b.limitPage,
   supplyPins:[b.supply,b.ground],bypassSource:source+'#page='+b.bypassPage,
   bypassText:'0.1 µF local bypass shown or recommended; define unused inputs',
   bypassCondition:'Place the bypass near VCC and GND. Tie unused inputs to a defined level.',
   geometry:{first:'1',next:'2',opposite:String(b.count),last:String(b.count/2),pitchMm:2.54,rowSpacingMm:7.62,count:b.count},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:b.name+', N PDIP-'+b.count},
    revision:{section:'Document revision',detail:b.revision},
    artwork:{section:'N PDIP mechanical data',detail:'Generated projection checked at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Pin configuration and functions',detail:'All '+b.count+' physical pin functions match'},
    operatingLimits:{section:'Recommended operating conditions',detail:'2–6 V supply; VIH and VIL depend on VCC'},
    absoluteLimits:{section:'Absolute maximum ratings',detail:'VCC −0.5 to 7 V; stress limits only'},
    current:{section:'Absolute maximum ratings',detail:b.current},
    thermal:{section:'Thermal information',detail:b.thermal[0]+' °C/W θJA'+(b.thermal[1]?'; '+b.thermal[1]+' °C/W θJC(top)':'')},
    interfaces:{section:'Pin functions and functional modes',detail:b.functionText},
    supportingCircuitry:{section:'Power supply and layout guidance',detail:'Local bypass and defined unused inputs'}
   }}
 }
 function fetReview(id,b){
  const quad=b[0][4]==='4',tl07=b[0].startsWith('TL07'),count=quad?14:8
  const source='https://www.ti.com/lit/ds/symlink/'+b[0].slice(0,5).toLowerCase()+'.pdf'
  const revision=tl07?'SLOS080W, July 2025':'SLOS081O, September 2025'
  return {name:b[0],variant:'digikey-kicad:Texas Instruments:'+b[0]+':digikey-footprints:'+(quad?'DIP-14_W3mm':'DIP-8_W7.62mm'),
   asset:'/assets/parts/'+(quad?'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4':'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1')+'.svg',
   signature:b[1],runtimeSignature:b[2],source,manufacturerHost:'www.ti.com',revision:revision+'; '+b[0]+' PDIP',
   thermal:[quad?80:85],thermalPage:(tl07?11:10)+(quad?1:0),supplyPins:quad?['4','11']:['8','4'],
   functionText:(quad?'Four':'Two')+' independent FET-input operational amplifiers',functionPage:1,
   currentField:'currentGuidance',currentPage:tl07?10:9,
   currentText:'Input excursions beyond supply rails require limiting clamp current to 10 mA or less; output short-circuit guidance applies to one amplifier to ground.',
   bypassSource:source+'#page='+(tl07?32:26),bypassText:'0.1 µF low-ESR ceramic bypass per supply to ground',
   bypassCondition:'Place near supply pins; single-supply operation uses one positive-supply bypass.',
   geometry:{first:'1',next:'2',opposite:String(count),last:String(count/2),pitchMm:2.54,rowSpacingMm:7.62,count},
   checks:{
    identity:{section:'Orderable addendum',detail:b[0]+' PDIP grade'},revision:{section:'Document revision',detail:revision},
    artwork:{section:'P PDIP mechanical data',detail:'Generated package projection, 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:quad?'Pin configuration and functions, quad PDIP':'Table 4-3, pin functions',detail:'All '+count+' physical pin functions mapped'},
    operatingLimits:{section:'Section 5.3, recommended operating conditions',detail:'4.5–40 V total supply; input range depends on supply'},
    absoluteLimits:{section:'Section 5.1, absolute maximum ratings',detail:'42 V supply, input rails ±0.5 V, differential VS + 0.2 V; stress limits only'},
    current:{section:'Section 5.1 and input clamp footnote',detail:'Limit input clamp current to 10 mA or less'},
    thermal:{section:'Thermal information, PDIP',detail:(quad?80:85)+' °C/W θJA; actual cooling varies'},
    interfaces:{section:'Pin functions',detail:'Independent analog inverting and noninverting inputs and outputs'},
    supportingCircuitry:{section:'Power supply recommendations',detail:'0.1 µF local ceramic bypass per supply to ground'}
   }}
 }
 function stAnalogReview(b){
  const quad=b.count===14,comp=b.family==='lm393',source='https://www.st.com/resource/en/datasheet/'+b.family+'.pdf'
  const asset='/assets/parts/'+(quad?'25f440447634a6f2bc6a595a49ce136f5ca546e058daec823ba68b62d01df1bd':'e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de')+'.svg'
  return {name:b.name,variant:'digikey-kicad:STMicroelectronics:'+b.name+':digikey-footprints:SOIC-'+b.count+'_W3.9mm',
   asset,signature:b.signature,runtimeSignature:b.runtimeSignature,source,manufacturerHost:'www.st.com',
   revision:(b.family==='lm324'?'DS0985 Rev 8, September 2019':comp?'DS0443 Rev 17, September 2022':'DocID2163 Rev 15, November 2017')+'; '+b.name+' SO package',
   thermal:b.family==='lm324'?[103,31]:[125,40],thermalPage:b.family==='lm324'||comp?4:5,
   functionText:comp?'Two independent open-collector comparators':(quad?'Four':'Two')+' independent operational amplifiers',functionPage:1,
   currentField:'currentGuidance',currentPage:b.family==='lm324'||comp?4:5,
   currentText:comp?'Output short to positive supply can cause heating; size pull-ups for the load.':'Output short circuits can cause excessive heating; assess load and package dissipation.',
   supplyPins:comp?['8','4']:quad?['4','11']:['8','4'],support:[],supportField:'supportingCircuitry',
   bypassText:comp?'Open-collector outputs need a suitable pull-up for a high level.':'Feedback and supply bypass depend on the application.',
   bypassSource:source+'#page='+(comp?6:13),bypassCondition:'Verify actual output loading and circuit stability.',
   geometry:{first:'1',next:'2',opposite:String(b.count),last:String(b.count/2),pitchMm:1.27,rowSpacingMm:quad?5.4:4.9,count:b.count,
    leadEnvelope:{span:[5.8,6.2],length:[.4,1.27],width:quad?[.33,.51]:[.28,.48],source:source+'#page='+(quad?16:comp?15:17)}},
   checks:{identity:{section:'Ordering information',detail:b.name+' SO package, 0–70 °C'},
    revision:{section:'Document revision',detail:b.name},artwork:{section:'SO package mechanical data',detail:'Generated land projection with nominal centered lead overlap'},
    pinout:{section:'Pin connections',detail:'All '+b.count+' pin functions mapped'},
    operatingLimits:{section:'Operating conditions',detail:comp?'2–36 V supply; common-mode characterization at 30 V':'3–30 V supply, common mode to positive rail minus 2 V over temperature'},
    absoluteLimits:{section:'Absolute maximum ratings',detail:(comp?'36':'32')+' V supply stress limit'},
    current:{section:'Absolute maximum ratings and notes',detail:'Short-circuit heating depends on load and supply'},
    thermal:{section:'Absolute maximum ratings, thermal metrics',detail:(b.family==='lm324'?'103 / 31':'125 / 40')+' °C/W θJA / θJC'},
    interfaces:{section:'Pin connections and schematic',detail:comp?'Open-collector outputs':'Analog inputs and outputs'},
    supportingCircuitry:{section:'Typical applications',detail:comp?'Provide output pull-ups as required':'Application feedback and stability require review'}}}
 }
 Object.assign(manufacturerReviews,{
  ...Object.fromEntries([['physical:2a5a80e113d5e4b4ba3e','LM358AN'],['physical:94801988b058dc6993e9','LM358N']].map(([id,name])=>[id,{
   name,variant:'digikey-kicad:ON Semiconductor:'+name+':digikey-footprints:DIP-8_W7.62mm',
   asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',
   signature:'3f9741ac8970e186',runtimeSignature:'dbc0161d2c1e481b',manufacturerHost:'www.onsemi.com',
   source:'https://www.onsemi.com/download/data-sheet/pdf/lm358a-d.pdf',revision:'Fairchild Rev 1.0.3, 2010; '+name+' 8-DIP',
   thermal:[161],thermalSource:'https://www.onsemi.com/download/data-sheet/pdf/lm358-d.pdf#page=3',
   functionText:'Two internally compensated operational amplifiers',functionPage:1,currentField:'currentGuidance',currentPage:7,
   currentText:'Output current is characterized at VCC = 15 V and VO = 2 V; actual load and temperature matter',
   supplyPins:['8','4'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/lm358a-d.pdf#page=1',
   bypassText:'Internally compensated for unity gain; external feedback sets closed-loop gain',
   bypassCondition:'Verify load stability and supply bypass in the application.',
   geometry:{kind:'dip',first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8},
   checks:{identity:{section:'Ordering information',detail:name+', 8-DIP, 0–70 °C'},
    revision:{section:'Document footer',detail:'Fairchild Rev 1.0.3'},
    artwork:{section:'8-DIP mechanical dimensions',detail:'Generated projection at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Internal block diagram',detail:'Pins 1–8: OUT A, IN A−, IN A+, VEE, IN B+, IN B−, OUT B, VCC'},
    operatingLimits:{section:'Features',detail:'3–32 V supply; common mode characterized at 30 V'},
    absoluteLimits:{section:'Absolute maximum ratings',detail:'32 V supply and differential stress; 150 °C junction'},
    current:{section:'Electrical characteristics',detail:'Output source and sink current depend on the test load'},
    thermal:{section:'LM358/D thermal resistance, case 626',detail:'161 °C/W θJA on reference evaluation board; package metric'},
    interfaces:{section:'Internal block diagram',detail:'Two analog amplifiers'},
    supportingCircuitry:{section:'Features and description',detail:'Unity-gain compensated; external feedback and loading require review'}}
  }])),
  'physical:7f611698f36b5e5a2f1e':{
   name:'CD4093BE',variant:'digikey-kicad:Texas Instruments:CD4093BE:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'196125f15df8b34d',runtimeSignature:'171441b190c32e0d',manufacturerHost:'www.ti.com',
   source:'https://www.ti.com/lit/ds/symlink/cd4093b.pdf',revision:'SCHS115D, September 2003; CD4093BE PDIP-14',
   thermal:[80],thermalPage:1,functionText:'Four independent two-input Schmitt-trigger NAND gates',functionPage:1,
   currentField:'currentGuidance',currentPage:1,currentText:'±10 mA per input is an absolute stress limit; output drive depends on supply and temperature',
   supplyPins:['14','7'],support:[],supportField:'supportingCircuitry',
   bypassSource:'https://www.ti.com/lit/ds/symlink/cd4093b.pdf#page=1',
   bypassText:'Schmitt action is internal; define unused input levels',bypassCondition:'Verify load, supply and switching conditions for the application.',
   geometry:{kind:'dip',first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{identity:{section:'Orderable addendum',detail:'CD4093BE, N PDIP-14'},
    revision:{section:'Document header',detail:'SCHS115D, September 2003'},
    artwork:{section:'PDIP package outline',detail:'Generated projection at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Logic diagram and pin assignment',detail:'Four two-input NAND gates; VSS pin 7 and VDD pin 14'},
    operatingLimits:{section:'Recommended operating conditions',detail:'3–18 V and −55 to 125 °C'},
    absoluteLimits:{section:'Maximum ratings',detail:'−0.5 to 20 V supply and input −0.5 V to VDD + 0.5 V'},
    current:{section:'Maximum ratings and static characteristics',detail:'±10 mA input stress; output drive varies with load and temperature'},
    thermal:{section:'Package thermal impedance',detail:'80 °C/W θJA for E package, JESD 51-7 reference'},
    interfaces:{section:'Figure 1',detail:'Schmitt-trigger NAND inputs have hysteresis'},
    supportingCircuitry:{section:'Description',detail:'Internal Schmitt action; hold unused inputs at defined levels'}}
  },
  'physical:ffdb58865877848c2df2':{
   name:'TL431AIDBZR',variant:'digikey-kicad:Texas Instruments:TL431AIDBZR:digikey-footprints:SOT-23-3',
   asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',
   signature:'8c08c98479d97610',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/tl431.pdf',
   revision:'SLVS543S, May 2024; TL431AIDBZR, DBZ SOT-23-3',thermal:[206,76],thermalPage:5,
   functionText:'Adjustable precision shunt reference',functionPage:4,currentField:'currentGuidance',currentPage:5,
   currentText:'1–100 mA continuous recommended cathode current, subject to power dissipation',
   supplyPins:['1','3'],support:[],supportField:'supportingCircuitry',
   bypassSource:'https://www.ti.com/lit/ds/symlink/tl431.pdf#page=23',
   bypassText:'Limit cathode current with a series network; use feedback for adjustable operation',
   bypassCondition:'Check load current, resistor dissipation and capacitive-load stability.',
   geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},
   checks:{identity:{section:'Orderable addendum',detail:'TL431AIDBZR, DBZ SOT-23-3, I temperature grade'},
    revision:{section:'Document header',detail:'SLVS543S, May 2024'},
    artwork:{section:'DBZ0003A outline and example board layout, pages 62–63',detail:'Generated pad centers match the 1.9 mm pitch and 2.1 mm example row spacing; assembly suitability is unverified'},
    pinout:{section:'Table 5-1',detail:'DBZ pin 1 cathode, pin 2 reference, pin 3 anode'},
    operatingLimits:{section:'Section 6.4',detail:'Vref to 36 V cathode voltage, 1–100 mA cathode current, −40 to 85 °C'},
    absoluteLimits:{section:'Section 6.1',detail:'37 V cathode voltage, −100 to 150 mA cathode current, 150 °C junction; stress only'},
    current:{section:'Sections 6.4 and 6.9',detail:'1–100 mA recommended cathode current; check thermal dissipation'},
    thermal:{section:'Section 6.3, DBZ column',detail:'206 °C/W θJA and 76 °C/W θJC(top), reference metrics'},
    interfaces:{section:'Table 5-1',detail:'Analog cathode, reference and anode; no digital interface'},
    supportingCircuitry:{section:'Section 9.2',detail:'Series current limiting and feedback as appropriate; check stability'}}
  },
  'physical:694ca40e4e81542fa25e':{
   name:'CD4011BE',variant:'digikey-kicad:Texas Instruments:CD4011BE:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'196125f15df8b34d',runtimeSignature:'171441b190c32e0d',manufacturerHost:'www.ti.com',
   source:'https://www.ti.com/lit/ds/symlink/cd4011b.pdf',revision:'SCHS021D, September 2003; CD4011BE PDIP-14',
   powerDissipation:{source:'https://www.ti.com/lit/ds/symlink/cd4011b.pdf#page=3',
    value:'500 mW at −55 to 100 °C; derate 12 mW/°C to 200 mW at 125 °C',
    minimumAmbientC:-55,derateAboveC:100,maximumAmbientC:125,maximumW:.5,derateWPerC:.012,
    condition:'Package dissipation stress limit, not a thermal resistance or a guaranteed operating point.'},
   functionText:'Four independent two-input NAND gates',functionPage:2,
   currentField:'currentGuidance',currentPage:3,currentText:'±10 mA per input is an absolute stress limit. Output drive is characterized at specific supply voltages.',
   supplyPins:['14','7'],support:[],supportField:'supportingCircuitry',
   bypassSource:'https://www.ti.com/lit/ds/symlink/cd4011b.pdf#page=3',
   bypassText:'Keep unused inputs at defined logic levels; assess supply bypass for the application.',
   bypassCondition:'The data sheet does not specify a universal external capacitor value.',
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{identity:{section:'Ordering information',detail:'CD4011BE, N PDIP-14'},
    revision:{section:'Document header',detail:'SCHS021D, September 2003'},
    artwork:{section:'PDIP N package and pin assignment',detail:'Generated 2.54 mm pitch, 7.62 mm row spacing projection'},
    pinout:{section:'Terminal assignments, page 3',detail:'All 14 terminals match the CD4011B diagram; pin 7 is VSS'},
    operatingLimits:{section:'Recommended operating conditions',detail:'3–18 V across VDD and VSS, −55 to 125 °C'},
    absoluteLimits:{section:'Maximum ratings',detail:'−0.5 to 20 V supply; inputs −0.5 V to VDD + 0.5 V'},
    current:{section:'Maximum ratings and static characteristics',detail:'±10 mA input stress; output currents depend on voltage and temperature'},
    thermal:{section:'Maximum ratings',detail:'500 mW to 100 °C, then 12 mW/°C derating to 200 mW at 125 °C'},
    interfaces:{section:'Functional diagram',detail:'Four independent two-input NAND gates'},
    supportingCircuitry:{section:'Functional diagram and recommended conditions',detail:'Define input levels and keep supply within recommended range'}}
  },
  ...Object.fromEntries(Object.entries(stAnalog).filter(([,b])=>b.family!=='lm339').map(([id,b])=>[id,stAnalogReview(b)])),
  ...Object.fromEntries(Object.entries(fetAmplifiers).map(([id,b])=>[id,fetReview(id,b)])),
  'physical:6bc2079098053836bd90':{
   ...manufacturerReviews['physical:2175694b7550da13504c'],name:'LM324N',
   variant:quadAmplifiers['physical:6bc2079098053836bd90'].variant,
   revision:'SLOS066AE, September 2025; orderable LM324N, PDIP-14',
   checks:{...manufacturerReviews['physical:2175694b7550da13504c'].checks,
    identity:{section:'Device information and orderable addendum',detail:'LM324N, N PDIP-14; non-A and non-B grade'},
    current:{section:'Sections 6.1 and 6.7, output characteristics',detail:'Output short-circuit duration is conditional on one amplifier, TA ≤ 25 °C and VCC ≤ 15 V'}}},
  ...Object.fromEntries(Object.entries(sequentialLogic).map(([id,b])=>[id,sequentialReview(b)])),
  ...Object.fromEntries([
   ['physical:5fa343bb2965478a404f','LM317T','https://www.onsemi.com/pdf/datasheet/lm317t-d.pdf','KA317/D Rev 2, October 2017',80],
   ['physical:9bfaf587a80d6dfa8861','LM317TG','https://www.onsemi.com/pub/Collateral/LM317-D.PDF','LM317/D Rev 17, August 2021; TO-220 case 221A',65]
  ].map(([id,name,source,revision,theta])=>[id,{
   name,variant:'digikey-kicad:ON Semiconductor:'+name+':digikey-footprints:TO-220-3',
   asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',
   signature:'65cf1e5610cf672c',manufacturerHost:'www.onsemi.com',source,revision,thermal:[theta,5],thermalMetric:'θJC',
   thermalPage:name==='LM317TG'?3:2,functionText:'Positive adjustable linear regulator; output tab connected to pin 2',
   functionPage:name==='LM317TG'?2:1,currentField:'currentGuidance',currentPage:name==='LM317TG'?3:3,
   currentText:'1.5 A at VI − VO ≤ 15 V with power dissipation within limits; available current falls with differential voltage',
   supplyPins:['3','2'],support:[],supportField:'supportingCircuitry',bypassSource:source+'#page='+(name==='LM317TG'?10:9),
   bypassText:'Voltage mode uses OUT–ADJ and ADJ–return resistors',
   bypassCondition:'Protection and bypass depend on the application and stored energy.',
   geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},
   checks:{identity:{section:'Ordering information',detail:name+', TO-220 single gauge'},
    revision:{section:'Document identification',detail:revision},
    artwork:{section:'TO-220 mechanical case 221A',detail:'Generated projection; nominal 2.54 mm lead pitch'},
    pinout:{section:'Package pin assignments',detail:'Pin 1 adjust, pin 2 output, pin 3 input; tab output'},
    operatingLimits:{section:'Electrical characteristics',detail:'1.2–1.3 V reference at 3–40 V input-output differential under stated load and power'},
    absoluteLimits:{section:'Maximum ratings',detail:'40 V input-output differential; operating junction 0–125 °C for this grade'},
    current:{section:'Maximum output current',detail:'1.5 A with differential ≤ 15 V and power dissipation within limits'},
    thermal:{section:'Thermal characteristics',detail:theta+' °C/W θJA; 5 °C/W θJC for TO-220 reference conditions'},
    interfaces:{section:'Pin assignments',detail:'Analog adjustable three-terminal linear regulator'},
    supportingCircuitry:{section:'Typical applications',detail:'Voltage setting uses two resistors; bypass and protection depend on conditions'}}
  }])),
  'physical:654e9334071f1139d6e7':{
   name:'LM317T',variant:'digikey-kicad:STMicroelectronics:LM317T:digikey-footprints:TO-220-3',
   asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',
   signature:'65cf1e5610cf672c',manufacturerHost:'www.st.com',source:'https://www.st.com/resource/en/datasheet/lm217.pdf',
   revision:'DS0433 Rev 22, December 2021; LM317T, TO-220',thermal:[50,5],thermalMetric:'θJC',thermalPage:3,
   functionText:'Positive adjustable linear regulator; output tab connected to pin 2',functionPage:2,
   currentText:'1.5 A characterized at VI − VO ≤ 15 V with power dissipation below PMAX; current is internally limited',
   currentPage:6,currentField:'currentGuidance',supplyPins:['3','2'],support:[],supportField:'supportingCircuitry',
   bypassText:'Voltage mode uses OUT–ADJ and ADJ–return resistors; see application circuit',
   bypassSource:'https://www.st.com/resource/en/datasheet/lm217.pdf#page=10',
   bypassCondition:'Current-regulator mode uses a different network. Bypass and protection depend on the application.',
   geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},
   checks:{
    identity:{section:'Table 6, device summary',detail:'LM317T, TO-220 single gauge'},
    revision:{section:'Document revision',detail:'DS0433 Rev 22, December 2021'},
    artwork:{section:'Section 8.1, TO-220 outline',detail:'Generated projection, nominal 2.54 mm pin pitch'},
    pinout:{section:'Figure 1, top view',detail:'Pin 1 adjust, pin 2 output, pin 3 input; tab output'},
    operatingLimits:{section:'Table 4, LM317 characteristics',detail:'1.2–1.3 V output-to-adjust under specified conditions'},
    absoluteLimits:{section:'Table 1',detail:'40 V input-to-output differential; operating junction 0–125 °C'},
    current:{section:'Table 4',detail:'1.5 A with differential ≤ 15 V and power dissipation below PMAX'},
    thermal:{section:'Table 2',detail:'TO-220 θJA 50 °C/W and θJC 5 °C/W'},
    interfaces:{section:'Figure 1',detail:'Three-terminal adjustable linear regulator'},
    supportingCircuitry:{section:'Figure 6, basic adjustable regulator',detail:'R1 OUT to ADJ, R2 ADJ to return; application-dependent protection'}
   }
  },
  ...Object.fromEntries(Object.entries(comparators).map(([id,b])=>[id,comparatorReview(b)])),
  'physical:80a8d1584da038b0e9e9':{
   name:'L293DNE',variant:'digikey-kicad:Texas Instruments:L293DNE:digikey-footprints:DIP-16_W7.62mm',
   asset:'/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg',
   signature:'72eb6a2393472619',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/l293d.pdf',
   revision:'SLRS008D, January 2016; orderable L293DNE, NE PDIP-16',thermal:[36.4,22.5],
   functionText:'Four half-H drivers with paired enables and L293D output clamp diodes',
   currentText:'600 mA continuous per channel; 1.2 A nonrepetitive for ≤ 100 µs, absolute ratings',currentPage:4,
   thermalPage:4,functionPage:1,supplyPins:['16','4'],bypassSource:'https://www.ti.com/lit/ds/symlink/l293d.pdf#page=13',
   bypassText:'At least 0.1 µF at each supply',bypassCondition:'Bypass VCC1 and VCC2 to ground; ground pins also conduct heat.',
   support:[['16','4'],['8','4']].map(requiredPads=>({kind:'decoupling-capacitor',classification:'recommended',
    value:'100 nF',requiredPads,nonpolar:true,specification:'At least 0.1 µF at each supply'})),
   geometry:{first:'1',next:'2',opposite:'16',last:'8',pitchMm:2.54,rowSpacingMm:7.62,count:16},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'L293DNE, NE PDIP-16; D version includes clamp diodes'},
    revision:{section:'Revision history',detail:'SLRS008D, January 2016'},
    artwork:{section:'NE package mechanical data',detail:'Generated PDIP projection checked at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Section 5, pin functions',detail:'All 16 pins match, including four ground and heat sink pins'},
    operatingLimits:{section:'Section 6.3',detail:'VCC1 4.5–7 V, VCC2 from VCC1 to 36 V; ambient 0–70 °C'},
    absoluteLimits:{section:'Section 6.1',detail:'36 V supply stress limits, 7 V input, 150 °C junction'},
    current:{section:'Section 6.1',detail:'600 mA continuous per channel, 1.2 A nonrepetitive ≤ 100 µs stress limit'},
    thermal:{section:'Section 6.4',detail:'PDIP RθJA 36.4 °C/W and RθJC(top) 22.5 °C/W; cooling depends on layout'},
    interfaces:{section:'Section 5 and section 8',detail:'Four half-H outputs enabled in pairs'},
    supportingCircuitry:{section:'Sections 10 and 11',detail:'Bypass both supplies; connect ground heat-sink pins to ground copper'}
   }
  },
  'physical:a5068288ba61756baa38':{
   name:'SN74HC14N',variant:'digikey-kicad:Texas Instruments:SN74HC14N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'60cbfb1683ee73de',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/sn74hc14.pdf',
   revision:'SCLS085L, February 2025; orderable SN74HC14N, PDIP-14',thermal:[60.7,47.8],
   functionText:'Six Schmitt-trigger inverters',currentText:'±25 mA continuous output and ±50 mA through VCC or GND are absolute stress limits',
   supplyPins:['14','7'],bypassSource:'https://www.ti.com/lit/ds/symlink/sn74hc14.pdf#page=15',
   bypassText:'0.1 µF local bypass recommended; terminate unused inputs',
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'SN74HC14N, N PDIP-14'},
    revision:{section:'Document revision',detail:'SCLS085L, February 2025'},
    artwork:{section:'Mechanical data N PDIP-14',detail:'Generated projection checked at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Section 4, pin functions',detail:'All 14 pin numbers and inverter functions match'},
    operatingLimits:{section:'Sections 5.3 and 5.5',detail:'2–6 V supply; Schmitt thresholds depend on supply and edge direction'},
    absoluteLimits:{section:'Section 5.1',detail:'VCC −0.5 to 7 V, junction 150 °C; stress limits only'},
    current:{section:'Section 5.1',detail:'±25 mA output and ±50 mA supply or ground stress limits'},
    thermal:{section:'Section 5.4',detail:'PDIP RθJA 60.7 °C/W and RθJC(top) 47.8 °C/W'},
    interfaces:{section:'Section 4',detail:'Six independent Schmitt-trigger inverters'},
    supportingCircuitry:{section:'Power supply recommendations',detail:'Local 0.1 µF bypass recommended; define unused inputs'}
   }
  },
  'physical:2b7023b7079b30fc7378':{
   name:'SN74HC32N',variant:'digikey-kicad:Texas Instruments:SN74HC32N:digikey-footprints:DIP-14_W3mm',
   asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',
   signature:'4e5ae6f4c5f7d0e6',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/sn74hc32.pdf',
   revision:'SCLS200F, April 2021; orderable SN74HC32N, PDIP-14',thermal:[67,55],
   functionText:'Four 2-input OR gates',currentText:'±25 mA continuous output and ±50 mA through VCC or GND are absolute stress limits',
   supplyPins:['14','7'],bypassSource:'https://www.ti.com/lit/ds/symlink/sn74hc32.pdf#page=11',
   bypassText:'0.1 µF local bypass recommended; terminate unused inputs',
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},
   checks:{
    identity:{section:'Device information and orderable addendum',detail:'SN74HC32N, N PDIP-14'},
    revision:{section:'Document revision',detail:'SCLS200F, April 2021'},
    artwork:{section:'Mechanical data N PDIP-14',detail:'Generated projection checked at 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Section 5, pin functions',detail:'All 14 pin numbers and OR gate functions match'},
    operatingLimits:{section:'Section 6.3',detail:'2–6 V supply; input thresholds depend on supply'},
    absoluteLimits:{section:'Section 6.1',detail:'VCC −0.5 to 7 V, junction 150 °C; stress limits only'},
    current:{section:'Section 6.1',detail:'±25 mA output and ±50 mA supply or ground stress limits'},
    thermal:{section:'Section 6.4',detail:'PDIP RθJA 67 °C/W and RθJC(top) 55 °C/W'},
    interfaces:{section:'Section 5 and function table',detail:'Four independent two-input OR gates'},
    supportingCircuitry:{section:'Section 10, power supply recommendations',detail:'Local bypass and defined unused inputs'}
   }
  },
  'physical:1b4755cdaa52afb7e323':soicReview(manufacturerReviews['physical:27d764b6a757a2c36ca2'],{
   name:'NE555DR',variant:'digikey-kicad:Texas Instruments:NE555DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',
   signature:'c4997c9848269daa',runtimeSignature:'c4997c9848269daa',thermal:[125.4,64.9],
   revision:'SLFS022K, Rev K; orderable NE555DR, SOIC-8',packageName:'D0008A',
   drawing:'https://www.ti.com/lit/ds/symlink/ne555.pdf#page=28',geometry:soic8}),
  'physical:eac06cbdea6286bafb5a':soicReview(manufacturerReviews['physical:bd0aa1b8cce05bb495cc'],{
   name:'LM358DR',variant:'digikey-kicad:Texas Instruments:LM358DR:digikey-footprints:SOIC-8_W3.9mm',
   asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',
   signature:'85bb6ad6739d224a',runtimeSignature:'ce9db2edec39ad43',thermal:[124.7,66.9],
   revision:'SLOS068AB, October 2024; orderable LM358DR, SOIC-8',packageName:'D0008A',
   drawing:'https://www.ti.com/lit/ds/symlink/lm358.pdf#page=59',geometry:soic8}),
  'physical:83b05c89de74fa622035':soicReview(manufacturerReviews['physical:2175694b7550da13504c'],{
   name:'LM324ADR',variant:'digikey-kicad:Texas Instruments:LM324ADR:digikey-footprints:SOIC-14_W3.9mm',
   asset:'/assets/parts/25f440447634a6f2bc6a595a49ce136f5ca546e058daec823ba68b62d01df1bd.svg',
   signature:'7ab3bb8b3c589679',runtimeSignature:'a745dddf917c0bf3',thermal:[99.3,60.4],
   revision:'SLOS066AE, September 2025; orderable LM324ADR, SOIC-14',packageName:'D0014A',
   drawing:'https://www.ti.com/lit/ds/symlink/lm324.pdf#page=49',
   geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:1.27,rowSpacingMm:5.4,count:14}})
 })
 Object.assign(manufacturerReviews,Object.fromEntries(Object.entries(onsemiDipDevices).map(([id,b])=>[id,{
  name:b.name,variant:'digikey-kicad:ON Semiconductor:'+b.name+':digikey-footprints:DIP-'+b.count+'_W'+(b.count===8?'7.62mm':'3mm'),
  asset:'/assets/parts/'+(b.count===8?'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1':'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4')+'.svg',
  signature:b.signature,runtimeSignature:b.runtimeSignature,source:b.source,manufacturerHost:'www.onsemi.com',
  revision:b.revision,thermal:b.thermal,powerDissipation:b.powerDissipation,
  thermalPage:3,functionText:b.comparator?'Two independent open-collector comparators':'Four independent operational amplifiers',
  functionPage:b.comparator?1:2,currentField:'currentGuidance',currentPage:b.comparator?2:5,
  currentText:b.comparator?'20 mA output sink absolute limit; verify pull-up and temperature':
   'At 15 V and 2 V output, source and sink currents are characterized separately; check actual loading',
  supplyPins:[b.supply,b.ground],support:[],supportField:'supportingCircuitry',bypassSource:b.source+'#page=2',
  bypassText:b.comparator?'Provide suitable output pull-ups':'Internally compensated amplifiers; use external feedback as required',
  bypassCondition:'Check loading, stability and supply bypass for the application.',
  geometry:{kind:'dip',first:'1',next:'2',opposite:String(b.count),last:String(b.count/2),pitchMm:2.54,rowSpacingMm:7.62,count:b.count},
  checks:{identity:{section:'Ordering information',detail:b.name+', '+b.count+'-DIP'},
   revision:{section:'Document identification',detail:b.revision},
   artwork:{section:'DIP mechanical outline',detail:'Generated package projection; nominal 2.54 mm pitch and 7.62 mm row spacing'},
   pinout:{section:'Pin connections / internal block diagram',detail:'All numbered terminals match the manufacturer diagram'},
   operatingLimits:{section:'Features and electrical characteristics',detail:b.minimum+'–'+b.maximum+' V supply; common mode depends on supply and temperature'},
   absoluteLimits:{section:'Maximum ratings',detail:b.absolute+' V supply stress limit; differential and input limits also apply'},
   current:{section:'Electrical characteristics',detail:'Output current depends on the stated test conditions and loading'},
   thermal:{section:'Maximum ratings / thermal data',detail:b.comparator?'570 mW at 25 °C, 5.7 mW/°C derating':'95 °C/W junction-to-ambient for 14-DIP reference'},
   interfaces:{section:'Internal block diagram',detail:b.comparator?'Two open-collector comparators':'Four analog amplifiers'},
   supportingCircuitry:{section:'Description and application guidance',detail:'External circuitry depends on the application and load'}}
 }])))
 Object.assign(manufacturerReviews,Object.fromEntries(Object.entries(microchipAmps).map(([id,b])=>[id,{
  name:b.name,variant:'digikey-kicad:Microchip Technology:'+b.name+':digikey-footprints:DIP-'+b.count+'_W'+(b.count===8?'7.62mm':'3mm'),
  asset:'/assets/parts/'+(b.count===8?'27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1':'59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4')+'.svg',
  signature:b.signature,runtimeSignature:b.runtimeSignature,source:microchipAmpSource,manufacturerHost:'www.microchip.com',
  revision:'DS20001733L; '+b.name+', industrial PDIP',thermal:[b.theta],thermalPage:4,
  functionText:(b.count===8?'Two':'Four')+' rail-to-rail operational amplifiers',functionPage:1,
  currentField:'currentGuidance',currentPage:2,currentText:'±30 mA output and supply pins absolute maximum; analog input current ±2 mA',
  supplyPins:[b.supply,b.ground],support:[],supportField:'supportingCircuitry',bypassSource:microchipAmpSource+'#page=11',
  bypassText:'Bypass VDD to VSS and verify feedback stability for the application',bypassCondition:'Check actual load and circuit stability.',
  geometry:{kind:'dip',first:'1',next:'2',opposite:String(b.count),last:String(b.count/2),pitchMm:2.54,rowSpacingMm:7.62,count:b.count},
  checks:{identity:{section:'Product identification system',detail:b.name+', industrial '+b.count+'-lead PDIP'},
   revision:{section:'Document identification',detail:'DS20001733L'},
   artwork:{section:'Package drawings and pin descriptions',detail:'Generated PDIP projection, 2.54 mm pitch and 7.62 mm row spacing'},
   pinout:{section:'Pin descriptions, section 3',detail:'All '+b.count+' pin functions match the package diagram'},
   operatingLimits:{section:'DC electrical specifications, page 3',detail:'1.8–6.0 V supply; other parameters characterized at 1.8–5.5 V'},
   absoluteLimits:{section:'Absolute maximum ratings, page 2',detail:'7 V supply, ±2 mA analog input, ±30 mA output and supply pin stress limits'},
   current:{section:'Absolute ratings and DC specifications',detail:'Output short circuit current is typical and depends on supply'},
   thermal:{section:'Temperature specifications, page 4',detail:'PDIP θJA '+b.theta+' °C/W typical; junction maximum 150 °C'},
   interfaces:{section:'Pin descriptions',detail:'Independent analog amplifier channels'},
   supportingCircuitry:{section:'Section 3.3, power supply pins',detail:'Bypass the supply and assess stability with the actual load'}}
 }])))
 manufacturerReviews['physical:b8a2b42ef4d1b6b07f3a']={
  name:'LM317DCYR',variant:'digikey-kicad:Texas Instruments:LM317DCYR:digikey-footprints:SOT-223-4',
  asset:'/assets/parts/b15e6be9c060b458a22b19a44faa9a64451d68e8178413adcdc91afb5ac8010b.svg',
  signature:'492de2420201c094',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/lm317.pdf',
  revision:'SLVS044Z, April 2025; LM317DCYR, DCY SOT-223',
  thermal:[66.8,43.2],thermalMetric:'θJC(top), legacy chip',thermalPage:7,
  functionText:'Adjustable positive linear regulator; tab connected to output pin 2',functionPage:5,
  currentField:'currentGuidance',currentText:'10 mA–1.5 A recommended; actual current depends on headroom and dissipation',
  currentPage:6,supplyPins:['3','2'],support:[],supportField:'supportingCircuitry',
  bypassSource:'https://www.ti.com/lit/ds/symlink/lm317.pdf#page=1',
  bypassText:'Use OUT–ADJ and ADJ–return resistors for voltage regulation',
  bypassCondition:'Bypass and protection depend on the application.',
  geometry:{kind:'tabbed',first:'1',next:'2',last:'3',tab:'4',pitchMm:2.3,tabOffsetMm:5.8,count:4},
  checks:{identity:{section:'Ordering information',detail:'LM317DCYR, DCY SOT-223'},
   revision:{section:'Document footer',detail:'SLVS044Z, April 2025'},
   artwork:{section:'DCY0004A and example board layout, pages 35–36',detail:'Generated footprint projection with 2.3 mm lead pitch and 5.8 mm tab offset'},
   pinout:{section:'Figure 5-1 and pin functions, page 5',detail:'1 ADJ, 2 OUT, 3 IN, 4 OUT tab; tab and pin 2 connected'},
   operatingLimits:{section:'Section 6.3 and 6.6',detail:'1.25–37 V output, 3–40 V differential, 10 mA–1.5 A recommended'},
   absoluteLimits:{section:'Section 6.1',detail:'−0.3 to 40 V input-to-output differential'},
   current:{section:'Section 6.3 and 6.6',detail:'1.5 A recommended maximum subject to dissipation and headroom'},
   thermal:{section:'Sections 6.4 and 6.5',detail:'DCY legacy θJA 66.8 °C/W, θJC(top) 43.2 °C/W; new chip θJA 59.6 °C/W'},
   interfaces:{section:'Figure 5-1',detail:'Three electrical terminals and output tab'},
   supportingCircuitry:{section:'Typical application, page 1',detail:'Two setting resistors; application-dependent bypass and protection'}}
 }
 // A centered gull-wing lead must overlap its land even at the documented
 // dimensional extremes. This checks nominal alignment only, not solderability.
 function reviewLandOverlap(p,g){
  const hash=p.asset?.match(/\/([a-f0-9]{64})\.svg$/)?.[1],land=landPatterns[hash],lead=g?.leadEnvelope
  if(g?.kind==='triangle'){
   // Exact measured SVG land geometry, independently replayed by the verification tool.
   if(hash!=='a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b'||
    !lead||!validManufacturerSource(lead.source,'www.onsemi.com')||
    ![lead.span,lead.length,lead.width].every(a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isFinite(n)&&n>0)&&a[0]<=a[1])||
    g.count!==3||Math.abs(g.pitchMm-1.9)>.02||Math.abs(g.landRowMm-2.1)>.02)return null
   const across=Math.min(1.7,lead.span[0]/2)-Math.max(.4,lead.span[1]/2-lead.length[0])
   const along=Math.min(.6,lead.width[0],(.6+lead.width[0])/2-.07)
   if(across<=0||along<=0||lead.width[1]>.6)return null
   return {scope:'nominal-centered-lead-overlap',minimumAcrossMm:+across.toFixed(3),minimumAlongMm:+along.toFixed(3),
    source:lead.source,landPatternMatchesExample:null}
  }
  if(!land||!lead||![lead.span,lead.length,lead.width].every(a=>Array.isArray(a)&&a.length===2&&
    a.every(n=>Number.isFinite(n)&&n>0)&&a[0]<=a[1])||land.count!==g.count||Math.abs(land.pitch-g.pitchMm)>.02||
   Math.abs(land.rowSpacing-g.rowSpacingMm)>.02||!['www.ti.com','www.st.com'].some(host=>validManufacturerSource(lead.source,host)))return null
  const inner=Math.max(0,land.rowSpacing/2-land.padAcrossRow/2),outer=land.rowSpacing/2+land.padAcrossRow/2
  const leadInnerMax=lead.span[1]/2-lead.length[0],leadOuterMin=lead.span[0]/2
  const across=Math.min(outer,leadOuterMin)-Math.max(inner,leadInnerMax)
  const along=Math.min(land.padAlongRow,lead.width[0])
  if(across<=0||along<=0||land.padAlongRow>=land.pitch||lead.width[1]>land.padAlongRow)return null
  return {scope:'nominal-centered-lead-overlap',minimumAcrossMm:+across.toFixed(3),minimumAlongMm:+along.toFixed(3),
   source:lead.source,landPatternMatchesExample:compareLandPattern(land).matchesExample}
 }
 for(const [id,b] of Object.entries(axialDiodes)){
  const source='https://www.onsemi.com/pub/Collateral/1N5817-D.PDF'
  manufacturerReviews[id]={name:b.name,variant:'digikey-kicad:ON Semiconductor:'+b.name+':digikey-footprints:DO-41',
   asset:'/assets/parts/65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06.svg',
   signature:'d648e00bbc02ef2f',runtimeSignature:'0e1410a22d8a5290',manufacturerHost:'www.onsemi.com',source,revision:'1N5817/D Rev 11, Case 59-10 Issue U',
   thermal:[80],thermalPage:2,functionText:'Schottky barrier rectifier',functionPage:1,currentText:'1 A average rectified under specified conditions',
   currentField:'forwardCurrentGuidance',currentPage:2,terminalPins:['A','K'],support:[],
   supportField:'surgeGuidance',bypassText:'25 A nonrepetitive surge for one cycle',
   bypassSource:source+'#page=2',bypassCondition:'Half-wave 60 Hz, TL = 70 °C; repetitive surges need separate analysis.',
   geometry:{kind:'axial',first:'K',last:'A',spanMm:9.2,count:2},
   checks:{
    identity:{section:'Ordering information',detail:b.name+' axial lead'},
    revision:{section:'Document revision',detail:'Rev 11, August 2021'},
    artwork:{section:'Case 59-10 outline',detail:'DO-41 generated footprint projection, 9.2 mm pad spacing; lead forming is assembly dependent'},
    pinout:{section:'Case 59-10 style 1',detail:'Cathode band K, anode A'},
    operatingLimits:{section:'Maximum ratings',detail:b.reverse+' V DC blocking and repetitive reverse voltage'},
    absoluteLimits:{section:'Maximum ratings',detail:'1 A average, '+b.reverse+' V reverse; derating applies'},
    current:{section:'Maximum ratings',detail:'1 A average at specified conditions; 25 A nonrepetitive one-cycle surge'},
    thermal:{section:'Thermal characteristics and note 3',detail:'80 °C/W with specified PCB mounting; reverse thermal runaway matters'},
    interfaces:{section:'Case 59-10 style 1',detail:'Polarized anode and cathode'},
    supportingCircuitry:{section:'Note 3',detail:'Thermal derating and reverse dissipation depend on application; no fixed external component specified'}
   }}
 }
 for(const [id,b] of Object.entries(fastDiodeBatch)){
  manufacturerReviews[id]={name:b.name,variant:b.variant,asset:b.asset,signature:b.signature,runtimeSignature:b.signature,manufacturerHost:b.host,source:b.source,revision:b.revision,thermal:[],powerDissipation:{source:b.source+'#page=2',value:'Package dissipation is limited by the manufacturer current and temperature conditions',condition:'The datasheet rating is conditional; actual board thermal performance remains unknown.'},thermalPage:2,functionText:'High-speed switching diode',functionPage:1,currentText:b.current+' A average/rectified under the documented conditions',currentField:'forwardCurrentMaxA',currentPage:2,terminalPins:['A','K'],support:[],supportField:'supportingCircuitry',bypassText:b.surge,bypassSource:b.source+'#page=2',bypassCondition:'Treat surge as a nonrepetitive rating and evaluate the actual current waveform and thermal state.',geometry:{kind:'axial',first:'K',last:'A',spanMm:b.spanMm,count:2},checks:{identity:{section:'Ordering information',detail:b.name+' exact '+b.package+' orderable'},revision:{section:'Document revision',detail:b.revision},artwork:{section:'Package outline',detail:'Generated '+b.package+' projection bound to the exact asset hash and terminal geometry'},pinout:{section:'Polarity marking and package drawing',detail:'Cathode K and anode A match the manufacturer polarity marking'},operatingLimits:{section:'Maximum ratings',detail:b.reverse+' V repetitive reverse and '+b.current+' A average forward under stated conditions'},absoluteLimits:{section:'Maximum ratings',detail:'Voltage and current values are stress limits; do not treat them as a recommended rail'},current:{section:'Electrical characteristics / maximum ratings',detail:b.current+' A forward and '+b.surge+' nonrepetitive surge'},thermal:{section:'Thermal conditions',detail:'The source conditions are retained; assembled-board thermal performance remains an explicit unknown'},interfaces:{section:'Polarity and switching behavior',detail:'Two-terminal polarized diode; cathode and anode are distinct electrical terminals'},supportingCircuitry:{section:'Application and derating notes',detail:'No fixed external component is mandated; use current limiting and evaluate reverse, surge and thermal conditions'}}}
 }
 for(const id of Object.keys(fastDiodeBatch))manufacturerReviews[id].sourceSignatures=[fastDiodeBatch[id].signature,fastDiodeSourceSignatures[id]]
 for(const id of Object.keys(fastDiodeBatch))manufacturerReviews[id].currentText=fastDiodeBatch[id].current
 for(const [id,b] of Object.entries(rectifierBatch))manufacturerReviews[id]={name:b.name,variant:b.variant,asset:'/assets/parts/65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06.svg',signature:b.signature,runtimeSignature:b.signature,manufacturerHost:b.host,source:b.source,revision:b.revision,thermal:[],powerDissipation:{source:b.source+'#page=2',value:'Package dissipation is limited by the manufacturer current and temperature conditions',condition:'Actual board thermal performance remains unknown.'},functionText:'Standard recovery rectifier',functionPage:1,currentText:1,currentField:'forwardCurrentMaxA',currentPage:2,terminalPins:['A','K'],support:[],supportField:'supportingCircuitry',bypassText:'30 A nonrepetitive 8.3 ms surge',bypassSource:b.source+'#page=2',bypassCondition:'Evaluate surge repetition and thermal state.',geometry:{kind:'axial',first:'K',last:'A',spanMm:9.2,count:2},checks:{identity:{section:'Ordering information',detail:b.name+' exact DO-41 orderable'},revision:{section:'Document revision',detail:b.revision},artwork:{section:'DO-41 package drawing',detail:'Generated DO-41 projection bound to the exact asset and terminal geometry'},pinout:{section:'Polarity marking',detail:'Cathode K and anode A match the manufacturer polarity marking'},operatingLimits:{section:'Maximum ratings',detail:b.reverse+' V repetitive reverse and 1 A average forward under stated conditions'},absoluteLimits:{section:'Maximum ratings',detail:'Voltage and current values are stress limits, not a recommended rail'},current:{section:'Maximum ratings',detail:'1 A average forward and 30 A nonrepetitive surge'},thermal:{section:'Thermal conditions',detail:'Source conditions retained; assembled-board thermal performance remains unknown'},interfaces:{section:'Polarity',detail:'Two-terminal polarized diode'},supportingCircuitry:{section:'Application guidance',detail:'No fixed external component mandated; assess current limiting, surge and thermal conditions'}}}
 for(const id of Object.keys(rectifierBatch)){manufacturerReviews[id].sourceSignatures=[rectifierBatch[id].signature];manufacturerReviews[id].runtimeSignature=rectifierRuntimeSignature}
 manufacturerReviews['physical:0c8910cd50c5bfc866ea']={
  name:'1N4007-T',variant:'digikey-kicad:Diodes Incorporated:1N4007-T:digikey-footprints:DO-41',
  asset:'/assets/parts/65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06.svg',
  signature:'d648e00bbc02ef2f',runtimeSignature:'0e1410a22d8a5290',
  manufacturerHost:'www.diodes.com',source:'https://www.diodes.com/datasheet/download/1N4007.pdf',
  revision:'DS28002 Rev. 11-3, July 2024; 1N4007-T DO-41',thermal:[100],thermalPage:2,
  functionText:'Standard recovery rectifier diode',functionPage:1,
  currentText:'1 A average rectified at Ta = 75 °C with leads 9.5 mm from case at ambient; derating applies',
  currentField:'forwardCurrentGuidance',currentPage:2,terminalPins:['A','K'],support:[],
  supportField:'surgeGuidance',bypassText:'30 A nonrepetitive 8.3 ms single half sine-wave surge',
  bypassSource:'https://www.diodes.com/datasheet/download/1N4007.pdf#page=2',
  bypassCondition:'Assess actual surge waveform, repetition and thermal state.',
  geometry:{kind:'axial',first:'K',last:'A',spanMm:9.2,count:2},
  checks:{
   identity:{section:'Ordering information, page 1',detail:'1N4007-T, DO-41 tape and reel order code'},
   revision:{section:'Document footer',detail:'DS28002 Rev. 11-3, July 2024'},
   artwork:{section:'DO-41 package drawing, page 4',detail:'Generated package projection with 9.2 mm footprint pad spacing; lead forming is assembly dependent'},
   pinout:{section:'Polarity marking, page 1',detail:'Band marks cathode K; opposite lead is anode A'},
   operatingLimits:{section:'Maximum ratings, page 2',detail:'1000 V DC blocking and repetitive reverse; 700 V RMS reverse'},
   absoluteLimits:{section:'Maximum ratings, page 2',detail:'1 A average forward under stated thermal conditions; 1000 V reverse'},
   current:{section:'Maximum ratings, page 2',detail:'1 A average rectified; 30 A nonrepetitive 8.3 ms surge'},
   thermal:{section:'Thermal characteristics, page 2',detail:'Typical 100 °C/W θJA; actual mounting affects cooling'},
   interfaces:{section:'Polarity, page 1',detail:'Polarized anode and cathode'},
   supportingCircuitry:{section:'Ratings and derating, page 2',detail:'No fixed external component mandated; assess reverse, forward, surge and thermal conditions'}
  }}
 manufacturerReviews['physical:ee988f1a0f8c5de33912']={
  name:'LM741CN/NOPB',variant:'digikey-kicad:Texas Instruments:LM741CN/NOPB:digikey-footprints:DIP-8_W7.62mm',
  asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',
  signature:'56f57ffa244f4316',runtimeSignature:'c791aee200d7bee6',manufacturerHost:'www.ti.com',
  source:'https://www.ti.com/lit/ds/symlink/lm741.pdf',revision:'SNOSC25D, October 2015; LM741CN/NOPB PDIP-8',
  thermal:[100],thermalPage:4,functionText:'General-purpose single operational amplifier',functionPage:3,
  currentText:'1.7 mA typical, 2.8 mA maximum supply current at 25 °C and ±15 V',currentField:'supplyCurrent',currentPage:5,
  supplyPins:['7','4'],support:[],supportField:'supportingCircuitry',bypassText:'0.1 µF supply bypass capacitor near V+ and V−',
  bypassSource:'https://www.ti.com/lit/ds/symlink/lm741.pdf#page=10',bypassCondition:'Place close to the supply pins; actual feedback and offset-null networks are application dependent.',
  geometry:{kind:'dip',first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8},
  powerDissipation:{source:'https://www.ti.com/lit/ds/symlink/lm741.pdf#page=4',value:'500 mW maximum',condition:'Absolute maximum; derate at elevated temperature.'},
  checks:{
   identity:{section:'Orderable addendum, page 13',detail:'LM741CN/NOPB active production PDIP-8 order code'},
   revision:{section:'Document header and orderable addendum',detail:'SNOSC25D revised October 2015; orderable addendum dated November 2025'},
   artwork:{section:'Device information, page 1',detail:'PDIP-8 generated package projection with nominal 2.54 mm pitch and 7.62 mm row spacing'},
   pinout:{section:'Pin Configuration and Functions, page 3',detail:'Pins 1/5 offset null, 2 inverting, 3 noninverting, 4 V−, 6 output, 7 V+, 8 NC'},
   operatingLimits:{section:'Recommended Operating Conditions, page 4',detail:'LM741C recommended supply magnitude ±10 to ±18 V and 0–70 °C'},
   absoluteLimits:{section:'Absolute Maximum Ratings, page 4',detail:'LM741C ±18 V supply, ±30 V differential input, 500 mW power dissipation; stress limits only'},
   current:{section:'Electrical Characteristics, page 5',detail:'Supply current 1.7 mA typical and 2.8 mA maximum at 25 °C, ±15 V'},
   thermal:{section:'Thermal Information, page 4',detail:'PDIP θJA 100 °C/W; actual board cooling and ambient determine junction temperature'},
   interfaces:{section:'Pin Configuration and Functional Modes, pages 3 and 8',detail:'Single differential amplifier with offset-null inputs, output and dual supplies'},
   supportingCircuitry:{section:'Power Supply Recommendations, page 10',detail:'0.1 µF bypass near supply pins; feedback and offset-null components depend on application'}
  }}
 manufacturerReviews['physical:63a22ee2222f8936f874']={name:'TLV62569',variant:'sparkfun-kicad:TLV62569:SparkFun-Semiconductor-Standard:SOT23-5',asset:'/assets/parts/6e52eb4216329ea87a1d77cd8bbcdc653bb6be7a891a370f75bfa0bf2564bc5b.svg',signature:'9169a995c143c5f5',runtimeSignature:'9169a995c143c5f5',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/tlv62569.pdf',revision:'SLVSDG1C, October 2017; TLV62569DBV SOT23-5',thermal:[188.2],thermalPage:4,functionText:'2 A synchronous step-down buck converter',functionPage:1,currentText:'0–2 A recommended output current; actual thermal and inductor limits apply',currentField:'outputCurrentGuidance',currentPage:4,supplyPins:['4','2'],support:[],supportField:'supportingCircuitry',bypassText:'Use documented input/output capacitors, inductor and external feedback divider',bypassSource:'https://www.ti.com/lit/ds/symlink/tlv62569.pdf#page=13',bypassCondition:'Follow the layout and output-voltage equations; the IC is not a complete converter without external passives.',geometry:{kind:'staggered5',pitchMm:.95,rowSpacingMm:2.6,count:5},checks:{identity:{section:'Device information, page 1',detail:'TLV62569DBV SOT23-5 exact package variant'},revision:{section:'Document header, page 1',detail:'SLVSDG1C revised October 2017'},artwork:{section:'SOT23 package data, page 1',detail:'Generated SOT23-5 projection with 0.95 mm pitch and 2.6 mm row spacing'},pinout:{section:'Pin Configuration and Functions, page 3',detail:'EN 1, GND 2, SW 3, VIN 4, FB 5'},operatingLimits:{section:'Recommended Operating Conditions, page 4',detail:'VIN 2.5–5.5 V, VOUT 0.6 V to VIN, IOUT 0–2 A, TJ −40 to 125 °C'},absoluteLimits:{section:'Absolute Maximum Ratings, page 3',detail:'VIN/EN/PG −0.3 to 6 V; SW and FB limits are pin-specific'},current:{section:'Recommended Operating Conditions, page 4',detail:'2 A output is conditional on inductor, thermal and operating conditions'},thermal:{section:'Thermal Information, page 4',detail:'DBV θJA 188.2 °C/W reference metric'},interfaces:{section:'Functional description, pages 1 and 6',detail:'Synchronous buck converter with EN, SW, FB and no digital bus'},supportingCircuitry:{section:'Layout and application, page 13',detail:'External inductor, capacitors and feedback divider are required'}}};
 manufacturerReviews['physical:63a22ee2222f8936f874'].sourceSignatures=['73bdb01ffa2671f1','9169a995c143c5f5']
 for(const [id,b] of Object.entries(instrumentation)){
  const source='https://www.analog.com/media/en/technical-documentation/data-sheets/'+b.family+'.pdf'
  manufacturerReviews[id]={name:b.name,variant:'digikey-kicad:Analog Devices Inc.:'+b.name+':digikey-footprints:DIP-8_W7.62mm',
   asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',
   signature:'5f47199fd29e2879',runtimeSignature:b.signature,manufacturerHost:'www.analog.com',source,
   revision:b.revision,thermal:[b.theta],thermalPage:b.family==='AD620'?5:9,
   functionText:'Instrumentation amplifier',functionPage:1,currentText:b.current,currentField:'supplyCurrent',
   currentPage:b.family==='AD620'?4:8,supplyPins:['7','4'],support:[],supportField:'gainSetting',
   bypassText:b.gain,bypassSource:source+'#page='+(b.family==='AD620'?15:24),
   bypassCondition:'Leave gain terminals open for unity gain. Choose RG for the required gain and check headroom.',
   geometry:{kind:'dip',first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8},
   checks:{
    identity:{section:'Ordering guide',detail:b.name+' A grade, N PDIP-8'},
    revision:{section:'Document revision',detail:b.revision+'; document revision only'},
    artwork:{section:'Outline dimensions, N-8',detail:'Generated package projection at nominal 2.54 mm pitch and 7.62 mm row spacing'},
    pinout:{section:'Pin configuration, page '+(b.family==='AD620'?1:10),detail:b.labels.join(', ')},
    operatingLimits:{section:'Specifications, power supply',detail:b.range.join('–')+' V supply difference; '+(b.family==='AD623'?'dual supplies require at least ±2.5 V':'dual ±2.3–18 V')},
    absoluteLimits:{section:'Absolute maximum ratings',detail:b.absoluteText},
    current:{section:'Specifications, power supply',detail:b.current},
    thermal:{section:'Absolute maximum ratings, free-air thermal note',detail:'PDIP θJA 95 °C/W; actual board cooling varies'},
    interfaces:{section:'Pin configuration and theory of operation',detail:'Differential analog inputs, reference and analog output'},
    supportingCircuitry:{section:'Gain selection',detail:b.gain+'; unity gain leaves RG open'}
   }}
 }
 const reviewKeys=['identity','revision','artwork','pinout','operatingLimits','absoluteLimits','current','thermal','interfaces','supportingCircuitry']
 function reviewGeometry(p,g){
  if(!g||p.pads?.length!==g.count||![p.widthMM,p.heightMM,p.w,p.h].every(n=>Number.isFinite(n)&&n>0))return null
  if(p.pads.some(q=>!Number.isFinite(q.x)||!Number.isFinite(q.y)))return null
  const pad=id=>p.pads.find(q=>q.id===id)
  const distance=(a,b)=>a&&b?Math.hypot((a.x-b.x)*p.widthMM/p.w,(a.y-b.y)*p.heightMM/p.h):NaN
  if(g.kind==='axial'){
   const a=pad(g.first),b=pad(g.last)
   if(g.count!==2||!a||!b||!Number.isFinite(g.spanMm)||g.spanMm<=0)return null
   const spanMm=distance(a,b)
   return Math.abs(spanMm-g.spanMm)<=.02?{spanMm}:null
  }
  if(g.kind==='tabbed'){
   const a=pad(g.first),b=pad(g.next),c=pad(g.last),tab=pad(g.tab)
   if(g.count!==4||![a,b,c,tab].every(Boolean)||![g.pitchMm,g.tabOffsetMm].every(n=>Number.isFinite(n)&&n>0))return null
   const pitchMm=distance(a,b),secondMm=distance(b,c),tabOffsetMm=distance(b,tab)
   const midpointError=distance(b,{x:(a.x+c.x)/2,y:(a.y+c.y)/2})
   if(Math.abs(pitchMm-g.pitchMm)>.02||Math.abs(secondMm-g.pitchMm)>.02||
    Math.abs(tabOffsetMm-g.tabOffsetMm)>.02||midpointError>.02)return null
   const ax=(c.x-a.x)*p.widthMM/p.w,ay=(c.y-a.y)*p.heightMM/p.h
   const tx=(tab.x-b.x)*p.widthMM/p.w,ty=(tab.y-b.y)*p.heightMM/p.h
   if(Math.abs(ax*tx+ay*ty)/(2*pitchMm)>.02)return null
   return {pitchMm,tabOffsetMm,midpointError}
  }
  if(g.kind==='triangle'){
   const a=pad(g.first),b=pad(g.next),c=pad(g.opposite)
   if(g.count!==3||!a||!b||!c||![g.pitchMm,g.landRowMm].every(n=>Number.isFinite(n)&&n>0))return null
   const pitchMm=distance(a,b),ac=distance(a,c),bc=distance(b,c)
   const expected=Math.hypot(g.landRowMm,g.pitchMm/2)
   if(Math.abs(pitchMm-g.pitchMm)>.02||Math.abs(ac-expected)>.02||Math.abs(bc-expected)>.02)return null
   return {pitchMm,landRowMm:g.landRowMm}
  }
  if(g.kind==='three-lead'){
   const a=pad(g.first),b=pad(g.next),c=pad(g.opposite),d=g.distances
   if(g.count!==3||![a,b,c].every(Boolean)||!d||![d.ab,d.ac,d.bc].every(n=>Number.isFinite(n)&&n>0))return null
   const measured={ab:distance(a,b),ac:distance(a,c),bc:distance(b,c)}
   if(Object.keys(measured).some(k=>Math.abs(measured[k]-d[k])>.02))return null
   return {...measured,scope:'asymmetric three-lead package geometry'}
  }
  if(g.kind==='staggered5'){
   if(g.count!==5||p.pads.length!==5||![g.pitchMm,g.rowSpacingMm].every(n=>Number.isFinite(n)&&n>0))return null
   const [a,b,c,d,e]=['1','2','3','4','5'].map(pad)
   if([a,b,c,d,e].some(v=>!v))return null
   const leftPitch=distance(a,b),leftPitch2=distance(b,c),rightPitch=distance(d,e)
   const rowSpacingMm=distance(a,e),centerError=distance(b,{x:(d.x+e.x)/2,y:(d.y+e.y)/2})
   if([leftPitch,leftPitch2].some(v=>Math.abs(v-g.pitchMm)>.02)||Math.abs(rightPitch-2*g.pitchMm)>.02||
   Math.abs(rowSpacingMm-g.rowSpacingMm)>.02||Math.abs(centerError-g.rowSpacingMm)>.02)return null
   return {pitchMm:leftPitch,rowSpacingMm,centerSpanMm:centerError}
  }
  if(g.kind==='linear'){
   const a=pad(g.first),b=pad(g.next),c=pad(g.last)
   if(g.count!==3||!a||!b||!c||!Number.isFinite(g.pitchMm)||g.pitchMm<=0)return null
   const pitchMm=distance(a,b),secondMm=distance(b,c),spanMm=distance(a,c)
   if(Math.abs(pitchMm-g.pitchMm)>.02||Math.abs(secondMm-g.pitchMm)>.02||
    Math.abs(spanMm-2*g.pitchMm)>.02)return null
   return {pitchMm,spanMm}
  }
  if(g.kind==='twoSided'){
   const sidePins=Number(g.sidePins),pitch=Number(g.pitchMm)
   if(!Number.isInteger(sidePins)||sidePins<2||g.count!==sidePins*2||p.pads.length!==g.count||!Number.isFinite(pitch)||pitch<=0)return null
   const points=p.pads.map(q=>({q,x:q.x*p.widthMM/p.w,y:q.y*p.heightMM/p.h})),minY=Math.min(...points.map(v=>v.y)),maxY=Math.max(...points.map(v=>v.y)),eps=Math.max(.02,pitch*.05)
   const sides=[points.filter(v=>Math.abs(v.y-minY)<=eps).sort((a,b)=>a.x-b.x),points.filter(v=>Math.abs(v.y-maxY)<=eps).sort((a,b)=>b.x-a.x)]
   if(sides.some(side=>side.length!==sidePins))return null
   for(const side of sides)for(let i=1;i<side.length;i++)if(Math.abs(Math.hypot(side[i].x-side[i-1].x,side[i].y-side[i-1].y)-pitch)>.02)return null
   return {pitchMm:pitch,sidePins,sideSpanMm:pitch*(sidePins-1),rowSpacingMm:Math.abs(maxY-minY),twoSided:true}
  }
  if(g.kind==='qfp'){
   const sidePins=Number(g.sidePins),pitch=Number(g.pitchMm)
   if(g.twoSided){
    if(!Number.isInteger(sidePins)||sidePins<2||g.count!==sidePins*2||!Number.isFinite(pitch)||pitch<=0)return null
    const points=p.pads.map(q=>({q,x:q.x*p.widthMM/p.w,y:q.y*p.heightMM/p.h})),minY=Math.min(...points.map(v=>v.y)),maxY=Math.max(...points.map(v=>v.y)),eps=Math.max(.02,pitch*.05)
    const sides=[points.filter(v=>Math.abs(v.y-minY)<=eps).sort((a,b)=>a.x-b.x),points.filter(v=>Math.abs(v.y-maxY)<=eps).sort((a,b)=>b.x-a.x)]
    if(sides.some(side=>side.length!==sidePins))return null
    for(const side of sides)for(let i=1;i<side.length;i++)if(Math.abs(Math.hypot(side[i].x-side[i-1].x,side[i].y-side[i-1].y)-pitch)>.02)return null
    return {pitchMm:pitch,sidePins,sideSpanMm:pitch*(sidePins-1),twoSided:true,rowSpacingMm:Math.abs(maxY-minY)}
   }
   const perimeterCount=sidePins*4
   if(!Number.isInteger(sidePins)||sidePins<2||![perimeterCount,perimeterCount+1].includes(g.count)||!Number.isFinite(pitch)||pitch<=0)return null
   const points=p.pads.map(q=>({q,x:q.x*p.widthMM/p.w,y:q.y*p.heightMM/p.h}))
   if(g.allowIrregularPerimeter){
    const minX=Math.min(...points.map(v=>v.x)),maxX=Math.max(...points.map(v=>v.x)),minY=Math.min(...points.map(v=>v.y)),maxY=Math.max(...points.map(v=>v.y))
    const perimeter=points.filter(v=>!(g.exposedPadId&&v.q.id===g.exposedPadId))
    const nearest=perimeter.map(a=>Math.min(...perimeter.filter(b=>b!==a).map(b=>Math.hypot(a.x-b.x,a.y-b.y))))
    const pitchMatches=nearest.filter(value=>Math.abs(value-pitch)<=.03).length
    const spanX=maxX-minX,spanY=maxY-minY
    if(perimeter.length!==perimeterCount||pitchMatches<Math.ceil(perimeter.length*.8)||spanX<pitch*(sidePins-1)||spanY<pitch*(sidePins-1))return null
    return {pitchMm:pitch,sidePins,sideSpanMm:pitch*(sidePins-1),oppositeCenterMm:{x:spanX,y:spanY},perimeterValidation:'irregular-perimeter-with-exposed-pad'}
   }
   const minX=Math.min(...points.map(v=>v.x)),maxX=Math.max(...points.map(v=>v.x))
   const minY=Math.min(...points.map(v=>v.y)),maxY=Math.max(...points.map(v=>v.y))
   const eps=Math.max(.02,pitch*.05)
   const sides=[
    points.filter(v=>Math.abs(v.x-minX)<=eps).sort((a,b)=>a.y-b.y),
    points.filter(v=>Math.abs(v.y-maxY)<=eps).sort((a,b)=>a.x-b.x),
    points.filter(v=>Math.abs(v.x-maxX)<=eps).sort((a,b)=>b.y-a.y),
    points.filter(v=>Math.abs(v.y-minY)<=eps).sort((a,b)=>b.x-a.x)
   ]
   if(sides.some(side=>side.length!==sidePins))return null
   const pitchErrors=[]
   for(const side of sides)for(let i=1;i<side.length;i++){
    const measured=Math.hypot(side[i].x-side[i-1].x,side[i].y-side[i-1].y)
    pitchErrors.push(Math.abs(measured-pitch))
   }
   if(pitchErrors.some(error=>error>.02))return null
   const spanMm=(side)=>Math.hypot(side.at(-1).x-side[0].x,side.at(-1).y-side[0].y)
   const spans=sides.map(spanMm)
   const expectedSpan=pitch*(sidePins-1)
   if(spans.some(value=>Math.abs(value-expectedSpan)>.02))return null
   const oppositeX=Math.abs(maxX-minX),oppositeY=Math.abs(maxY-minY)
   if(Number.isFinite(g.oppositeCenterMm)&&
      (Math.abs(oppositeX-g.oppositeCenterMm)>.02||Math.abs(oppositeY-g.oppositeCenterMm)>.02))return null
   return {pitchMm:pitch,sidePins,sideSpanMm:expectedSpan,oppositeCenterMm:{x:oppositeX,y:oppositeY}}
  }
  const measured={pitchMm:distance(pad(g.first),pad(g.next)),rowSpacingMm:distance(pad(g.first),pad(g.opposite)),
   rowLengthMm:distance(pad(g.first),pad(g.last))}
  const expected={pitchMm:g.pitchMm,rowSpacingMm:g.rowSpacingMm,rowLengthMm:g.pitchMm*(g.count/2-1)}
  if(Object.keys(expected).some(k=>!Number.isFinite(measured[k])||Math.abs(measured[k]-expected[k])>.02))return null
  for(let i=0;i<g.count;i++)if(!pad(String(i+1)))return null
  for(let i=1;i<g.count/2;i++){
   if(Math.abs(distance(pad(String(i)),pad(String(i+1)))-g.pitchMm)>.02||
      Math.abs(distance(pad(String(g.count-i+1)),pad(String(g.count-i)))-g.pitchMm)>.02||
      Math.abs(distance(pad(String(i)),pad(String(g.count-i+1)))-g.rowSpacingMm)>.02)return null
  }
  return measured
 }
 function validManufacturerSource(source,host){
  const prefix='https://'+String(host||'').toLowerCase()
  return Boolean(host&&typeof source==='string'&&(source.toLowerCase()===prefix||source.toLowerCase().startsWith(prefix+'/')))
 }
 function applyManufacturerReview(p,e,r,signature){
  if(!r||!e||p.name!==r.name||p.variant!==r.variant||p.asset!==r.asset||!['generated-package','source-backed-physical-artwork'].includes(p.assetStatus)||
   e.conflicts?.length||!signature||![...(r.sourceSignatures||[r.signature]),r.runtimeSignature,...(r.runtimeSignatures||[])].includes(signature(p.pads.map(q=>[q.id,q.label,q.x,q.y])))||
   e.packagePinout?.matchedPins!==p.pads.length||e.packagePinout?.totalPins!==p.pads.length||
   !validManufacturerSource(r.source,r.manufacturerHost))return e
  const geometry=reviewGeometry(p,r.geometry)
  if(!geometry||reviewKeys.some(k=>!r.checks?.[k]?.section||!r.checks[k].detail))return e
  const leadOverlap=r.geometry.leadEnvelope?reviewLandOverlap(p,r.geometry):null
  if(r.geometry.leadEnvelope&&!leadOverlap)return e
  const runtimeSignature=signature(p.pads.map(q=>[q.id,e.documentedLabels?.[q.id]||q.label,q.x,q.y]))
  if(![r.runtimeSignature||r.signature,...(r.runtimeSignatures||[])].includes(runtimeSignature))return e
  const checks=Object.fromEntries(reviewKeys.map(k=>[k,{result:'verified',source:r.source,
   section:r.checks[k].section,detail:r.checks[k].detail}]))
  const hasThermalMetric=(Array.isArray(r.thermal)&&[1,2].includes(r.thermal.length)&&r.thermal.every(n=>Number.isFinite(n)&&n>0))||(Number.isFinite(r.thermal)&&r.thermal>0)
  const hasPowerRating=r.powerDissipation&&validManufacturerSource(r.powerDissipation.source,r.manufacturerHost)&&
   typeof r.powerDissipation.value==='string'&&r.powerDissipation.value.length>0
  if((!hasThermalMetric&&!hasPowerRating)||
     !Array.isArray(r.supplyPins||r.terminalPins)||(r.supplyPins||r.terminalPins).length!==2||!r.functionText||!r.currentText)return e
  const field=(value,source,ratingType,condition)=>({value,source,ratingType,condition})
  // Bind the reviewed runtime labels after source-label repairs have been applied.
  e.packagePinout.signature=runtimeSignature
  if(hasThermalMetric)e.fields.thermalResistance=field(r.thermal[0]+' °C/W θJA'+(r.thermal.length>1?'; '+r.thermal[1]+' °C/W '+(r.thermalMetric||'θJC(top)'):''),r.thermalSource||r.source+'#page='+(r.thermalPage||(r.name.startsWith('LM324')?6:5)),
   'thermal-metric','Package reference metrics. Actual board cooling and ambient conditions must be evaluated separately.')
  if(hasPowerRating){
   e.fields.packageDissipation=field(r.powerDissipation.value,r.powerDissipation.source,'absolute-maximum',r.powerDissipation.condition)
   e.packageDissipationLimits={...r.powerDissipation}
  }
  e.fields[r.currentField||(r.name.startsWith('LM')?'currentGuidance':'outputCurrentAbsolute')]=field(r.currentText,r.source+'#page='+(r.currentPage||4),
   'current-guidance','Check absolute limits and characterized operating conditions separately.')
  e.fields.function=field(r.functionText,r.source+'#page='+(r.functionPage||3),'manufacturer-function','Device function.')
  e.fields[r.supportField||'bypass']=field(r.bypassText||'0.1 µF local supply bypass recommended',r.bypassSource||r.source,'application-guidance',r.bypassCondition||'Place near VCC and return.')
  e.supportingRequirements=r.support?r.support.map(s=>({...s,source:s.source||r.bypassSource})):[{kind:'decoupling-capacitor',classification:'recommended',value:'100 nF',
   requiredPads:r.supplyPins.slice(),nonpolar:true,source:r.bypassSource||r.source,
   condition:r.bypassCondition,specification:'Local 0.1 µF bypass capacitor'}]
  e.status='verified'
  e.verification={reviewed:true,source:r.source,scope:'manufacturer-device-profile',revision:r.revision,checks,geometry,
   ...(leadOverlap?{leadOverlap}:{})}
  e.unknownFields=['actual circuit operating conditions','assembled board cooling and manufacturing suitability','silicon lot revision']
  return e
 }
 const deviceEvidenceFor=evidenceFor
 function mcp3008Evidence(p){
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  const asset='/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg'
  const rawSignatures=['750d24595b4db935','d6c16075f2d711b5']
  if(!sig||p?.id!=='physical:4e4378813ed654563017'||p.name!=='MCP3008-I/P'||p.variant!=='digikey-kicad:Microchip Technology:MCP3008-I/P:digikey-footprints:DIP-16_W7.62mm'||p.asset!==asset||p.assetStatus!=='generated-package'||p.pads?.length!==16||!rawSignatures.includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/21295d.pdf',pins=doc+'#page=3',limits=doc+'#page=4',thermal=doc+'#page=24'
  const labels={'1':'CH0','2':'CH1','3':'CH2','4':'CH3','5':'CH4','6':'CH5','7':'CH6','8':'CH7','9':'DGND','10':'CS/SHDN','11':'DIN','12':'DOUT','13':'CLK','14':'AGND','15':'VREF','16':'VDD'}
  const field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,thermal],conflicts:[],documentedLabels:labels,
   documentedKinds:Object.fromEntries(Object.keys(labels).map(k=>[k,['9','14'].includes(k)?'ground':['15','16'].includes(k)?'power':['10','11','13'].includes(k)?'input':k==='12'?'output':'input'])),
   packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:16,totalPins:16,signature:sig(p.pads.map(q=>[q.id,labels[q.id],q.x,q.y]))},
   fields:{pinFunctions:field(labels,pins,'manufacturer-pinout'),operatingVoltage:field('2.7–5.5 V VDD',limits,'recommended-operating','ADC conversion and digital interface require the documented supply range.',{minimum:2.7,maximum:5.5,unit:'V'}),
    supplyAbsolute:field('−0.6 V to VDD + 0.6 V on analog/digital inputs; 6.5 V VDD maximum',limits,'absolute-maximum','Stress limits; input current and clamp behavior must be evaluated separately.'),
    analogInputRange:field('AGND to VREF; VREF must not exceed VDD',limits,'recommended-operating','Each channel voltage must remain within the reference-to-ground conversion range.'),
    referenceVoltage:field('VREF is the ADC reference input; 0.1 µF bypass recommended',doc+'#page=9','application-guidance','Reference accuracy and source impedance affect conversion results.'),
    interfaces:field(['SPI-compatible serial interface: CS/SHDN, DIN, DOUT and CLK'],pins,'manufacturer-interface'),
    currentGuidance:field('520 µA typical operating current at 5 V; shutdown current 1 µA maximum',limits,'characterized','Current depends on clock, conversion rate and supply conditions.'),
    thermalResistance:field('85 °C/W θJA reference for PDIP',thermal,'thermal-metric','Actual board copper and ambient conditions determine junction temperature.'),
    supportingCircuitry:field('Reference bypass capacitor and separate analog/digital return layout',doc+'#page=9','application-guidance','Keep VREF quiet and connect AGND/DGND according to the manufacturer layout guidance.')},
   supplyRails:[{pinIds:['16'],groundIds:['9'],minimum:2.7,maximum:5.5,source:limits}],requiredConnections:{pinIds:Object.keys(labels),source:pins},
   terminalVoltageLimits:[{positiveId:'16',negativeId:'9',maximum:6.5,source:limits},{positiveId:'15',negativeId:'14',maximum:5.5,source:limits}],
   interfacesData:{bus:'SPI',pins:{chipSelect:'10',mosi:'11',miso:'12',clock:'13'},channels:['1','2','3','4','5','6','7','8']},
   unknownFields:['actual VREF source impedance and noise','sample-and-hold acquisition settling for each source','assembled thermal rise and conversion accuracy'],conditions:['Generated PDIP-16 projection. Analog input limits are relative to AGND and VREF, not automatically safe for arbitrary sensor outputs.']}
 }
 function mcp3008NdEvidence(p){
  const base=mcp3008Evidence({...p,id:'physical:4e4378813ed654563017',name:'MCP3008-I/P',variant:'digikey-kicad:Microchip Technology:MCP3008-I/P:digikey-footprints:DIP-16_W7.62mm'})
  if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated PDIP-16 projection. Digi-Key -ND is a supplier ordering alias for the documented MCP3008-I/P order code; electrical limits remain from the Microchip datasheet.']}
 }
 function mcp600NdEvidence(p){
  const isFour=p?.id==='physical:6d16244b56e70c9ba805',baseId=isFour?'physical:197c76992d0e8eb0fe09':'physical:90f96ed7fb91440f9dcb'
  const base=microchipAmpEvidence({...p,id:baseId,name:isFour?'MCP6004-I/P':'MCP6002-I/P',variant:'digikey-kicad:Microchip Technology:'+(isFour?'MCP6004-I/P':'MCP6002-I/P')+':digikey-footprints:DIP-'+(isFour?'14_W3mm':'8_W7.62mm')})
  if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated '+(isFour?'PDIP-14':'PDIP-8')+' projection. Digi-Key -ND is a supplier ordering alias; electrical limits remain from Microchip DS20001733L.']}
 }
 function mcp6001Evidence(p){
  const isAlias=p?.id==='physical:8c490636e8176dc4f481',expectedId=isAlias?'physical:8c490636e8176dc4f481':'physical:b74074c1a7a3c257b77c',expectedName=isAlias?'MCP6001T-I/OTCT-ND':'MCP6001T-I/OT',expectedVariant=isAlias?'digikey-kicad:unknown:MCP6001T-I/OTCT-ND:digikey-footprints:SOT-753':'digikey-kicad:Microchip Technology:MCP6001T-I/OT:digikey-footprints:SOT-753',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),asset='/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg'
  if(!sig||p?.id!==expectedId||p.name!==expectedName||p.variant!==expectedVariant||p.assetStatus!=='generated-package'||p.asset!==asset||p.pads?.length!==5||!['2f2779b28f9c14fa','6e5fa240ee5224a4'].includes(sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))))return null
  const doc='https://www.microchip.com/content/dam/mchp/documents/MSLD/ProductDocuments/DataSheets/MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L.pdf',pins=doc+'#page=11',limits=doc+'#page=3',absolute=doc+'#page=2',byNumber=new Map(p.pads.map(q=>[String(q.number),q])),labels={'1':'OUT','2':'VSS','3':'IN+','4':'IN−','5':'VDD'},pinFunctions=Object.fromEntries(Object.entries(labels).map(([n,l])=>[byNumber.get(n).id,l])),field=(value,source,ratingType,condition,normalized)=>({value,source,ratingType,condition,...(normalized?{normalized}:{})})
  return {identity:p.name,variant:p.variant,componentKind:'bare-ic',status:'partial',source:pins,sources:[pins,limits,absolute],conflicts:[],documentedLabels:pinFunctions,documentedKinds:{[byNumber.get('1').id]:'output',[byNumber.get('2').id]:'ground',[byNumber.get('3').id]:'input',[byNumber.get('4').id]:'input',[byNumber.get('5').id]:'power'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:5,totalPins:5,signature:sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))},fields:{pinFunctions:field(pinFunctions,pins,'manufacturer-pinout'),operatingVoltage:field('1.8–6.0 V',limits,'recommended-operating','Other specifications are characterized at 1.8 V and 5.5 V.',{minimum:1.8,maximum:6,unit:'V'}),supplyAbsolute:field('7 V maximum',absolute,'absolute-maximum','Supply differential stress limit.'),currentGuidance:field('±30 mA at output and supply pins; ±2 mA analog input clamp current',absolute,'absolute-maximum','Stress limits, not continuous design targets.'),commonMode:field('VSS − 0.3 V to VDD + 0.3 V',limits,'characterized-range','Compare the actual input source against the selected supply.'),ambientRange:field('−40 to 85 °C',doc+'#page=4','recommended-operating'),supportingCircuitry:field('Bypass VDD to VSS and verify feedback stability for the actual load.',doc+'#page=11','application-guidance','Check actual load, gain network and circuit stability.')},supplyRails:[{pinIds:[byNumber.get('5').id],groundIds:[byNumber.get('2').id],minimum:1.8,maximum:6,source:limits}],requiredConnections:{pinIds:p.pads.map(q=>q.id),source:pins},terminalVoltageLimits:[{positiveId:byNumber.get('5').id,negativeId:byNumber.get('2').id,maximum:7,source:absolute}],amplifierInputs:{channels:[{positiveId:byNumber.get('3').id,negativeId:byNumber.get('4').id}],positiveSupplyId:byNumber.get('5').id,negativeSupplyId:byNumber.get('2').id,commonModeMinOffset:-.3,commonModeMaxOffset:.3,eachInputInRange:true,absoluteMinOffset:-1,absoluteMaximumV:7,absoluteMaxFromSupplyOffset:1,differentialMaximumV:7,differentialFromSupplyOffset:0,operatingSource:limits,absoluteSource:absolute},unknownFields:['actual load, stability and cooling','assembled board suitability'],conditions:[isAlias?'Generated SOT-23-5 projection. Digi-Key -ND is a supplier ordering alias for the documented MCP6001T-I/OT order code.':'Generated SOT-23-5 projection; electrical safety depends on actual load and feedback topology.']}
 }
 function atmegaNdEvidence(p,baseId){
  const base=evidenceFor({...p,id:baseId,name:baseId==='physical:4f17387e6427cf2fe4f5'?'ATMEGA328PB-AU':baseId==='physical:d4830455fe537033ec91'?'ATMEGA328P-PU':baseId==='physical:c9d286f532d20b820760'?'ATMEGA328-PU':baseId==='physical:9f41d7fb6bcd6710b7c3'?'ATMEGA328P-AUR':'ATMEGA328P-AU',variant:baseId==='physical:4f17387e6427cf2fe4f5'?'digikey-kicad:Microchip Technology:ATMEGA328PB-AU:digikey-footprints:TQFP-32_7x7mm':baseId==='physical:d4830455fe537033ec91'?'digikey-kicad:Microchip Technology:ATMEGA328P-PU:digikey-footprints:DIP-28_W7.62mm':baseId==='physical:c9d286f532d20b820760'?'digikey-kicad:Microchip Technology:ATMEGA328-PU:digikey-footprints:DIP-28_W7.62mm':'digikey-kicad:Microchip Technology:'+(baseId==='physical:9f41d7fb6bcd6710b7c3'?'ATMEGA328P-AUR':'ATMEGA328P-AU')+':digikey-footprints:TQFP-32_7x7mm'})
  if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated '+(p.pads.length===28?'DIP-28':'TQFP-32')+' projection. Digi-Key -ND suffix is a supplier ordering alias; electrical limits remain bound to the exact Microchip order code and datasheet.']}
 }
 function attiny84Evidence(p){
  const source='https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf',names=['VCC','PB0','PB1','PB3','PB2','PA7','PA6','PA5','PA4','PA3','PA2','PA1','PA0','GND']
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p?.name!=='ATTINY84A-PU'||p.variant!=='digikey-kicad:Microchip Technology:ATTINY84A-PU:digikey-footprints:DIP-14_W3mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg'||p.pads?.length!==14||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='5009012c6c057932')return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(names.some((n,i)=>byNumber.get(String(i+1))?.label!==n))return null
  const ids=ns=>ns.map(n=>byNumber.get(String(n)).id),pinFunctions=Object.fromEntries(names.map((n,i)=>[byNumber.get(String(i+1)).id,n])),limits=source+'#page=181',pins=source+'#page=12'
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=30'],status:'partial',conflicts:[],fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'1.8–5.5 V, subject to clock frequency',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'6.0 V maximum',source:limits,ratingType:'absolute-maximum',condition:'Stress limit only.'},ambientRange:{value:'−40 to 85 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['USI','ADC','PWM'],source:source+'#page=2'},supportingCircuitry:{value:'Decouple VCC to GND and keep RESET/clock configuration consistent with the selected fuse settings.',source:source+'#page=30'},ioCurrentAbsolute:{value:'20 mA per I/O; 100 mA total VCC/GND',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'}},supplyRails:[{pinIds:ids(['1']),groundIds:ids(['14']),minimum:1.8,maximum:5.5,source:limits}],requiredConnections:{pinIds:ids(['1','14']),source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,signature:'21acc7471f78eca5'},unknownFields:['complete application current','assembled-board thermal conditions'],conditions:['Generated KiCad package projection; verify the assembled land pattern separately.']}
 }
 function ads1115IdgEvidence(p){
  const source='https://www.ti.com/lit/ds/symlink/ads1115.pdf',pinSource=source+'#page=4',limits=source+'#page=5',names={1:'ADDR',2:'ALRT/RDY',3:'GND',4:'AIN0',5:'AIN1',6:'AIN2',7:'AIN3',8:'VDD',9:'SDA',10:'SCL'}
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p?.name!=='ADS1115IDGST'||p.variant!=='digikey-kicad:Texas Instruments:ADS1115IDGST:digikey-footprints:MSOP-10_W3mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/e3bd92cd1cf4016de848a59db002243c04c3c1fce928c6728ad0d7456540d2a6.svg'||p.pads?.length!==10||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='78aee2a9c655dc7f')return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(Object.entries(names).some(([n,label])=>byNumber.get(n)?.label!==label))return null
  const id=n=>byNumber.get(String(n)).id, labels=Object.fromEntries(Object.entries(names).map(([n,label])=>[id(n),label]))
  return {identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,limits,source+'#page=11'],status:'partial',conflicts:[],fields:{pinFunctions:{value:labels,source:pinSource},supplyGuidance:{value:'2.0–5.5 V VDD',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.3 to 7 V VDD; inputs limited to GND−0.3 through VDD+0.3',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 125 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['I²C'],source:source+'#page=1'},analogInputRange:{value:'AINx inputs must remain between GND and VDD',source:source+'#page=5',ratingType:'recommended-operating'},supportingCircuitry:{value:'Use the documented supply bypass capacitor and configure ADDR for a valid I²C address.',source:source+'#page=11'}},supplyRails:[{pinIds:[id(8)],groundIds:[id(3)],minimum:2,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id(8),id(3)],source:limits},i2cPins:{sdaId:id(9),sclId:id(10),source:pinSource},addressStraps:{pinId:id(1),values:['GND','VDD','SDA','SCL'],source:source+'#page=11'},adcInputs:{pinIds:[id(4),id(5),id(6),id(7)],supplyId:id(8),groundId:id(3),operatingMinOffset:0,operatingMaxOffset:0,absoluteMinOffset:-.3,absoluteMaxOffset:.3,source:source+'#page=5'},packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:10,totalPins:10,signature:'78aee2a9c655dc7f'},unknownFields:['actual source impedance and acquisition settling','assembled-board thermal rise'],conditions:['Generated MSOP-10 package projection; verify assembly land pattern separately.']}
 }
 function ads1015IdgEvidence(p){
  const source='https://www.ti.com/lit/ds/symlink/ads1015.pdf',pinSource=source+'#page=4',limits=source+'#page=5',names={1:'ADDR',2:'ALRT/RDY',3:'GND',4:'AIN0',5:'AIN1',6:'AIN2',7:'AIN3',8:'VDD',9:'SDA',10:'SCL'}
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p?.name!=='ADS1015IDGST'||p.variant!=='digikey-kicad:Texas Instruments:ADS1015IDGST:digikey-footprints:MSOP-10_W3mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/e3bd92cd1cf4016de848a59db002243c04c3c1fce928c6728ad0d7456540d2a6.svg'||p.pads?.length!==10||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='78aee2a9c655dc7f')return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(Object.entries(names).some(([n,label])=>byNumber.get(n)?.label!==label))return null
  const id=n=>byNumber.get(String(n)).id,labels=Object.fromEntries(Object.entries(names).map(([n,label])=>[id(n),label]))
  return {identity:p.name,variant:p.variant,source:pinSource,sources:[pinSource,limits,source+'#page=11'],status:'partial',conflicts:[],fields:{pinFunctions:{value:labels,source:pinSource},supplyGuidance:{value:'2.0–5.5 V VDD',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.3 to 7 V VDD; inputs limited to GND−0.3 through VDD+0.3',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 125 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['I²C'],source:source+'#page=1'},analogInputRange:{value:'AINx inputs must remain between GND and VDD',source:source+'#page=5',ratingType:'recommended-operating'},supportingCircuitry:{value:'Use the documented supply bypass capacitor and configure ADDR for a valid I²C address.',source:source+'#page=11'}},supplyRails:[{pinIds:[id(8)],groundIds:[id(3)],minimum:2,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id(8),id(3)],source:limits},i2cPins:{sdaId:id(9),sclId:id(10),source:pinSource},addressStraps:{pinId:id(1),values:['GND','VDD','SDA','SCL'],source:source+'#page=11'},adcInputs:{pinIds:[id(4),id(5),id(6),id(7)],supplyId:id(8),groundId:id(3),operatingMinOffset:0,operatingMaxOffset:0,absoluteMinOffset:-.3,absoluteMaxOffset:.3,source:source+'#page=5'},packagePinout:{scope:'manufacturer-package-pinout',source:pinSource,matchedPins:10,totalPins:10,signature:'78aee2a9c655dc7f'},unknownFields:['actual source impedance and acquisition settling','assembled-board thermal rise'],conditions:['Generated MSOP-10 package projection; verify assembly land pattern separately.']}
 }
 function sn74ahct125Evidence(p){
  const source='https://www.ti.com/lit/ds/symlink/sn74ahct125.pdf',pins=source+'#page=4',limits=source+'#page=5',names={'1':'1~OE','2':'1A','3':'1Y','4':'2~OE','5':'2A','6':'2Y','7':'GND','8':'3Y','9':'3A','10':'3~OE','11':'4Y','12':'4A','13':'4~OE','14':'VCC'}
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p?.name!=='SN74AHCT125N'||p.variant!=='digikey-kicad:Texas Instruments:SN74AHCT125N:digikey-footprints:DIP-14_W3mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg'||p.pads?.length!==14||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='bf26d1f4d1a6d45e')return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(Object.entries(names).some(([n,label])=>byNumber.get(n)?.label!==label))return null
  const labels=Object.fromEntries(Object.entries(names).map(([n,label])=>[byNumber.get(n).id,label])),id=n=>byNumber.get(String(n)).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=7'],status:'partial',conflicts:[],fields:{pinFunctions:{value:labels,source:pins},supplyGuidance:{value:'4.5–5.5 V recommended operating supply',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.5 to 7 V VCC; inputs limited to −0.5 to VCC+0.5',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 125 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['four non-inverting tri-state buffers'],source:source+'#page=1'},logicThresholds:{value:'Inputs use TTL-compatible AHCT thresholds; verify VIH/VIL against the actual driver rail.',source:source+'#page=5'},supportingCircuitry:{value:'Tie each active-low OE to a documented logic state and decouple VCC to GND.',source:source+'#page=7'}},supplyRails:[{pinIds:[id(14)],groundIds:[id(7)],minimum:4.5,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id(14),id(7)],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,signature:'bf26d1f4d1a6d45e'},unknownFields:['actual output loading and switching frequency','assembled-board thermal rise'],conditions:['Generated PDIP-14 package projection; output-enable timing and load capacitance remain application-dependent.']}
 }
 function sn74ls14Evidence(p){
  const source='https://www.ti.com/lit/ds/symlink/sn74ls14.pdf',pins=source+'#page=4',limits=source+'#page=5',labels={'connector0':'1A','connector1':'1Y','connector2':'2A','connector3':'2Y','connector4':'3A','connector5':'3Y','connector6':'GND','connector7':'4Y','connector8':'4A','connector9':'5Y','connector10':'5A','connector11':'6Y','connector12':'6A','connector13':'VCC'}
  const sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p?.name!=='SN74LS14N'||p.variant!=='6c827eae3a7dcd0ffcc417254b4159b0'||p.assetStatus!=='source-backed-physical-artwork'||p.asset!=='/assets/parts/316449d80a11faa112e849bbcb190e3629c211dbb4a2ac3523e707ccaf0f3821.svg'||p.pads?.length!==14||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='1219d4040dfbd1d8')return null
  if(Object.entries(labels).some(([id,label])=>p.pads.find(q=>q.id===id)?.label!==label))return null
  const pinFunctions=Object.fromEntries(Object.entries(labels).map(([id,label])=>[id,label]))
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits],status:'partial',conflicts:[],documentedLabels:labels,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'4.75–5.25 V recommended VCC',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'7 V VCC maximum; inputs limited to −0.5 through VCC+0.5',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'0 to 70 °C for the N grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:['six Schmitt-trigger inverters'],source:source+'#page=1'},logicThresholds:{value:'Schmitt-trigger VIH/VIL thresholds are supply-dependent; compare the actual driver and rail.',source:source+'#page=5'},supportingCircuitry:{value:'Decouple VCC to GND and do not leave unused inputs floating.',source:source+'#page=7'}},supplyRails:[{pinIds:['connector13'],groundIds:['connector6'],minimum:4.75,maximum:5.25,source:limits}],requiredConnections:{pinIds:['connector13','connector6'],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,signature:'1219d4040dfbd1d8'},unknownFields:['actual output loading and switching frequency','assembled-board thermal rise'],conditions:['Source-backed Fritzing physical artwork is retained; terminal coordinates are not replaced by a generated package.']}
 }
 function sn74lsQuadEvidence(p,config){
  const source=config.source,pins=source+'#page=4',limits=source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  if(p?.id!==config.id||p.name!==config.name||p.variant!==config.variant||p.assetStatus!=='generated-package'||p.asset!==config.asset||p.pads?.length!==14||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!==config.signature)return null
  if(config.labels.some((label,i)=>p.pads[i]?.label!==label))return null
  const labels=Object.fromEntries(p.pads.map(q=>[q.id,q.label])),gnd=p.pads.find(q=>q.number==='7')?.id,vcc=p.pads.find(q=>q.number==='14')?.id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits],status:'partial',conflicts:[],documentedLabels:labels,fields:{pinFunctions:{value:labels,source:pins},supplyGuidance:{value:'4.75–5.25 V recommended VCC',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'7 V VCC maximum; inputs limited to −0.5 through VCC+0.5',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'0 to 70 °C for the N grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:[config.functionText],source:source+'#page=1'},logicThresholds:{value:'TTL input thresholds and output loading are supply- and application-dependent; compare the actual driver and load.',source:source+'#page=5'},supportingCircuitry:{value:'Decouple VCC to GND and do not leave unused inputs floating.',source:source+'#page=7'}},supplyRails:[{pinIds:[vcc],groundIds:[gnd],minimum:4.75,maximum:5.25,source:limits}],requiredConnections:{pinIds:[vcc,gnd],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,signature:config.signature},unknownFields:['actual output loading and switching frequency','assembled-board thermal rise'],conditions:['Generated PDIP-14 package projection; verify assembly land pattern separately.']}
 }
 function mcp23017SpEvidence(p){
  const source='https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf',pins=source+'#page=4',limits=source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),labels=['GPB0','GPB1','GPB2','GPB3','GPB4','GPB5','GPB6','GPB7','VDD','VSS','NC','SCK','SDA','NC','A0','A1','A2','~RESET','INTB','INTA','GPA0','GPA1','GPA2','GPA3','GPA4','GPA5','GPA6','GPA7']
  if(p?.id!=='physical:2e413af9c91e910f65d5'||p.name!=='MCP23017-E/SP'||p.variant!=='digikey-kicad:Microchip Technology:MCP23017-E/SP:digikey-footprints:DIP-28_W7.62mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg'||p.pads?.length!==28||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='e1a9b4426c1c0b04')return null
  if(labels.some((label,i)=>p.pads[i]?.label!==label))return null
  const byLabel=label=>p.pads.find(q=>q.label===label)?.id,pinFunctions=Object.fromEntries(p.pads.map(q=>[q.id,q.label])),vdd=byLabel('VDD'),vss=byLabel('VSS')
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=20'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'1.8–5.5 V VDD',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.6 to 6.5 V VDD; input pins limited relative to VSS/VDD',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C for the E grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:['I²C or SPI serial interface','16 GPIO pins'],source:source+'#page=1'},logicThresholds:{value:'GPIO VIH/VIL and input leakage depend on VDD; compare the actual controller rail.',source:limits},supportingCircuitry:{value:'Decouple VDD to VSS, configure A0–A2 for the I²C address, and hold ~RESET in a documented state.',source:source+'#page=20'}},supplyRails:[{pinIds:[vdd],groundIds:[vss],minimum:1.8,maximum:5.5,source:limits}],requiredConnections:{pinIds:[vdd,vss],source:limits},i2cPins:{sdaId:byLabel('SDA'),sclId:byLabel('SCK'),source:pins},addressStraps:{pinIds:[byLabel('A0'),byLabel('A1'),byLabel('A2')],values:['VSS','VDD'],source:source+'#page=20'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:28,totalPins:28,signature:'e1a9b4426c1c0b04'},unknownFields:['assembled-board thermal rise','actual interrupt pull-up value'],conditions:['Generated PDIP-28 package projection; electrical profile is for the exact MCP23017-E/SP order code.']}
 }
 function mcp23017SoEvidence(p){
  const source='https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf',pins=source+'#page=4',limits=source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),labels=['GPB0','GPB1','GPB2','GPB3','GPB4','GPB5','GPB6','GPB7','VDD','VSS','NC','SCK','SDA','NC','A0','A1','A2','~RESET','INTB','INTA','GPA0','GPA1','GPA2','GPA3','GPA4','GPA5','GPA6','GPA7']
  if(p?.id!=='physical:9c508ac3ee90d564d869'||p.name!=='MCP23017-E/SO'||p.variant!=='digikey-kicad:Microchip Technology:MCP23017-E/SO:digikey-footprints:SOIC-28_W7.5mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/ac169f8dccf85abf57f4526f562006a9ee65e54a3082bf0e57a0e3bf088f9480.svg'||p.pads?.length!==28||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='8b06716219dbeb34')return null
  if(labels.some((label,i)=>p.pads[i]?.label!==label))return null
  const byLabel=label=>p.pads.find(q=>q.label===label)?.id,pinFunctions=Object.fromEntries(p.pads.map(q=>[q.id,q.label])),vdd=byLabel('VDD'),vss=byLabel('VSS')
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=20'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'1.8–5.5 V VDD',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.6 to 6.5 V VDD; input pins limited relative to VSS/VDD',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C for the E grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:['I²C or SPI serial interface','16 GPIO pins'],source:source+'#page=1'},logicThresholds:{value:'GPIO VIH/VIL and input leakage depend on VDD; compare the actual controller rail.',source:limits},supportingCircuitry:{value:'Decouple VDD to VSS, configure A0–A2 for the I²C address, and hold ~RESET in a documented state.',source:source+'#page=20'}},supplyRails:[{pinIds:[vdd],groundIds:[vss],minimum:1.8,maximum:5.5,source:limits}],requiredConnections:{pinIds:[vdd,vss],source:limits},i2cPins:{sdaId:byLabel('SDA'),sclId:byLabel('SCK'),source:pins},addressStraps:{pinIds:[byLabel('A0'),byLabel('A1'),byLabel('A2')],values:['VSS','VDD'],source:source+'#page=20'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:28,totalPins:28,signature:'8b06716219dbeb34'},unknownFields:['assembled-board thermal rise','actual interrupt pull-up value'],conditions:['Generated SOIC-28 package projection; electrical profile is for the exact MCP23017-E/SO order code.']}
 }
 function mcp23017NdEvidence(p){
  const isSo=p?.id==='physical:ef71798c4c7cd5093202',baseId=isSo?'physical:9c508ac3ee90d564d869':'physical:2e413af9c91e910f65d5'
  const base=isSo?mcp23017SoEvidence({...p,id:baseId,name:'MCP23017-E/SO',variant:'digikey-kicad:Microchip Technology:MCP23017-E/SO:digikey-footprints:SOIC-28_W7.5mm'}):mcp23017SpEvidence({...p,id:baseId,name:'MCP23017-E/SP',variant:'digikey-kicad:Microchip Technology:MCP23017-E/SP:digikey-footprints:DIP-28_W7.62mm'})
  if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated '+(isSo?'SOIC-28':'PDIP-28')+' package projection. Digi-Key -ND is a supplier ordering suffix for the documented MCP23017 package; electrical limits remain from the Microchip device datasheet.']}
 }
 const attiny85Configs={
  'physical:a7571aac461d319a4aa5':{id:'physical:a7571aac461d319a4aa5',name:'ATTINY45-20PU',variant:'digikey-kicad:Microchip Technology:ATTINY45-20PU:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'b82fc6e18fa2989b',geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}},
  'physical:4109d37cd337d002606b':{id:'physical:4109d37cd337d002606b',name:'ATTINY85-20PU',variant:'digikey-kicad:Microchip Technology:ATTINY85-20PU:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'b82fc6e18fa2989b',geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}},
  'physical:5bf6a481d84d0e19839a':{id:'physical:5bf6a481d84d0e19839a',name:'ATTINY85-20SU',variant:'digikey-kicad:Microchip Technology:ATTINY85-20SU:digikey-footprints:SOIC-8_W5.3mm',asset:'/assets/parts/fed122d5bdd30ed25442eea1bfe4d4cef3e31a559a6a3037fbed47d482733840.svg',signature:'ab9c7e9917a36613',geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:1.27,rowSpacingMm:4.93,count:8}}
  ,'physical:f89463d9a1c477125ef8':{id:'physical:f89463d9a1c477125ef8',name:'ATTINY85-20PU-ND',variant:'digikey-kicad:unknown:ATTINY85-20PU-ND:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'b82fc6e18fa2989b',geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}}
  ,'physical:fce910044ddb3a70262d':{id:'physical:fce910044ddb3a70262d',name:'ATTINY85-20SU-ND',variant:'digikey-kicad:unknown:ATTINY85-20SU-ND:digikey-footprints:SOIC-8_W5.3mm',asset:'/assets/parts/fed122d5bdd30ed25442eea1bfe4d4cef3e31a559a6a3037fbed47d482733840.svg',signature:'ab9c7e9917a36613',geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:1.27,rowSpacingMm:4.93,count:8}}
 }
 const timer555Configs={
  'physical:8b0e3c159ec85b651140':{id:'physical:8b0e3c159ec85b651140',name:'TLC555CDR',variant:'digikey-kicad:Texas Instruments:TLC555CDR:digikey-footprints:SOIC-8_W3.9mm',asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',signature:'53cb327ad0d8d76e',source:'https://www.ti.com/lit/ds/symlink/tlc555.pdf',labels:{1:'GND',2:'TRIG',3:'OUT',4:'RESET',5:'CONT',6:'THRES',7:'DISCH',8:'VDD'},supply:'2–15 V operating supply',absolute:'18 V maximum VDD',minimum:2,maximum:15,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:1.27,rowSpacingMm:4.9,count:8}},
  'physical:6ee84e54423f4c237f2e':{id:'physical:6ee84e54423f4c237f2e',name:'TLC555CP',variant:'digikey-kicad:Texas Instruments:TLC555CP:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'ea9e4220a06c8722',source:'https://www.ti.com/lit/ds/symlink/tlc555.pdf',labels:{1:'GND',2:'TRIG',3:'OUT',4:'RESET',5:'CONT',6:'THRES',7:'DISCH',8:'VDD'},supply:'2–15 V operating supply',absolute:'18 V maximum VDD',minimum:2,maximum:15,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}},
  'physical:8d1b79b8e6cd8a49fa68':{id:'physical:8d1b79b8e6cd8a49fa68',name:'LM555CN/NOPB',variant:'digikey-kicad:Texas Instruments:LM555CN/NOPB:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'019ef9f3c30ebf49',source:'https://www.ti.com/lit/ds/symlink/lm555.pdf',labels:{1:'GND',2:'TRIG',3:'OUT',4:'~RST',5:'CONT',6:'THR',7:'DIS',8:'VDD'},supply:'4.5–16 V operating supply',absolute:'18 V maximum VDD',minimum:4.5,maximum:16,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}}
 }
 const lm386Configs={
  'physical:5538e137459f52db55f7':{id:'physical:5538e137459f52db55f7',name:'LM386MX-1/NOPB',variant:'digikey-kicad:Texas Instruments:LM386MX-1/NOPB:digikey-footprints:SOIC-8_W3.9mm',asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',signature:'318c7b0233f4592c',signatures:['318c7b0233f4592c','53a6369232158950'],supply:'4–12 V operating supply',minimum:4,maximum:12,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:1.27,rowSpacingMm:4.9,count:8}},
  'physical:9e83b04b0950dbe3a101':{id:'physical:9e83b04b0950dbe3a101',name:'LM386N-1/NOPB',variant:'digikey-kicad:Texas Instruments:LM386N-1/NOPB:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'903c13b43f1c4570',signatures:['903c13b43f1c4570','0b2e3d2c961ef85c'],supply:'4–12 V operating supply',minimum:4,maximum:12,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}},
  'physical:32d2ed88afa7472184fe':{id:'physical:32d2ed88afa7472184fe',name:'LM386N-3/NOPB',variant:'digikey-kicad:Texas Instruments:LM386N-3/NOPB:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'903c13b43f1c4570',signatures:['903c13b43f1c4570','0b2e3d2c961ef85c'],supply:'4–12 V operating supply',minimum:4,maximum:12,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}},
  'physical:20db555731c7bdfa2f34':{id:'physical:20db555731c7bdfa2f34',name:'LM386N-4/NOPB',variant:'digikey-kicad:Texas Instruments:LM386N-4/NOPB:digikey-footprints:DIP-8_W7.62mm',asset:'/assets/parts/27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1.svg',signature:'903c13b43f1c4570',signatures:['903c13b43f1c4570','0b2e3d2c961ef85c'],supply:'5–18 V operating supply',minimum:5,maximum:18,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:2.54,rowSpacingMm:7.62,count:8}}
  ,'physical:a597acc4d944a9fe07f4':{id:'physical:a597acc4d944a9fe07f4',name:'LM386MX-1/NOPBCT-ND',variant:'digikey-kicad:unknown:LM386MX-1/NOPBCT-ND:digikey-footprints:SOIC-8_W3.9mm',asset:'/assets/parts/e984a5cf214ce58e3a6d5c8b7a1dba43979946c2790a46586f557d694650b5de.svg',signature:'53a6369232158950',signatures:['53a6369232158950','318c7b0233f4592c'],supply:'4–12 V operating supply',minimum:4,maximum:12,geometry:{first:'1',next:'2',opposite:'8',last:'4',pitchMm:1.27,rowSpacingMm:4.9,count:8}}
 }
 const flipFlopConfigs={
  'physical:3ced56fd109abd0459cf':{id:'physical:3ced56fd109abd0459cf',name:'SN74LS74AN',variant:'digikey-kicad:Texas Instruments:SN74LS74AN:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'eee5ac46ca269bee',source:'https://www.ti.com/lit/ds/symlink/sn74ls74.pdf',labels:['1~CLR','1D','1CLK','1~PRE','1Q','1~Q','GND','2~Q','2Q','2~PRE','2CLK','2D','2~CLR','VCC'],supply:'4.75–5.25 V operating supply',minimum:4.75,maximum:5.25,functionText:'dual positive-edge-triggered D-type flip-flop'},
  'physical:51c44ab3aa6df0316123':{id:'physical:51c44ab3aa6df0316123',name:'CD4013BE',variant:'digikey-kicad:Texas Instruments:CD4013BE:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'36a6661c12212ef4',source:'https://www.ti.com/lit/ds/symlink/cd4013b.pdf',labels:['Q1','~Q1','CLK1','RST1','D1','SET1','VSS','SET2','D2','RES2','CLK2','~Q2','Q2','VDD'],supply:'3–18 V operating supply',minimum:3,maximum:18,functionText:'dual CMOS D-type flip-flop'}
 }
 function attiny85Evidence(p,cfg){
  const source='https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-2586-AVR-8-bit-Microcontroller-ATtiny25-ATtiny45-ATtiny85_Datasheet.pdf',pins=source+'#page=3',limits=source+'#page=182',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),labels={'1':'PB5 · RESET/ADC0/dW','2':'PB3 · XTAL1/CL​​K​​I/ADC3','3':'PB4 · XTAL2/CL​​K​​O/ADC2','4':'GND','5':'PB0 · MOSI/DI/SDA/AIN0/OC0A/OC1A/AREF','6':'PB1 · MISO/DO/AIN1/OC0B/OC1A','7':'PB2 · SCK/USCK/SCL/INT0/ADC1/T0/OC0A/OC1A','8':'VCC'}
  const runtimeSig=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]));if(!cfg||p?.id!==cfg.id||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==8||!sig)return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(['1','2','3','4','5','6','7','8'].some(n=>!byNumber.get(n)||!byNumber.get(n).label.startsWith(labels[n].split(' · ')[0])))return null
  const pinFunctions=Object.fromEntries(Object.entries(labels).map(([n,label])=>[byNumber.get(n).id,label])),id=n=>byNumber.get(n).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=10'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'2.7–5.5 V operating supply; 20 MHz operation requires the high-voltage range',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.5 to 6.0 V VCC and input stress limits',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C for the industrial grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:['USI SPI/I²C serial interface','ADC','hardware PWM'],source:source+'#page=1'},logicThresholds:{value:'GPIO thresholds are VCC-dependent; compare the actual controller rail and clock speed.',source:limits},supportingCircuitry:{value:'Decouple VCC to GND and keep RESET/clock pins in documented states.',source:source+'#page=10'}},supplyRails:[{pinIds:[id('8')],groundIds:[id('4')],minimum:2.7,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id('8'),id('4')],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:8,totalPins:8,signature:cfg.signature},unknownFields:['actual clock frequency margin at the chosen rail','assembled-board thermal rise'],conditions:['Generated package projection; multifunction pin roles remain application-dependent.']}
 }
 function mcp23008Evidence(p){
  const source='https://ww1.microchip.com/downloads/en/DeviceDoc/21919e.pdf',pins=source+'#page=4',limits=source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),labels={1:'SCL',2:'SDA',3:'A2',4:'A1',5:'A0',6:'~RESET',7:'NC',8:'INT',9:'VSS',10:'GP0',11:'GP1',12:'GP2',13:'GP3',14:'GP4',15:'GP5',16:'GP6',17:'GP7',18:'VDD'}
  const actualSig=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]));if(p?.id!=='physical:097e1ae70d2362ca2f3d'||p.name!=='MCP23008-E/P'||p.variant!=='digikey-kicad:Microchip Technology:MCP23008-E/P:digikey-footprints:DIP-18_W7.62mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/693148b9ec30fbc367ee06ed78e975387a808b081edb4fc65b079f9dd9f033f2.svg'||p.pads?.length!==18||!sig||!['d3893eb55f549e13'].includes(actualSig))return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(Object.entries(labels).some(([n,label])=>byNumber.get(n)?.label!==label))return null
  const pinFunctions=Object.fromEntries(Object.entries(labels).map(([n,label])=>[byNumber.get(n).id,label])),id=n=>byNumber.get(String(n)).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=23'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'1.8–5.5 V VDD',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.6 to 6.5 V VDD; input pins limited relative to VSS/VDD',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C for the E grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:['I²C serial interface','8 GPIO pins','interrupt output'],source:source+'#page=1'},logicThresholds:{value:'GPIO VIH/VIL and input leakage depend on VDD; compare the actual controller rail.',source:limits},supportingCircuitry:{value:'Decouple VDD to VSS, configure A0–A2 and hold ~RESET in a documented state.',source:source+'#page=23'}},supplyRails:[{pinIds:[id(18)],groundIds:[id(9)],minimum:1.8,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id(18),id(9)],source:limits},i2cPins:{sdaId:id(2),sclId:id(1),source:pins},addressStraps:{pinIds:[id(3),id(4),id(5)],values:['VSS','VDD'],source:source+'#page=23'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:18,totalPins:18,signature:'d3893eb55f549e13'},unknownFields:['assembled-board thermal rise','actual interrupt pull-up value'],conditions:['Generated PDIP-18 package projection; verify address and reset pull-up implementation in the actual circuit.']}
 }
 function mcp23008NdEvidence(p){
  const base=mcp23008Evidence({...p,id:'physical:097e1ae70d2362ca2f3d',name:'MCP23008-E/P',variant:'digikey-kicad:Microchip Technology:MCP23008-E/P:digikey-footprints:DIP-18_W7.62mm'});if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated PDIP-18 package projection. Digi-Key -ND is a supplier ordering alias for the documented MCP23008 package; verify package and stock lot separately.']}
 }
 function mcp23018SpEvidence(p){
  const source='https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MCP23018-Data-Sheet-DS20002103.pdf',pins=source+'#page=4',limits=source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),labels=['VSS','NC','GPB0','GPB1','GPB2','GPB3','GPB4','GPB5','GPB6','GPB7','VDD','SCL','SDA','NC','ADDR','~RESET','NC','INTB','INTA','GPA0','GPA1','GPA2','GPA3','GPA4','GPA5','GPA6','GPA7','NC']
  if(!p||p.name!=='MCP23018-E/SP'||p.variant!=='digikey-kicad:Microchip Technology:MCP23018-E/SP:digikey-footprints:DIP-28_W7.62mm'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg'||p.pads?.length!==28||!sig||sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]))!=='2ee5d1aa9cea01ce')return null
  if(labels.some((label,i)=>p.pads[i]?.label!==label))return null
  const pinFunctions=Object.fromEntries(p.pads.map(q=>[q.id,q.label])),id=n=>p.pads.find(q=>q.number===String(n)).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=15'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'1.8–5.5 V VDD',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.6 to 6.5 V VDD; input pins limited relative to VSS/VDD',source:limits,ratingType:'absolute-maximum',condition:'Stress limit only.'},ambientRange:{value:'−40 to 125 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['I²C serial interface','16 open-drain GPIO pins'],source:source+'#page=1'},logicThresholds:{value:'GPIO input thresholds and sink current depend on VDD and load; compare the actual controller rail.',source:limits},supportingCircuitry:{value:'Decouple VDD to VSS, configure ADDR and hold ~RESET in a documented state.',source:source+'#page=15'}},supplyRails:[{pinIds:[id(11)],groundIds:[id(1)],minimum:1.8,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id(11),id(1)],source:limits},i2cPins:{sdaId:id(13),sclId:id(12),source:pins},addressStraps:{pinIds:[id(15)],values:['VSS','VDD'],source:source+'#page=13'},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:28,totalPins:28,signature:'2ee5d1aa9cea01ce'},unknownFields:['actual open-drain sink current per pin and total package dissipation','assembled-board thermal rise'],conditions:['Generated PDIP-28 package projection; MCP23018 has open-drain outputs and one hardware address pin.']}
 }
 function mcp23018NdEvidence(p){
  const base=mcp23018SpEvidence({...p,id:'physical:ac13058f87d2cf2eb520',name:'MCP23018-E/SP',variant:'digikey-kicad:Microchip Technology:MCP23018-E/SP:digikey-footprints:DIP-28_W7.62mm'});if(!base)return null
  return {...base,identity:p.name,variant:p.variant,conditions:['Generated PDIP-28 package projection. Digi-Key -ND is a supplier ordering alias for the documented MCP23018 package; verify package and stock lot separately.']}
 }
 function attiny84SsEvidence(p){
  const source='https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf',pins=source+'#page=3',limits=source+'#page=237',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),labels={1:'VCC',2:'XTAL1/PA0',3:'XTAL2/PA1',4:'~RESET/PA2',5:'INT0/PA3',6:'PA7',7:'PB0',8:'PB1',9:'PB2',10:'PB3',11:'PB4',12:'PB5',13:'PB6',14:'GND'}
  const actualSig=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]));if(p?.id!=='physical:9bd90e521599940f2f77'||p.name!=='ATtiny84A-SS'||p.variant!=='sparkfun-kicad:ATtiny84A-SS:SparkFun-Semiconductor-Standard:SO-14'||p.assetStatus!=='generated-package'||p.asset!=='/assets/parts/46dcc92113817fe6a99712f08491791793ea7744ff6f56b355a9c0e6c0446fe5.svg'||p.pads?.length!==14||!sig||!['9bdc0720e26b30e8','b37184fb18e4e1f3'].includes(actualSig))return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));const pinFunctions=Object.fromEntries(Object.entries(labels).map(([n,label])=>[byNumber.get(n).id,label])),id=n=>byNumber.get(String(n)).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=35'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:'1.8–5.5 V operating supply; clock limits are VCC-dependent',source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.5 to 6.0 V VCC and input stress limits',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C for the industrial grade',source:limits,ratingType:'recommended-operating'},interfaces:{value:['TWI/I²C','ADC','hardware PWM'],source:source+'#page=1'},logicThresholds:{value:'GPIO thresholds are VCC-dependent; compare the actual controller rail and load.',source:limits},supportingCircuitry:{value:'Decouple VCC to GND and keep RESET/clock pins in documented states.',source:source+'#page=35'}},supplyRails:[{pinIds:[id(1)],groundIds:[id(14)],minimum:1.8,maximum:5.5,source:limits}],requiredConnections:{pinIds:[id(1),id(14)],source:limits},i2cPins:{sdaId:id(7),sclId:id(9),source:pins},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,signature:'b37184fb18e4e1f3'},unknownFields:['actual clock frequency margin at the chosen rail','assembled-board thermal rise'],conditions:['Generated SO-14 package projection; multifunction pin roles remain application-dependent.']}
 }
 function timer555Evidence(p,cfg){
  const pins=cfg.source+'#page=3',limits=cfg.source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),actualSig=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]));if(!cfg||p?.id!==cfg.id||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==8||!sig||actualSig!==cfg.signature)return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(Object.entries(cfg.labels).some(([n,label])=>byNumber.get(n)?.label!==label))return null
  const pinFunctions=Object.fromEntries(Object.entries(cfg.labels).map(([n,label])=>[byNumber.get(n).id,label])),id=n=>byNumber.get(String(n)).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,cfg.source+'#page=10'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:cfg.supply,source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:cfg.absolute,source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['precision timer','monostable and astable operation','PWM-capable output'],source:cfg.source+'#page=1'},logicThresholds:{value:'TRIG and THRES thresholds are supply-relative; compare the actual source and timing network.',source:limits},supportingCircuitry:{value:'Decouple VDD to GND and dimension timing resistors/capacitors from the actual mode and frequency.',source:cfg.source+'#page=10'}},supplyRails:[{pinIds:[id('8')],groundIds:[id('1')],minimum:cfg.minimum,maximum:cfg.maximum,source:limits}],requiredConnections:{pinIds:[id('8'),id('1')],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:8,totalPins:8,signature:cfg.signature},unknownFields:['actual output load and timing frequency','assembled-board thermal rise'],conditions:['Generated timer package projection; timing and output-current suitability remain topology-dependent.']}
 }
 function lm386Evidence(p,cfg){
  const source='https://www.ti.com/lit/ds/symlink/lm386.pdf',pins=source+'#page=3',limits=source+'#page=4',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),actualSig=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]));
  if(!cfg||p?.id!==cfg.id||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==8||!sig||!(cfg.signatures||[cfg.signature]).includes(actualSig))return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(['1','2','3','4','5','6','7','8'].some(n=>!byNumber.has(n)))return null
  const labels={1:'GAIN',2:'−IN',3:'+IN',4:'GND',5:'OUT',6:'V+',7:'BYPASS',8:'GAIN'},pinFunctions=Object.fromEntries(Object.entries(labels).map(([n,label])=>[byNumber.get(n).id,label])),id=n=>byNumber.get(String(n)).id
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,source+'#page=7'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:cfg.supply,source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.4 to 22 V supply stress limit',source:limits,ratingType:'absolute-maximum',condition:'Stress limit only; use the exact grade operating range.'},ambientRange:{value:'−40 to 85 °C for the commercial/industrial order range',source:limits,ratingType:'recommended-operating'},interfaces:{value:['low-voltage audio input','single-ended power amplifier output'],source:source+'#page=1'},logicThresholds:{value:'Analog input/output device; no digital GPIO thresholds are claimed.',source:pins},supportingCircuitry:{value:'Use the documented bypass and gain-setting capacitors/resistors; output loading and layout remain application-dependent.',source:source+'#page=7'}},supplyRails:[{pinIds:[id('6')],groundIds:[id('4')],minimum:cfg.minimum,maximum:cfg.maximum,source:limits}],requiredConnections:{pinIds:[id('6'),id('4')],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:8,totalPins:8,signature:cfg.signature},unknownFields:['actual speaker load and output thermal rise','assembled-board layout and decoupling quality'],conditions:['Generated package projection; gain network, speaker load and thermal suitability remain topology-dependent.']}
 }
 function flipFlopEvidence(p,cfg){
  const pins=cfg.source+'#page=3',limits=cfg.source+'#page=5',sig=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null),actualSig=sig&&sig(p.pads.map(q=>[q.id,q.label,q.x,q.y]));if(!cfg||p?.id!==cfg.id||p.name!==cfg.name||p.variant!==cfg.variant||p.assetStatus!=='generated-package'||p.asset!==cfg.asset||p.pads?.length!==14||!sig||actualSig!==cfg.signature)return null
  const byNumber=new Map(p.pads.map(q=>[String(q.number),q]));if(cfg.labels.some((label,i)=>byNumber.get(String(i+1))?.label!==label))return null
  const pinFunctions=Object.fromEntries(cfg.labels.map((label,i)=>[byNumber.get(String(i+1)).id,label])),id=n=>byNumber.get(String(n)).id,ground=cfg.name==='CD4013BE'?'7':'7',supply=cfg.name==='CD4013BE'?'14':'14'
  return {identity:p.name,variant:p.variant,source:pins,sources:[pins,limits,cfg.source+'#page=12'],status:'partial',conflicts:[],documentedLabels:pinFunctions,fields:{pinFunctions:{value:pinFunctions,source:pins},supplyGuidance:{value:cfg.supply,source:limits,ratingType:'recommended-operating'},supplyAbsolute:{value:'−0.5 to 7 V input stress for LS logic; 20 V supply stress for CD4013',source:limits,ratingType:'absolute-maximum',condition:'Stress limits only.'},ambientRange:{value:'−40 to 85 °C',source:limits,ratingType:'recommended-operating'},interfaces:{value:['clocked digital storage','asynchronous set/reset'],source:cfg.source+'#page=1'},logicThresholds:{value:'Input thresholds depend on the selected logic family and supply; compare the actual driver rail.',source:limits},supportingCircuitry:{value:'Decouple VCC/VDD to ground and hold unused clock, set and reset inputs at defined levels.',source:cfg.source+'#page=12'}},supplyRails:[{pinIds:[id(supply)],groundIds:[id(ground)],minimum:cfg.minimum,maximum:cfg.maximum,source:limits}],requiredConnections:{pinIds:[id(supply),id(ground)],source:limits},packagePinout:{scope:'manufacturer-package-pinout',source:pins,matchedPins:14,totalPins:14,signature:cfg.signature},unknownFields:['actual clock frequency and edge rate','assembled-board thermal rise'],conditions:['Generated PDIP-14 package projection; input timing and unused-control states remain topology-dependent.']}
 }
 function reviewedEvidenceFor(p){
  if(p?.id==='physical:eb3bcd969d1b69e94cfa')return applyManufacturerReview(p,ads1115IdgEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:1bb69edcc98a31253044')return applyManufacturerReview(p,ads1015IdgEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:bab4f399b7ed8734b795')return applyManufacturerReview(p,sn74ahct125Evidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:5a49a8b7fab04398fcfa')return applyManufacturerReview(p,sn74ls14Evidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  const quad=sn74lsQuadConfigs[p?.id];if(quad)return applyManufacturerReview(p,sn74lsQuadEvidence(p,quad),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:2e413af9c91e910f65d5')return applyManufacturerReview(p,mcp23017SpEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:9c508ac3ee90d564d869')return applyManufacturerReview(p,mcp23017SoEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  const tiny=attiny85Configs[p?.id];if(tiny)return applyManufacturerReview(p,attiny85Evidence(p,tiny),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:097e1ae70d2362ca2f3d')return applyManufacturerReview(p,mcp23008Evidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:b08ba63065fb0e34e554')return applyManufacturerReview(p,mcp23008NdEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:ac13058f87d2cf2eb520')return applyManufacturerReview(p,mcp23018SpEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:724dfa903143ff7fba7d')return applyManufacturerReview(p,mcp23018NdEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:9bd90e521599940f2f77')return applyManufacturerReview(p,attiny84SsEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  const timer=timer555Configs[p?.id];if(timer)return applyManufacturerReview(p,timer555Evidence(p,timer),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  const lm=lm386Configs[p?.id];if(lm)return applyManufacturerReview(p,lm386Evidence(p,lm),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  const ff=flipFlopConfigs[p?.id];if(ff)return applyManufacturerReview(p,flipFlopEvidence(p,ff),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:08cacf54abf58bb7fe0d')return applyManufacturerReview(p,attiny84Evidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  if(p?.id==='physical:44a50fbf503a834280f3'){
   const e=attiny84Evidence({...p,name:'ATTINY84A-PU',variant:'digikey-kicad:Microchip Technology:ATTINY84A-PU:digikey-footprints:DIP-14_W3mm'})
   if(e){e.identity=p.name;e.variant=p.variant;e.conditions=['Generated DIP-14 projection. Digi-Key -ND is a supplier ordering alias for the documented ATTINY84A-PU order code; electrical limits remain bound to Microchip DS40002269A.']}
   return applyManufacturerReview(p,e,manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  }
  if(['physical:ef71798c4c7cd5093202','physical:4be68e09487953d6139e'].includes(p?.id))return applyManufacturerReview(p,mcp23017NdEvidence(p),manufacturerReviews[p.id],root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null))
  const e=deviceEvidenceFor(p)
  if(!e)return null
  const hash=p.asset?.match(/\/([a-f0-9]{64})\.svg$/)?.[1],pattern=landPatterns[hash],source=landSources[p.name]
  if(pattern&&source&&p.pads.length===pattern.count){
   const comparison=compareLandPattern(pattern)
   e.landPatternComparison={...comparison,source,artworkHash:hash}
   const labels={pitch:'pin pitch',rowSpacing:'row spacing',padAlongRow:'pad width along row',padAcrossRow:'pad length across row'}
   e.fields.landPatternComparison={source,ratingType:'manufacturer-example-comparison',
    value:comparison.matchesExample?'Matches TI example pad dimensions':
     'Differs from TI example by '+Object.entries(comparison.deltasMm).filter(([,v])=>v!==0)
      .map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v+' mm').join(', '),
    condition:'Example land pattern only. Alternate land patterns may be valid; assembly suitability remains unverified.'}
   e.sources.push(source)
  }
  const review=manufacturerReviews[p.id]
  const signature=root.CircuitMindPinSignature||(typeof require==='function'?require('./pin-agreement-signature'):null)
  return applyManufacturerReview(p,e,review,signature)
 }
 // The DIP-28 ATmega328P-PU has a complete source-backed pinout, package
 // geometry and documented limits. Keep this review exact to the order code;
 // the TQFP variants retain their explicit land-pattern uncertainty.
 manufacturerReviews['physical:d4830455fe537033ec91']={
  name:'ATMEGA328P-PU',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-PU:digikey-footprints:DIP-28_W7.62mm',
  asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',
  signature:'e65af7cc3eb41066',runtimeSignature:'e65af7cc3eb41066',manufacturerHost:'ww1.microchip.com',
  source:'https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf',
  revision:'DS40002061B; ATmega328P-PU PDIP-28 orderable',thermalSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf#page=308',
  powerDissipation:{source:'https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf#page=308',value:'200 mW maximum package dissipation at 25 °C; derate for ambient and package conditions',condition:'Absolute maximum stress limit; actual board thermal conditions remain unverified.'},
  functionText:'8-bit AVR RISC microcontroller with USART, SPI, TWI, ADC and PWM peripherals',functionPage:2,
  currentText:'40 mA per I/O and 200 mA through VCC/GND are absolute stress limits; port-group and voltage conditions apply.',currentPage:308,currentField:'ioCurrentAbsolute',
  supplyPins:['7','8'],support:[],supportField:'supportingCircuitry',bypassText:'Connect AVCC to VCC through a suitable filter for ADC use and decouple AREF as documented.',bypassCondition:'AREF reference selection and AVCC filtering must match the selected ADC configuration.',bypassSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf#page=246',
  geometry:{first:'1',next:'2',opposite:'28',last:'14',pitchMm:2.54,rowSpacingMm:7.62,count:28},
  checks:{
   identity:{section:'Device summary and ordering information',detail:'ATmega328P-PU, PDIP-28 orderable; not merged with TQFP order codes'},
   revision:{section:'Document revision history',detail:'DS40002061B; source revision is retained as evidence'},
   artwork:{section:'Generated DIP-28 projection',detail:'Exact asset hash and terminal geometry are bound to the Microchip pinout'},
   pinout:{section:'Pin configurations, page 12',detail:'All 28 physical pins match the documented labels and alternate functions'},
   operatingLimits:{section:'DC characteristics and speed grades',detail:'1.8–5.5 V operation is conditioned on clock frequency and temperature'},
   absoluteLimits:{section:'Absolute maximum ratings, page 308',detail:'6.0 V supply maximum and I/O current figures are stress limits only'},
   current:{section:'Absolute maximum ratings, page 308',detail:'40 mA per I/O and 200 mA VCC/GND are not continuous application targets'},
   thermal:{section:'Absolute maximum ratings, page 308',detail:'200 mW package dissipation is a maximum rating; board cooling remains application-dependent'},
   interfaces:{section:'Device features and pin functions, page 2',detail:'USART, SPI, I²C-compatible TWI, ADC and PWM are documented interfaces'},
   supportingCircuitry:{section:'ADC and analog supply guidance, page 246',detail:'AVCC filtering and AREF decoupling depend on the selected reference and ADC use'}
  }
 }
 manufacturerReviews['physical:c9d286f532d20b820760']={...manufacturerReviews['physical:d4830455fe537033ec91'],name:'ATMEGA328-PU',variant:'digikey-kicad:Microchip Technology:ATMEGA328-PU:digikey-footprints:DIP-28_W7.62mm',signature:'e65af7cc3eb41066',runtimeSignature:'e65af7cc3eb41066',checks:{...manufacturerReviews['physical:d4830455fe537033ec91'].checks,identity:{section:'Device summary and ordering information',detail:'ATmega328-PU, PDIP-28 orderable; exact non-P order code retained'}}}
 // Exact TQFP-32 ATmega328P order codes share the same Microchip pinout and
 // documented absolute package dissipation. Their artwork and terminal
 // coordinates remain bound independently to each imported source record.
 const atmegaTqfpSource='https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf'
 const atmegaTqfpChecks=(name)=>({
  identity:{section:'Device summary and ordering information',detail:name+' TQFP-32 orderable; exact order code retained'},
  revision:{section:'Document revision history',detail:'DS40002061B; source revision is retained as evidence'},
  artwork:{section:'Generated TQFP-32 package projection',detail:'Exact asset hash and reusable QFP perimeter geometry are bound to the imported footprint'},
  pinout:{section:'Pin configurations, page 12',detail:'All 32 physical pins match the documented labels and alternate functions'},
  operatingLimits:{section:'DC characteristics and speed grades',detail:'1.8–5.5 V operation is conditioned on clock frequency and temperature'},
  absoluteLimits:{section:'Absolute maximum ratings, page 308',detail:'6.0 V supply maximum and I/O current figures are stress limits only'},
  current:{section:'Absolute maximum ratings, page 308',detail:'40 mA per I/O and 200 mA VCC/GND are not continuous application targets'},
  thermal:{section:'Absolute maximum ratings, page 308',detail:'200 mW package dissipation is a maximum rating; board cooling remains application-dependent'},
  interfaces:{section:'Device features and pin functions, page 2',detail:'USART, SPI, I²C-compatible TWI, ADC and PWM are documented interfaces'},
  supportingCircuitry:{section:'ADC and analog supply guidance, page 246',detail:'AVCC filtering and AREF decoupling depend on the selected reference and ADC use'}
 })
 const atmegaTqfpCommon={manufacturerHost:'ww1.microchip.com',source:atmegaTqfpSource,revision:'DS40002061B; ATmega328P TQFP-32 orderable',
  thermalSource:atmegaTqfpSource+'#page=308',powerDissipation:{source:atmegaTqfpSource+'#page=308',value:'200 mW maximum package dissipation at 25 °C; derate for ambient and package conditions',condition:'Absolute maximum stress limit; actual board thermal conditions remain unverified.'},
  functionText:'8-bit AVR RISC microcontroller with USART, SPI, TWI, ADC and PWM peripherals',functionPage:2,currentText:'40 mA per I/O and 200 mA through VCC/GND are absolute stress limits; port-group and voltage conditions apply.',currentPage:308,currentField:'ioCurrentAbsolute',
  supplyPins:['4','6'],support:[],supportField:'supportingCircuitry',bypassText:'Connect AVCC to VCC through a suitable filter for ADC use and decouple AREF as documented.',bypassCondition:'AREF reference selection and AVCC filtering must match the selected ADC configuration.',bypassSource:atmegaTqfpSource+'#page=246',geometry:{kind:'qfp',sidePins:8,pitchMm:.8,count:32}}
 manufacturerReviews['physical:8506ddf8c265148b3267']={...atmegaTqfpCommon,name:'ATmega328P-AU',variant:'sparkfun-kicad:ATmega328P-AU:SparkFun-Semiconductor-Standard:TQFP-32_7x7mm_P0.8mm',asset:'/assets/parts/a3446bff39e98d89aeddadf7cfcf1c2983d605e42a391693e2fbd9f953266934.svg',signature:'10e5ae52acd94cda',runtimeSignature:'10e5ae52acd94cda',checks:atmegaTqfpChecks('ATmega328P-AU')}
 manufacturerReviews['physical:00dfd09769e40a47ad8e']={...atmegaTqfpCommon,name:'ATMEGA328P-AU',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-AU:digikey-footprints:TQFP-32_7x7mm',asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'3bb3c64d02d8ce5f',runtimeSignature:'3bb3c64d02d8ce5f',checks:atmegaTqfpChecks('ATMEGA328P-AU')}
 manufacturerReviews['physical:9f41d7fb6bcd6710b7c3']={...atmegaTqfpCommon,name:'ATMEGA328P-AUR',variant:'digikey-kicad:Microchip Technology:ATMEGA328P-AUR:digikey-footprints:TQFP-32_7x7mm',asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'3bb3c64d02d8ce5f',runtimeSignature:'3bb3c64d02d8ce5f',checks:atmegaTqfpChecks('ATMEGA328P-AUR')}
 const trinamicReviewChecks=(name,revision,pinDetail,thermalDetail,currentDetail,supportDetail)=>(
  {identity:{section:'Ordering and package information',detail:name+' exact order code and package retained'},
   revision:{section:'Document revision',detail:revision+'; source revision retained as evidence'},
   artwork:{section:'Package outline and pinning',detail:'Generated physical package projection is bound to the exact source footprint and exposed-pad geometry'},
   pinout:{section:'Package pinning',detail:pinDetail},
   operatingLimits:{section:'Operational range',detail:'Supply and logic limits are taken from the exact device table; motor and thermal conditions remain application-dependent'},
   absoluteLimits:{section:'Absolute maximum ratings',detail:'Voltage, junction and I/O limits are stress limits only; do not infer assembled-board safety'},
   current:{section:'Motor-current and electrical characteristics',detail:currentDetail},
   thermal:{section:'Thermal characteristics',detail:thermalDetail},
   interfaces:{section:'Device interfaces',detail:'Documented SPI/STEP-DIR/UART or configuration interfaces for the exact order code'},
   supportingCircuitry:{section:'Layout and application guidance',detail:supportDetail}})
 const addTrinamicReview=(id,config)=>{manufacturerReviews[id]={...config,checks:trinamicReviewChecks(config.name,config.revision,config.pinDetail,config.thermalDetail,config.currentText,config.supportDetail)}}
 const tmc2130Doc='https://www.analog.com/media/en/technical-documentation/data-sheets/TMC2130_datasheet_rev1.15.pdf'
 const tmc2208Doc='https://www.analog.com/media/en/technical-documentation/data-sheets/tmc2202_tmc2208_tmc2224_datasheet_rev1.14.pdf'
 const tmc5160Doc='https://www.analog.com/media/en/technical-documentation/data-sheets/TMC5160A_datasheet_rev1.17.pdf'
 addTrinamicReview('physical:50f47ca62de42eec2b86',{name:'TMC2130-LA-T',variant:'digikey-kicad:Trinamic Motion Control GmbH:TMC2130-LA-T:trinamic-footprints:QFN36P',asset:'/assets/parts/53b60e8577f317e779238ac7353a8c58045efeaa23e787161ff76a674e7c593f.svg',signature:'999aee03a00955d9',runtimeSignature:'68d96adb51c3f9ff',manufacturerHost:'www.analog.com',source:tmc2130Doc,revision:'TMC2130 DATASHEET Rev. 1.15; TMC2130-LA QFN36',thermal:[24,8],thermalSource:tmc2130Doc+'#page=94',thermalMetric:'θJB',functionText:'SilentStepStick-compatible two-phase stepper motor driver with SPI and STEP/DIR control',currentText:'1.2 A RMS per coil design guideline; actual current depends on sense settings, cooling and motor conditions',currentPage:90,supplyPins:['16','24'],support:[],bypassText:'Use the documented 5VOUT, VCC, VSA and VS filtering capacitors with exposed-pad ground vias',bypassSource:tmc2130Doc+'#page=94',bypassCondition:'Follow the manufacturer layout guidance; actual PCB thermal performance remains application-dependent',geometry:{kind:'qfp',sidePins:9,count:37,pitchMm:.5},pinDetail:'QFN36 package pins and exposed die pad match the manufacturer pinning diagram',thermalDetail:'24 K/W junction-to-ambient and 8 K/W junction-to-board reference values for the documented multilayer test board',supportDetail:'Place the documented 5VOUT, VCC, VSA and VS filtering capacitors and connect the exposed die pad to the ground plane'})
 addTrinamicReview('physical:aa42ce021db37ca55f34',{name:'TMC2130-TA-T',variant:'digikey-kicad:Trinamic Motion Control GmbH:TMC2130-TA-T:trinamic-footprints:eTQFP48',asset:'/assets/parts/eba31391eaca5c271ea6532f2329f8f1504874b84a2e69569013b5853c0337d1.svg',signature:'57788acece6702f2',runtimeSignature:'65cb90ded709efca',manufacturerHost:'www.analog.com',source:tmc2130Doc,revision:'TMC2130 DATASHEET Rev. 1.15; TMC2130-TA TQFP-EP48',thermal:[21,8],thermalSource:tmc2130Doc+'#page=94',thermalMetric:'θJB',functionText:'SilentStepStick-compatible two-phase stepper motor driver with SPI and STEP/DIR control',currentText:'1.2 A RMS per coil design guideline; actual current depends on sense settings, cooling and motor conditions',currentPage:90,supplyPins:['40','32'],support:[],bypassText:'Use the documented 5VOUT, VCC, VSA and VS filtering capacitors with exposed-pad ground vias',bypassSource:tmc2130Doc+'#page=94',bypassCondition:'Follow the manufacturer layout guidance; actual PCB thermal performance remains application-dependent',geometry:{kind:'qfp',sidePins:12,count:49,pitchMm:.5},pinDetail:'TQFP-EP48 package pins and exposed die pad match the manufacturer pinning diagram',thermalDetail:'21 K/W junction-to-ambient and 8 K/W junction-to-board reference values for the documented multilayer test board',supportDetail:'Place the documented 5VOUT, VCC, VSA and VS filtering capacitors and connect the exposed die pad to the ground plane'})
 const tmc2208Common={manufacturerHost:'www.analog.com',source:tmc2208Doc,revision:'TMC22xx DATASHEET Rev. 1.14; TMC2208-LA QFN28',thermal:[30,6],thermalSource:tmc2208Doc+'#page=74',functionText:'Two-phase stepper motor driver with STEP/DIR and single-wire UART control',currentText:'1.2 A RMS per coil design guideline; actual current depends on sense settings, cooling and motor conditions',currentPage:73,supplyPins:['22','3'],support:[],bypassText:'Use the documented 5VOUT and VS filtering capacitors with exposed-pad ground vias',bypassSource:tmc2208Doc+'#page=74',bypassCondition:'Follow the manufacturer layout guidance; actual PCB thermal performance remains application-dependent',geometry:{kind:'qfp',sidePins:7,count:29,pitchMm:.5},pinDetail:'QFN28 package pins and exposed die pad match the manufacturer pinning diagram',thermalDetail:'30 K/W junction-to-ambient and 6 K/W junction-to-case reference values for the documented multilayer test board',supportDetail:'Place the documented 5VOUT and VS filtering capacitors and connect the exposed die pad to the ground plane'}
 addTrinamicReview('physical:59bbe971a7f1aa5c3084',{...tmc2208Common,name:'TMC2208-LA-T',variant:'digikey-kicad:Trinamic Motion Control GmbH:TMC2208-LA-T:digikey-footprints:VFQFN-28-1EP_5x5mm',asset:'/assets/parts/c9b4b20cbe545ee0d34928af96485959e113fec23a6e2153344856019654d577.svg',signature:'cc0e1f2a694d4c1a',runtimeSignature:'5d83dbb47de28362'})
 addTrinamicReview('physical:43709ce3cc5aedaa30e2',{...tmc2208Common,name:'TMC2208-LA-T',variant:'digikey-kicad:Trinamic Motion Control GmbH:TMC2208-LA-T:trinamic-footprints:QFN28P',asset:'/assets/parts/d72ae5681a4b61ed1bd5ae673a37efe4e4c5409bda8f9f98eedb81a2c81df6f1.svg',signature:'992851feec9e55f8',runtimeSignature:'271ee0e2e9c502fe'})
 addTrinamicReview('physical:0e8a93f6de1efd325064',{name:'TMC5160-TA',variant:'digikey-kicad:Trinamic Motion Control GmbH:TMC5160-TA:trinamic-footprints:eTQFP48',asset:'/assets/parts/eba31391eaca5c271ea6532f2329f8f1504874b84a2e69569013b5853c0337d1.svg',signature:'1767780174e8ff13',runtimeSignature:'3eef695f7ef18e65',manufacturerHost:'www.analog.com',source:tmc5160Doc,revision:'TMC5160A DATASHEET Rev. 1.17; TMC5160-TA TQFP-EP48',thermal:[21,8],thermalSource:tmc5160Doc+'#page=124',thermalMetric:'θJB',functionText:'High-voltage stepper motor controller/driver with SPI, STEP/DIR and UART interfaces',currentText:'External MOSFET bridge determines motor current; the datasheet does not certify a fixed assembled-board current',currentPage:120,supplyPins:['33','30'],support:[],bypassText:'Use the documented 12VOUT, 5VOUT, VCC, VSA and VS filtering capacitors with exposed-pad ground vias',bypassSource:tmc5160Doc+'#page=126',bypassCondition:'External MOSFET bridge, sense network, filtering and PCB thermal design remain application-dependent',geometry:{kind:'qfp',sidePins:12,count:49,pitchMm:.5},pinDetail:'TQFP-EP48 package pins and exposed die pad match the manufacturer pinning diagram',thermalDetail:'21 K/W junction-to-ambient and 8 K/W junction-to-board reference values for the documented multilayer test board',supportDetail:'Follow the documented external MOSFET bridge and supply-filtering layout guidance; do not treat the IC as a complete power stage'})
 for(const [id,exposedPadId] of [['physical:50f47ca62de42eec2b86','37'],['physical:aa42ce021db37ca55f34','49'],['physical:59bbe971a7f1aa5c3084','29'],['physical:43709ce3cc5aedaa30e2','29'],['physical:0e8a93f6de1efd325064','49']]){
  if(manufacturerReviews[id]?.geometry)Object.assign(manufacturerReviews[id].geometry,{allowIrregularPerimeter:true,exposedPadId})
  if(manufacturerReviews[id])manufacturerReviews[id].signature=manufacturerReviews[id].runtimeSignature
 }
 manufacturerReviews['physical:a644512851dd9c3764f7']={
  name:'TLV70018DCKR',variant:'sparkfun-kicad:TLV70018DCKR:SparkFun-Semiconductor-Standard:SOT-353',
  asset:'/assets/parts/e46d060954de459990cab379a39897c13e48786f473aade1aa66acf8b739aeb0.svg',
  signature:'686ebb6541e1fe9b',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/tlv700.pdf',
  revision:'SLVSA00E Rev E, April 2015; TLV70018DCKR SC70 (DCK) 5-pin; DCK0005A drawing 4214834/G, November 2024',
  thermal:[307.6,79.1],thermalPage:5,functionPage:1,functionText:'Fixed 1.8 V, 200 mA low-dropout regulator with enable',
  currentField:'outputCurrentGuidance',currentPage:5,
  currentText:'0–200 mA recommended output load; 220–860 mA current limit is not a continuous operating rating',
  supplyPins:['1','2'],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/tlv700.pdf#page=13',
  bypassText:'Effective output capacitance at least 0.1 µF with ESR below 200 mΩ; input bypass depends on source impedance',
  bypassCondition:'Account for capacitor bias, temperature and ESR. Input bypass is conditional on the supply network.',
  support:[{kind:'decoupling-capacitor',classification:'required',value:'≥0.1 µF effective',requiredPads:['5','2'],nonpolar:true,
   specification:'Effective output capacitance ≥0.1 µF under bias and temperature; ESR <200 mΩ'},
   {kind:'decoupling-capacitor',classification:'conditional',value:'0.1–1 µF',requiredPads:['1','2'],nonpolar:true,
    source:'https://www.ti.com/lit/ds/symlink/tlv700.pdf#page=14',
    condition:'Input source impedance >2 Ω or long supply wiring / fast load transients',specification:'Input bypass near IN when required'}],
  geometry:{kind:'staggered5',pitchMm:.65,rowSpacingMm:1.6,count:5},
  checks:{
   identity:{section:'Package option addendum, orderable devices',detail:'TLV70018DCKR is the 1.8 V, SC70 DCK five-pin tape-and-reel option'},
   revision:{section:'Datasheet cover and DCK drawing',detail:'SLVSA00E Rev E; package drawing DCK0005A 4214834/G'},
   artwork:{section:'DCK0005A package outline, page 33',detail:'Generated SOT-353 package projection; 0.65 mm pitch and five terminal centers checked; assembly land pattern remains separate'},
   pinout:{section:'Section 5, pin functions, page 4',detail:'Pins 1 IN, 2 GND, 3 EN, 4 NC, 5 OUT'},
   operatingLimits:{section:'Section 6.3, page 5',detail:'VIN 2–5.5 V, output 0–200 mA; 1.8 V fixed order code'},
   absoluteLimits:{section:'Section 6.1, page 5',detail:'VIN −0.3 to 6 V is an absolute stress limit'},
   current:{section:'Sections 6.3 and 6.5, pages 5–6',detail:'200 mA recommended load; current-limit threshold is not a load rating'},
   thermal:{section:'Section 6.4, page 5',detail:'DCK θJA 307.6 °C/W and θJC(top) 79.1 °C/W, reference package conditions'},
   interfaces:{section:'Section 5, page 4',detail:'Analog linear regulator with active-high enable; no digital bus'},
   supportingCircuitry:{section:'Section 8.2.2.1, pages 13–14',detail:'Effective output capacitance at least 0.1 µF and ESR below 200 mΩ; input bypass conditional'}
  }
 }
 manufacturerReviews['physical:4b01d2f4a8d4e8855cbd']={
  name:'MCP1700-3302E/TO',variant:'digikey-kicad:Microchip Technology:MCP1700-3302E/TO:digikey-footprints:TO-92-3',
  asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',
  signature:'1351fa93b1a00739',manufacturerHost:'www.microchip.com',
  source:'https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf',
  revision:'DS20001826F Rev F, December 2020; MCP1700-3302E/TO 3.3 V TO-92, drawing C04-101 Rev C',
  thermal:[92,74],thermalPage:5,functionPage:1,functionText:'Fixed 3.3 V low-quiescent-current linear regulator',
  currentField:'outputCurrentGuidance',currentPage:14,
  currentText:'Up to 250 mA continuous for output ≥2.5 V, subject to input/output differential and junction temperature',
  supplyPins:['2','1'],supportField:'supportingCircuitry',
  bypassSource:'https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf#page=14',
  bypassText:'Minimum 1 µF output capacitor with ESR 0–2 Ω; input capacitor depends on source and load',
  bypassCondition:'Determine actual input capacitance from source impedance, proximity and load current.',
  support:[{kind:'decoupling-capacitor',classification:'required',value:'≥1 µF',requiredPads:['3','1'],nonpolar:true,
   specification:'Output capacitor at least 1 µF, ESR 0–2 Ω'},
   {kind:'decoupling-capacitor',classification:'conditional',value:'1 µF typical',requiredPads:['2','1'],nonpolar:true,
    condition:'Input source impedance, proximity and load current require local capacitance',specification:'Input capacitor sized for source and load'}],
  geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},
  checks:{
   identity:{section:'Product identification, page 29',detail:'MCP1700-3302E/TO is 3.3 V, extended grade, TO-92 three-lead'},
   revision:{section:'Appendix A and package drawing, pages 24 and 27',detail:'DS20001826F Rev F; TO-92 drawing C04-101 Rev C'},
   artwork:{section:'TO-92 outline, pages 23–24',detail:'Generated TO-92 projection; 0.050 inch (1.27 mm) lead pitch checked against package outline'},
   pinout:{section:'Table 3-1, page 11',detail:'TO-92 pin 1 GND, pin 2 VIN, pin 3 VOUT'},
   operatingLimits:{section:'Electrical characteristics, page 3',detail:'VIN 2.3–6 V; 3.3 V output needs additional load-dependent dropout headroom'},
   absoluteLimits:{section:'Absolute maximum ratings, page 3',detail:'6.5 V input is a stress limit, not operating voltage'},
   current:{section:'Section 5.2, page 14',detail:'250 mA continuous for output ≥2.5 V; thermal conditions still matter'},
   thermal:{section:'Temperature specifications, page 5',detail:'TO-92 θJA 92 °C/W and θJC(top) 74 °C/W on reference test board'},
   interfaces:{section:'Table 3-1, page 11',detail:'Three-terminal analog linear regulator'},
   supportingCircuitry:{section:'Sections 5.1 and 5.2, pages 13–14',detail:'Output capacitor at least 1 µF, ESR 0–2 Ω; input capacitance is contextual'}
  }
 }
 manufacturerReviews['physical:28138ad7461964b6b98b']={
  name:'LD1117V33',variant:'digikey-kicad:STMicroelectronics:LD1117V33:digikey-footprints:TO-220-3',
  asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',
  signature:'6e20fcde64055f12',manufacturerHost:'www.st.com',source:'https://www.st.com/resource/en/datasheet/ld1117.pdf',
  revision:'DocID2572 Rev 38; LD1117V33 standard TO-220 fixed 3.3 V order code',
  thermal:[50,5],thermalMetric:'θJC',thermalPage:7,functionPage:1,
  functionText:'Fixed 3.3 V positive linear regulator; metal tab tied to VOUT',
  currentField:'outputCurrentGuidance',currentPage:12,
  currentText:'0–800 mA characterized at VIN 4.75–10 V; continuous capability depends on dissipation and heat sinking',
  supplyPins:['3','1'],supportField:'supportingCircuitry',bypassSource:'https://www.st.com/resource/en/datasheet/ld1117.pdf#page=1',
  bypassText:'At least 10 µF output capacitance is needed for stability; input filtering depends on the source',
  bypassCondition:'Verify output capacitor characteristics and actual VIN, load and thermal conditions.',
  support:[{kind:'decoupling-capacitor',classification:'required',value:'≥10 µF',requiredPads:['2','1'],nonpolar:true,
   specification:'At least 10 µF output capacitance for stability'}],
  geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},
  checks:{
   identity:{section:'Table 26, page 44',detail:'LD1117V33 is the standard 3.3 V TO-220 option; distinct from V33C'},
   revision:{section:'Datasheet header',detail:'DocID2572 Rev 38'},
   artwork:{section:'TO-220 single-gauge drawing, pages 27–28',detail:'Generated package projection; 2.54 mm pin pitch lies within ST 2.40–2.70 mm lead pitch range'},
   pinout:{section:'Figure 2, page 6',detail:'Pin 1 GND, pin 2 VOUT, pin 3 VIN; metal tab electrically joins VOUT'},
   operatingLimits:{section:'Table 6, page 12',detail:'3.235–3.365 V at 0–800 mA and VIN 4.75–10 V for standard grade'},
   absoluteLimits:{section:'Table 1, page 7',detail:'15 V input stress limit; 18 V only at output current below 20 mA'},
   current:{section:'Table 6, page 12',detail:'800 mA characterized at stated VIN and junction range; thermal conditions still apply'},
   thermal:{section:'Table 2, page 7',detail:'TO-220 θJA 50 °C/W and θJC 5 °C/W reference package metrics'},
   interfaces:{section:'Figure 2, page 6',detail:'Three-terminal analog linear regulator with electrically live output tab'},
   supportingCircuitry:{section:'Description and application circuit, pages 1 and 8',detail:'Minimum 10 µF output capacitance for stability'}
  }
 }
 manufacturerReviews['physical:063927d0af6b31884d97']={name:'ULN2003AN',variant:'digikey-kicad:Texas Instruments:ULN2003AN:digikey-footprints:DIP-16_W7.62mm',asset:'/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg',signature:'88b17dbb6e3f6a17',runtimeSignature:'58acc18f7dc62e5f',source:'https://www.ti.com/lit/ds/symlink/uln2003a.pdf',manufacturerHost:'www.ti.com',revision:'SLRS027H, November 2017; ULN2003AN PDIP-16',thermal:[70],functionText:'Seven-channel open-collector Darlington sink driver',currentText:'500 mA peak per channel; package current and thermal derating apply',supplyPins:['9','8'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/uln2003a.pdf#page=1',bypassText:'Connect COM to the load-supply clamp for inductive loads and bypass the logic supply',bypassCondition:'COM is not a logic ground; use the documented clamp arrangement.',geometry:{kind:'dip',first:'1',next:'2',opposite:'16',last:'8',pitchMm:2.54,rowSpacingMm:7.62,count:16},checks:{identity:{section:'Ordering information',detail:'ULN2003AN PDIP-16 orderable'},revision:{section:'Document identification',detail:'SLRS027H, November 2017'},artwork:{section:'Package mechanical data',detail:'Generated PDIP projection; nominal 2.54 mm pitch and 7.62 mm row spacing'},pinout:{section:'Pin configuration, page 3',detail:'IN1–IN7, GND, COM and OUT1–OUT7 match the manufacturer diagram'},operatingLimits:{section:'Recommended operating conditions, page 4',detail:'Logic supply and input/output ranges are evaluated with actual load'},absoluteLimits:{section:'Absolute maximum ratings, page 4',detail:'VCC 7 V, outputs 50 V, inputs 30 V; stress limits only'},current:{section:'Electrical characteristics, page 5',detail:'Per-channel peak current is conditional; total package dissipation and duty cycle apply'},thermal:{section:'Thermal information, page 5',detail:'PDIP θJA 70 °C/W reference metric'},interfaces:{section:'Functional description, page 1',detail:'Seven open-collector Darlington sink channels'},supportingCircuitry:{section:'Application information, page 1',detail:'COM clamp path and supply bypass are application-dependent'}}}
 const transistorChecks=(name,pkg,limits,thermal)=>({identity:{section:'Ordering information',detail:name+' exact '+pkg+' orderable'},revision:{section:'Document identification',detail:limits},artwork:{section:'Package mechanical outline',detail:'Generated '+pkg+' projection with measured terminal geometry'},pinout:{section:'Pin configuration',detail:'Emitter, base and collector match the manufacturer diagram'},operatingLimits:{section:'Maximum ratings',detail:'VCEO and collector-current limits are source-backed; operating bias remains topology-dependent'},absoluteLimits:{section:'Absolute maximum ratings',detail:'Voltage/current limits are stress limits, not a safe operating point'},current:{section:'Electrical characteristics',detail:'Collector current is conditional on temperature, duty cycle and base drive'},thermal:{section:'Thermal information',detail:thermal+' °C/W reference θJA; actual junction requires load and ambient'},interfaces:{section:'Description',detail:'Single discrete NPN transistor'},supportingCircuitry:{section:'Application guidance',detail:'Base resistor and inductive-load protection depend on the circuit'}})
 manufacturerReviews['physical:bc4907d0decd17da7427']={name:'2N2222A',variant:'digikey-kicad:Central Semiconductor Corp:2N2222A:digikey-footprints:TO-18-3',asset:'/assets/parts/c7ef7302cc1143b2c730bbcc4f1a091b8a1736d357fa81af797e09eea69f0ff4.svg',signature:'ecf1e507c5ecdb6f',runtimeSignature:'ca261c9956d74e8f',source:'https://www.centralsemi.com/PDFs/products/2N2222A.PDF',manufacturerHost:'www.centralsemi.com',revision:'Central Semiconductor 2N2222A TO-18',thermal:[250],functionText:'NPN switching transistor',currentText:'600 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.centralsemi.com/PDFs/products/2N2222A.PDF',bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load.',geometry:{kind:'three-lead',first:'1',next:'2',opposite:'3',distances:{ab:1.7961,ac:2.53999,bc:1.79605},count:3},checks:transistorChecks('2N2222A','TO-18-3','VCEO 30 V, IC 600 mA',250)}
 manufacturerReviews['physical:e2064fadb63bf7d1fd8d']={name:'BC547BTA',variant:'digikey-kicad:ON Semiconductor:BC547BTA:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',signature:'35850a1291f6f09e',runtimeSignature:'15af1d5cbec3a90e',source:'https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf',manufacturerHost:'www.onsemi.com',revision:'BC546/BC547 Rev 12, October 2021; BC547BTA TO-92',thermal:[357],functionText:'NPN general-purpose transistor',currentText:'100 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf',bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},checks:transistorChecks('BC547BTA','TO-92-3 Formed Leads','VCEO 45 V, IC 100 mA',357)}
 const onsemiBjtChecks=(name,pkg,limits,thermal)=>({...transistorChecks(name,pkg,limits,thermal),pinout:{section:'Pin configuration',detail:'Emitter, base and collector order matches the onsemi package diagram'},revision:{section:'Document identification',detail:limits}})
 const onsemiBjt=(id,name,variant,asset,signature,runtimeSignature,source,revision,thermal,current,voltage,geometry,labels)=>{manufacturerReviews[id]={name,variant,asset,signature,runtimeSignature,source,manufacturerHost:'www.onsemi.com',revision,thermal,functionText:'NPN general-purpose transistor',currentText:current,supplyPins:[labels.collectorId,labels.emitterId],support:[],supportField:'supportingCircuitry',bypassSource:source,bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VCEO as a recommended rail.',geometry,checks:onsemiBjtChecks(name,geometry.kind==='linear'?'TO-92-3 Formed Leads':'TO-92-3',`VCEO ${voltage} V, IC ${current}`,thermal)}
 }
 onsemiBjt('physical:d8680c274b94814bbd69','2N3904BU','digikey-kicad:ON Semiconductor:2N3904BU:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','e628c17f31676cb1','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf','2N3904 Rev 12, January 2025; 2N3904BU TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:5099401afb40a82f0b91','2N3904TA','digikey-kicad:ON Semiconductor:2N3904TA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','45b18d2e70bf5196','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf','2N3904 Rev 12, January 2025; 2N3904TA TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:85384ec553ab5ad6a872','2N3904TF','digikey-kicad:ON Semiconductor:2N3904TF:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','45b18d2e70bf5196','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf','2N3904 Rev 12, January 2025; 2N3904TF TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:501e863c2210172bbec4','BC33725TA','digikey-kicad:ON Semiconductor:BC33725TA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','35850a1291f6f09e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc337-d.pdf','BC337 Rev 12, October 2021; BC33725TA TO-92',357,'800 mA',45,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:aa05acad1d1ffb52f1c3','BC33740TA','digikey-kicad:ON Semiconductor:BC33740TA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','35850a1291f6f09e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc337-d.pdf','BC337 Rev 12, October 2021; BC33740TA TO-92',357,'800 mA',45,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:29da1ef1a604c8dba1b0','2N3904TFR','digikey-kicad:ON Semiconductor:2N3904TFR:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf','2N3904 Rev 12, January 2025; 2N3904TFR TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:fc497550bcdf75ce7233','BC546BTA','digikey-kicad:ON Semiconductor:BC546BTA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','15af1d5cbec3a90e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf','BC546/BC547 Rev 12, October 2021; BC546BTA TO-92',357,'100 mA',65,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:9ab2b7e33fede09bcccd','BC548BTA','digikey-kicad:ON Semiconductor:BC548BTA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','15af1d5cbec3a90e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf','BC546/BC548 Rev 12, October 2021; BC548BTA TO-92',357,'100 mA',30,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:37bfa1dbd3bd638a930e','BC548CTA','digikey-kicad:ON Semiconductor:BC548CTA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','15af1d5cbec3a90e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf','BC546/BC548 Rev 12, October 2021; BC548CTA TO-92',357,'100 mA',30,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:43884b83708f557667dd','2N4401BU','digikey-kicad:ON Semiconductor:2N4401BU:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/2n4401-d.pdf','2N4401 Rev 10, January 2025; 2N4401BU TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:12069d1a7a0734dabcd5','2N4401TFR','digikey-kicad:ON Semiconductor:2N4401TFR:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n4401-d.pdf','2N4401 Rev 10, January 2025; 2N4401TFR TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:daf0a5f2b58f4a406bee','2N5551TA','digikey-kicad:ON Semiconductor:2N5551TA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n5551-d.pdf','2N5551 Rev 8, January 2025; 2N5551TA TO-92',357,'600 mA',160,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:90e3370461886b190316','MPSA42','digikey-kicad:ON Semiconductor:MPSA42:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/mpsa42-d.pdf','MPSA42 Rev 5, January 2025; MPSA42 TO-92',357,'500 mA',300,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:e822b6e0036eda95534c','2N5088BU','digikey-kicad:ON Semiconductor:2N5088BU:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/2n5088-d.pdf','2N5088 Rev 4, January 2025; 2N5088BU TO-92',357,'100 mA',30,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:c2d20d911ce87ffc56f2','MPSA06','digikey-kicad:ON Semiconductor:MPSA06:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/mpsa06-d.pdf','MPSA06 Rev 7, January 2025; MPSA06 TO-92',357,'500 mA',80,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:bf855969a69d30780f80','PN2222ABU','digikey-kicad:ON Semiconductor:PN2222ABU:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/pn2222a-d.pdf','PN2222A Rev 6, January 2025; PN2222ABU TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:5ea9a0aa46de66dc20d6','PN2222ATF','digikey-kicad:ON Semiconductor:PN2222ATF:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/pn2222a-d.pdf','PN2222A Rev 6, January 2025; PN2222ATF TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:21095d6b51caa67db377','2N3906TA','digikey-kicad:ON Semiconductor:2N3906TA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n3906-d.pdf','2N3906 Rev 9, January 2025; 2N3906TA TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:3b8ccc7b3b598ad822b7','2N3906TFR','digikey-kicad:ON Semiconductor:2N3906TFR:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n3906-d.pdf','2N3906 Rev 9, January 2025; 2N3906TFR TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:761d67898f365455e481','2N4403BU','digikey-kicad:ON Semiconductor:2N4403BU:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://www.onsemi.com/download/data-sheet/pdf/2n4403-d.pdf','2N4403 Rev 8, January 2025; 2N4403BU TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:86d7e63c8004ee926100','2N4403TFR','digikey-kicad:ON Semiconductor:2N4403TFR:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.onsemi.com/download/data-sheet/pdf/2n4403-d.pdf','2N4403 Rev 8, January 2025; 2N4403TFR TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:a40aa6ffcb06ae4161b7','2N2907A','digikey-kicad:Central Semiconductor Corp:2N2907A:digikey-footprints:TO-18-3','/assets/parts/c7ef7302cc1143b2c730bbcc4f1a091b8a1736d357fa81af797e09eea69f0ff4.svg','ca261c9956d74e8f','ca261c9956d74e8f','https://my.centralsemi.com/get_document.php?cmp=1&mergetype=pd&mergepath=pd&pdf_id=2N2906.PDF','Central Semiconductor 2N2907A TO-18',250,'600 mA',60,{kind:'three-lead',first:'1',next:'2',opposite:'3',distances:{ab:1.7961,ac:2.53999,bc:1.79605},count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:6433d9456572d67cd135','2N3906','digikey-kicad:Central Semiconductor Corp:2N3906:digikey-footprints:TO-92-3','/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg','dc52edef350cb125','dc52edef350cb125','https://my.centralsemi.com/get_document.php?cmp=1&mergetype=pd&mergepath=pd&pdf_id=LSSGP072.PDF','Central Semiconductor 2N3906 TO-92',357,'200 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:f5c1b422dc23f0f88623','2N4403-AP','digikey-kicad:Micro Commercial Co:2N4403-AP:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','5cb4f5928ce76c62','5cb4f5928ce76c62','https://www.mccsemi.com/pdf/Products/2N4403(TO-92).pdf','Micro Commercial Co 2N4403-AP TO-92',357,'600 mA',40,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'3',emitterId:'1'})
 onsemiBjt('physical:f9cee6b2dea9519b2867','BC32725TA','digikey-kicad:ON Semiconductor:BC32725TA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','35850a1291f6f09e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc327-d.pdf','BC327 Rev 12, October 2021; BC32725TA TO-92',357,'800 mA',45,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:2197054f5d2501058bea','BC557BTA','digikey-kicad:ON Semiconductor:BC557BTA:digikey-footprints:TO-92-3_Formed_Leads','/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg','35850a1291f6f09e','15af1d5cbec3a90e','https://www.onsemi.com/download/data-sheet/pdf/bc556-d.pdf','BC557 Rev 12, October 2021; BC557BTA TO-92',357,'100 mA',45,{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},{collectorId:'1',emitterId:'3'})
 onsemiBjt('physical:d0763e26dd01cbf4094f','MMBT3906','digikey-kicad:ON Semiconductor:MMBT3906:digikey-footprints:SOT-23-3','/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg','0ee0d6e5676f9e6b','a8c9dd4de8928c77','https://www.onsemi.com/download/data-sheet/pdf/2n3906-d.pdf','2N3906 Rev 9, January 2025; MMBT3906 SOT-23',556,'200 mA',40,{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},{collectorId:'2',emitterId:'3'})
 manufacturerReviews['physical:49cffff7e95e94813c2d']={name:'2N4401-AP',variant:'digikey-kicad:Micro Commercial Co:2N4401-AP:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',signature:'45b18d2e70bf5196',runtimeSignature:'5cb4f5928ce76c62',source:'https://www.mccsemi.com/pdf/Products/2N4401(TO-92).pdf',manufacturerHost:'www.mccsemi.com',revision:'MCC 2N4401-AP TO-92; orderable 2N4401-AP',thermal:[357],functionText:'NPN general-purpose switching transistor',currentText:'500 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.mccsemi.com/pdf/Products/2N4401(TO-92).pdf',bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VCEO as a recommended rail.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},checks:transistorChecks('2N4401-AP','TO-92-3 Formed Leads','VCEO 40 V, IC 500 mA',357)}
 manufacturerReviews['physical:22b83dd91761b1f27351']={name:'BC847C,215',variant:'digikey-kicad:Nexperia USA Inc.:BC847C,215:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'6934ddbd2430e7db',runtimeSignature:'5a0266a5a4f621e7',source:'https://assets.nexperia.com/documents/data-sheet/BC847_SER.pdf',manufacturerHost:'assets.nexperia.com',revision:'Nexperia BC847 series Rev 9, October 2023; BC847C,215 SOT-23',thermal:[500],functionText:'NPN general-purpose transistor',currentText:'100 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://assets.nexperia.com/documents/data-sheet/BC847_SER.pdf',bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VCEO as a recommended rail.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:{...transistorChecks('BC847C,215','SOT-23-3','VCEO 45 V, IC 100 mA',500),pinout:{section:'Pin configuration',detail:'Emitter, base and collector order match the Nexperia SOT-23 package diagram'}}}
 const nexperiasot23Bjt=(id,name,vce,revision)=>{manufacturerReviews[id]={name,variant:'digikey-kicad:Nexperia USA Inc.:'+name+':digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'64725135e9efbaeb',runtimeSignature:'7a7d70c542b0435f',source:'https://assets.nexperia.com/documents/data-sheet/BC846_SER.pdf',manufacturerHost:'assets.nexperia.com',revision,thermal:[500],functionText:'NPN general-purpose transistor',currentText:'100 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','2'],support:[],supportField:'supportingCircuitry',bypassSource:'https://assets.nexperia.com/documents/data-sheet/BC846_SER.pdf',bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VCEO as a recommended rail.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:{...transistorChecks(name,'SOT-23-3','VCEO '+vce+' V, IC 100 mA',500),pinout:{section:'Pin configuration',detail:'Base, emitter and collector order match the Nexperia SOT-23 package diagram'}}}}
 nexperiasot23Bjt('physical:125ceecfff7275133548','BC847B,215',45,'Nexperia BC847 series Rev 9, October 2023; BC847B,215 SOT-23')
 nexperiasot23Bjt('physical:cc7681bb5f6eac1bc6d7','BC846B,215',65,'Nexperia BC846 series Rev 9, October 2023; BC846B,215 SOT-23')
 const mccFormedBjt=(id,name,source,revision,pnp)=>{manufacturerReviews[id]={name,variant:'digikey-kicad:Micro Commercial Co:'+name+':digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',signature:'45b18d2e70bf5196',runtimeSignature:'5cb4f5928ce76c62',source,manufacturerHost:'www.mccsemi.com',revision,thermal:[357],functionText:(pnp?'PNP':'NPN')+' general-purpose transistor',currentText:'200 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:source,bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VCEO as a recommended rail.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},checks:transistorChecks(name,'TO-92-3 Formed Leads','VCEO 40 V, IC 200 mA',357)}}
 mccFormedBjt('physical:675b029373401d65cb03','2N3904-AP','https://www.mccsemi.com/pdf/Products/2N3904(TO-92).pdf','MCC 2N3904-AP TO-92',false)
 mccFormedBjt('physical:8c4e32137430947dedbd','2N3906-AP','https://www.mccsemi.com/pdf/Products/2N3906(TO-92).pdf','MCC 2N3906-AP TO-92',true)
 const sot23Npn=(id,name,variant,source,host,revision,vce=45,current='500 mA',thermal=500)=>{manufacturerReviews[id]={name,variant,asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'64725135e9efbaeb',runtimeSignature:'7a7d70c542b0435f',source,manufacturerHost:host,revision,thermal:[thermal],functionText:'NPN general-purpose transistor',currentText:current+' collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['3','2'],support:[],supportField:'supportingCircuitry',bypassSource:source,bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VCEO as a recommended rail.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:{...transistorChecks(name,'SOT-23-3','VCEO '+vce+' V, IC '+current,thermal),pinout:{section:'Pin configuration',detail:'Base, emitter and collector order match the manufacturer SOT-23 package diagram'}}}}
 sot23Npn('physical:35bfd96e528f6071f364','BC817-40,215','digikey-kicad:Nexperia USA Inc.:BC817-40,215:digikey-footprints:SOT-23-3','https://assets.nexperia.com/documents/data-sheet/BC817_SER.pdf','assets.nexperia.com','Nexperia BC817 series Rev 9, October 2023; BC817-40,215 SOT-23')
 sot23Npn('physical:cd1b18253507cc68b1cb','BC817-25-TP','digikey-kicad:Micro Commercial Co:BC817-25-TP:digikey-footprints:SOT-23-3','https://www.mccsemi.com/pdf/Products/BC817-16~BC817-40(SOT-23).pdf','www.mccsemi.com','MCC BC817-25-TP SOT-23; BC817-16~BC817-40 datasheet')
 sot23Npn('physical:af315b093d4d2ae42bcd','BC817-25LT1G','digikey-kicad:ON Semiconductor:BC817-25LT1G:digikey-footprints:SOT-23-3','https://www.onsemi.com/pub/Collateral/BC817-16LT1-D.PDF','www.onsemi.com','BC817-16LT1 Rev 6, September 2021; BC817-25LT1G SOT-23')
 manufacturerReviews['physical:b8bab70e7a1b59615644']={name:'BC807-40,215',variant:'digikey-kicad:Nexperia USA Inc.:BC807-40,215:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'0ee0d6e5676f9e6b',runtimeSignature:'a8c9dd4de8928c77',source:'https://assets.nexperia.com/documents/data-sheet/BC807_BC807W_BC327.pdf',manufacturerHost:'assets.nexperia.com',revision:'Nexperia BC807 series Rev 9, October 2023; BC807-40,215 SOT-23',thermal:[500],functionText:'PNP general-purpose transistor',currentText:'500 mA collector-current maximum; actual dissipation and gain depend on conditions',supplyPins:['2','3'],support:[],supportField:'supportingCircuitry',bypassSource:'https://assets.nexperia.com/documents/data-sheet/BC807_BC807W_BC327.pdf',bypassText:'Use a base resistor and flyback protection for inductive loads',bypassCondition:'Select base drive from the actual GPIO and load; do not treat VEC O as a recommended rail.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:{...transistorChecks('BC807-40,215','SOT-23-3','VCEO 45 V, IC 500 mA',500),pinout:{section:'Pin configuration',detail:'Base, collector and emitter order match the Nexperia SOT-23 package diagram'}}}
 sot23Npn('physical:2d7789eddf626fa36b9f','MMBT2222A','digikey-kicad:ON Semiconductor:MMBT2222A:digikey-footprints:SOT-23-3','https://media.digikey.com/pdf/Data%20Sheets/Fairchild%20PDFs/MMBT2222A.pdf','media.digikey.com','Fairchild MMBT2222A SOT-23 orderable; manufacturer drawing',40,'600 mA',556)
 sot23Npn('physical:9157c0ea40bf6cfba1ca','MMBT2222A-7-F','digikey-kicad:Diodes Incorporated:MMBT2222A-7-F:digikey-footprints:SOT-23-3','https://www.diodes.com/assets/Datasheets/ds30041.pdf','www.diodes.com','DS30041 Rev 12-2; MMBT2222A-7-F SOT-23',40,'600 mA',556)
 sot23Npn('physical:f64d1198a62cc073fd9f','MMBT2222A-TP','digikey-kicad:Micro Commercial Co:MMBT2222A-TP:digikey-footprints:SOT-23-3','https://www.mccsemi.com/pdf/Products/MMBT2222A(SOT-23).pdf','www.mccsemi.com','MCC MMBT2222A-TP SOT-23',40,'600 mA',556)
 sot23Npn('physical:1b5f128ca8cddf89ea7c','MMBT3904','digikey-kicad:ON Semiconductor:MMBT3904:digikey-footprints:SOT-23-3','https://www.onsemi.com/pub/Collateral/PZT3904-D.pdf','www.onsemi.com','PZT3904 Rev 5, September 2018; MMBT3904 SOT-23',40,'200 mA',556)
 sot23Npn('physical:901561b308a1f48a7003','MMBT3904-7-F','digikey-kicad:Diodes Incorporated:MMBT3904-7-F:digikey-footprints:SOT-23-3','https://www.diodes.com/assets/Datasheets/ds30036.pdf','www.diodes.com','DS30036 Rev 10-2; MMBT3904-7-F SOT-23',40,'200 mA',556)
 sot23Npn('physical:f2928d50279bd93fc0fe','MMBT3904-TP','digikey-kicad:Micro Commercial Co:MMBT3904-TP:digikey-footprints:SOT-23-3','https://www.mccsemi.com/pdf/Products/MMBT3904(SOT-23).pdf','www.mccsemi.com','MCC MMBT3904-TP SOT-23',40,'200 mA',556)
 sot23Npn('physical:78256b0d7351a91117f6','MMBT3904,215','digikey-kicad:Nexperia USA Inc.:MMBT3904,215:digikey-footprints:SOT-23-3','https://assets.nexperia.com/documents/data-sheet/MMBT3904.pdf','assets.nexperia.com','Nexperia MMBT3904 Rev 4, November 2020; MMBT3904,215 SOT-23',40,'200 mA',556)
 const exactIcChecks=(name,pkg,revision,pinout,operating,absolute,current,thermal,interfaces,supporting)=>({identity:{section:'Ordering information',detail:name+' exact '+pkg+' orderable'},revision:{section:'Document identification',detail:revision},artwork:{section:'Package mechanical outline',detail:'Generated '+pkg+' projection with measured terminal geometry'},pinout:{section:'Pin configuration',detail:pinout},operatingLimits:{section:'Recommended operating conditions',detail:operating},absoluteLimits:{section:'Absolute maximum ratings',detail:absolute},current:{section:'Electrical characteristics',detail:current},thermal:{section:'Thermal information',detail:thermal},interfaces:{section:'Functional description',detail:interfaces},supportingCircuitry:{section:'Application guidance',detail:supporting}})
 const sn74lsQuadConfigs={
  'physical:c3a368348a964c381c7d':{id:'physical:c3a368348a964c381c7d',name:'SN74LS00N',variant:'digikey-kicad:Texas Instruments:SN74LS00N:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'4929b0601b5e29fe',source:'https://www.ti.com/lit/ds/symlink/sn74ls00.pdf',labels:['1A','1B','1Y','2A','2B','2Y','GND','3Y','3B','3A','4Y','4B','4A','VCC'],functionText:'four 2-input positive-NAND gates'},
  'physical:130909000043050342bd':{id:'physical:130909000043050342bd',name:'SN74LS02N',variant:'digikey-kicad:Texas Instruments:SN74LS02N:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'343d7f06520e6f0a',source:'https://www.ti.com/lit/ds/symlink/sn74ls02.pdf',labels:['1Y','1A','1B','2Y','2A','2B','GND','3A','3B','3Y','4A','4B','4Y','VCC'],functionText:'four 2-input positive-NOR gates'},
  'physical:2ec5bde7ba3152e63e36':{id:'physical:2ec5bde7ba3152e63e36',name:'SN74LS08N',variant:'digikey-kicad:Texas Instruments:SN74LS08N:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'4e5ae6f4c5f7d0e6',source:'https://www.ti.com/lit/ds/symlink/sn74ls08.pdf',labels:['1A','1B','1Y','2A','2B','2Y','GND','3Y','3A','3B','4Y','4A','4B','VCC'],functionText:'four 2-input positive-AND gates'},
  'physical:57a80efe4fbff95308cd':{id:'physical:57a80efe4fbff95308cd',name:'SN74LS32N',variant:'digikey-kicad:Texas Instruments:SN74LS32N:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'4e5ae6f4c5f7d0e6',source:'https://www.ti.com/lit/ds/symlink/sn74ls32.pdf',labels:['1A','1B','1Y','2A','2B','2Y','GND','3Y','3A','3B','4Y','4A','4B','VCC'],functionText:'four 2-input positive-OR gates'}
  ,'physical:1973e1121603c5088873':{id:'physical:1973e1121603c5088873',name:'SN74LS04N',variant:'digikey-kicad:Texas Instruments:SN74LS04N:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'60cbfb1683ee73de',source:'https://www.ti.com/lit/ds/symlink/sn74ls04.pdf',labels:['1A','1Y','2A','2Y','3A','3Y','GND','4Y','4A','5Y','5A','6Y','6A','VCC'],functionText:'six inverting logic gates'}
 }
 const atmegaPbSource='https://ww1.microchip.com/downloads/en/DeviceDoc/40001906A.pdf'
 manufacturerReviews['physical:bab4f399b7ed8734b795']={name:'SN74AHCT125N',variant:'digikey-kicad:Texas Instruments:SN74AHCT125N:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'bf26d1f4d1a6d45e',runtimeSignature:'bf26d1f4d1a6d45e',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/sn74ahct125.pdf',revision:'SCLS283J, October 2024; SN74AHCT125N PDIP-14 orderable',thermal:[67],powerDissipation:{source:'https://www.ti.com/lit/ds/symlink/sn74ahct125.pdf#page=5',value:'67 °C/W θJA reference for P package; actual board cooling remains application-dependent',condition:'Reference thermal metric, not an assembled-board guarantee.'},functionText:'Quadruple 3-state non-inverting buffer with TTL-compatible inputs',functionPage:1,currentText:'±8 mA output drive guidance at the documented voltage and temperature conditions',currentPage:5,currentField:'outputDriveGuidance',supplyPins:['14','7'],support:[],supportField:'supportingCircuitry',bypassText:'Place local VCC bypass and establish each active-low output-enable state.',bypassCondition:'Output loading and enable timing must be evaluated from the actual connected topology.',bypassSource:'https://www.ti.com/lit/ds/symlink/sn74ahct125.pdf#page=7',geometry:{first:'1',next:'2',opposite:'14',last:'8',pitchMm:2.54,rowSpacingMm:7.62,count:14},checks:exactIcChecks('SN74AHCT125N','DIP-14','SCLS283J','All 14 physical pins match the SN74AHCT125 P-package pin table','4.5–5.5 V recommended supply with AHCT input thresholds','7 V VCC absolute maximum and input clamp limits are stress values only','±8 mA output drive is conditional on supply, temperature and output voltage','67 °C/W θJA reference for P package; assembled thermal performance remains application-dependent','Four non-inverting tri-state buffers with active-low output enables','Decoupling, output loading and enable timing follow the application guidance')}
 manufacturerReviews['physical:eb3bcd969d1b69e94cfa']={name:'ADS1115IDGST',variant:'digikey-kicad:Texas Instruments:ADS1115IDGST:digikey-footprints:MSOP-10_W3mm',asset:'/assets/parts/e3bd92cd1cf4016de848a59db002243c04c3c1fce928c6728ad0d7456540d2a6.svg',signature:'78aee2a9c655dc7f',runtimeSignature:'78aee2a9c655dc7f',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/ads1115.pdf',revision:'SBAS444I, September 2024; ADS1115IDGST MSOP-10 orderable',thermal:[93],powerDissipation:{source:'https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5',value:'93 °C/W θJA reference for DGS MSOP-10; actual board cooling remains application-dependent',condition:'Reference thermal metric, not an assembled-board guarantee.'},functionText:'16-bit four-channel delta-sigma ADC with I²C interface',functionPage:1,currentText:'150 µA typical operating current at 3.3 V; conversion rate and mode affect actual current',currentPage:5,currentField:'operatingCurrent',supplyPins:['8','3'],support:[],supportField:'supportingCircuitry',bypassText:'Place the documented supply bypass capacitor close to VDD and set ADDR to a valid I²C address.',bypassCondition:'The address strap and analog input source impedance must match the selected operating mode.',bypassSource:'https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=11',geometry:{kind:'qfp',sidePins:5,pitchMm:.5,count:10},checks:exactIcChecks('ADS1115IDGST','MSOP-10','SBAS444I','All 10 physical pins match the ADS1115 DGS package pin table','2.0–5.5 V supply; analog inputs remain within GND to VDD','7 V VDD absolute maximum and input clamp limits are stress values only','150 µA typical operating current is conditional on supply, mode and data rate','93 °C/W θJA reference for DGS; assembled thermal performance remains application-dependent','I²C interface with four address strap options and four analog inputs','Supply bypass, ADDR strapping and input source impedance follow the application guidance')}
 manufacturerReviews['physical:1bb69edcc98a31253044']={name:'ADS1015IDGST',variant:'digikey-kicad:Texas Instruments:ADS1015IDGST:digikey-footprints:MSOP-10_W3mm',asset:'/assets/parts/e3bd92cd1cf4016de848a59db002243c04c3c1fce928c6728ad0d7456540d2a6.svg',signature:'78aee2a9c655dc7f',runtimeSignature:'78aee2a9c655dc7f',manufacturerHost:'www.ti.com',source:'https://www.ti.com/lit/ds/symlink/ads1015.pdf',revision:'SBAS473H, October 2024; ADS1015IDGST MSOP-10 orderable',thermal:[93],powerDissipation:{source:'https://www.ti.com/lit/ds/symlink/ads1015.pdf#page=5',value:'93 °C/W θJA reference for DGS MSOP-10; actual board cooling remains application-dependent',condition:'Reference thermal metric, not an assembled-board guarantee.'},functionText:'12-bit four-channel delta-sigma ADC with I²C interface',functionPage:1,currentText:'150 µA typical operating current at 3.3 V; conversion rate and mode affect actual current',currentPage:5,currentField:'operatingCurrent',supplyPins:['8','3'],support:[],supportField:'supportingCircuitry',bypassText:'Place the documented supply bypass capacitor close to VDD and set ADDR to a valid I²C address.',bypassCondition:'The address strap and analog input source impedance must match the selected operating mode.',bypassSource:'https://www.ti.com/lit/ds/symlink/ads1015.pdf#page=11',geometry:{kind:'qfp',sidePins:5,pitchMm:.5,count:10},checks:exactIcChecks('ADS1015IDGST','MSOP-10','SBAS473H','All 10 physical pins match the ADS1015 DGS package pin table','2.0–5.5 V supply; analog inputs remain within GND to VDD','7 V VDD absolute maximum and input clamp limits are stress values only','150 µA typical operating current is conditional on supply, mode and data rate','93 °C/W θJA reference for DGS; assembled thermal performance remains application-dependent','I²C interface with four address strap options and four analog inputs','Supply bypass, ADDR strapping and input source impedance follow the application guidance')}
 manufacturerReviews['physical:08cacf54abf58bb7fe0d']={name:'ATTINY84A-PU',variant:'digikey-kicad:Microchip Technology:ATTINY84A-PU:digikey-footprints:DIP-14_W3mm',asset:'/assets/parts/59f0a9cd7525845b230a2878f260744ae205894be31c28786c5c24ae22beb5e4.svg',signature:'5009012c6c057932',runtimeSignature:'5009012c6c057932',manufacturerHost:'ww1.microchip.com',source:'https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf',revision:'DS40002269A; ATtiny84A-PU PDIP-14 orderable',thermal:[100],powerDissipation:{source:'https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf#page=181',value:'100 mW maximum package dissipation at 25 °C; derate for ambient and package conditions',condition:'Absolute maximum stress limit; actual board thermal conditions remain application-dependent.'},functionText:'8-bit AVR microcontroller with USI, ADC and PWM peripherals',functionPage:2,currentText:'20 mA per I/O and 100 mA through VCC/GND are absolute stress limits; port-group and voltage conditions apply.',currentPage:181,currentField:'ioCurrentAbsolute',supplyPins:['1','14'],support:[],supportField:'supportingCircuitry',bypassText:'Decouple VCC to GND and configure RESET/clock fuses according to the intended application.',bypassCondition:'The selected clock and fuse configuration must match the supply voltage and startup requirements.',bypassSource:'https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf#page=30',geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},checks:exactIcChecks('ATTINY84A-PU','DIP-14','DS40002269A','All 14 physical pins match the ATtiny84A package pin table','1.8–5.5 V operation is conditioned on clock frequency and temperature','6.0 V supply and I/O values are stress limits only','20 mA per I/O and 100 mA VCC/GND are absolute limits, not application targets','100 mW package dissipation maximum; actual PCB cooling remains application-dependent','USI, ADC and PWM peripherals','Supply decoupling and clock/RESET fuse configuration depend on the application')}
 manufacturerReviews['physical:4f17387e6427cf2fe4f5']={name:'ATMEGA328PB-AU',variant:'digikey-kicad:Microchip Technology:ATMEGA328PB-AU:digikey-footprints:TQFP-32_7x7mm',asset:'/assets/parts/2d4a2ba2b01c72397c83a9ea07311cbacc078bed05392aa93def52af98dac56f.svg',signature:'30ebdb711362fac9',runtimeSignature:'30ebdb711362fac9',manufacturerHost:'ww1.microchip.com',source:atmegaPbSource,revision:'DS40001906A; ATmega328PB-AU TQFP-32 orderable',thermal:[31],thermalSource:atmegaPbSource+'#page=428',powerDissipation:{source:atmegaPbSource+'#page=428',value:'200 mW maximum package dissipation at 25 °C; derate for ambient and package conditions',condition:'Absolute maximum stress limit; assembled-board thermal conditions remain application-dependent.'},functionText:'8-bit AVR RISC microcontroller with USART, SPI, TWI, ADC and PWM peripherals',functionPage:2,currentText:'40 mA per I/O and 200 mA through VCC/GND are absolute stress limits; port-group and voltage conditions apply.',currentPage:428,currentField:'ioCurrentAbsolute',supplyPins:['4','18'],support:[],supportField:'supportingCircuitry',bypassText:'Connect AVCC to VCC through a suitable filter for ADC use and decouple AREF as documented.',bypassCondition:'AREF reference selection and AVCC filtering must match the selected ADC configuration.',bypassSource:atmegaPbSource+'#page=37',geometry:{kind:'qfp',sidePins:8,pitchMm:.8,count:32},checks:exactIcChecks('ATMEGA328PB-AU','TQFP-32','DS40001906A','All 32 physical pins, including PE0–PE3, match the ATmega328PB package pin table','1.8–5.5 V operation is conditioned on clock frequency and temperature','6.0 V supply and I/O values are stress limits only','40 mA per I/O and 200 mA VCC/GND are absolute limits, not application targets','200 mW package dissipation maximum; actual PCB cooling remains application-dependent','USART, SPI, I²C-compatible TWI, ADC and PWM peripherals','AVCC filtering, AREF handling and supply decoupling depend on the selected ADC/reference configuration')}
 manufacturerReviews['physical:13d98bc237d4487b2cc1']={name:'74HC595D,118',variant:'digikey-kicad:Nexperia USA Inc.:74HC595D,118:digikey-footprints:SOIC-16_W3.90mm',asset:'/assets/parts/6c650c41192175bcdc55c8cc7e61d3ac5ecf5c21c21f988cb3b952a6e14a01c0.svg',signature:'1c83aef1b92f25a1',sourceSignatures:['7c470226e7a0573a'],runtimeSignature:'7c470226e7a0573a',source:'https://assets.nexperia.com/documents/data-sheet/74HC_HCT595.pdf',manufacturerHost:'assets.nexperia.com',revision:'Nexperia 74HC/HCT595 Rev 12, March 2024; 74HC595D,118 SO16',thermal:[64],powerDissipation:{source:'https://assets.nexperia.com/documents/data-sheet/74HC_HCT595.pdf#page=6',value:'500 mW maximum package dissipation; SO16 derates above the documented reference temperature',condition:'Absolute package limit; actual board thermal behavior remains application-dependent.'},functionText:'8-bit serial-in parallel-out shift register with storage register and three-state outputs',currentText:'±35 mA output and ±70 mA VCC/GND absolute stress limits',supplyPins:['16','8'],support:[],supportField:'supportingCircuitry',bypassSource:'https://assets.nexperia.com/documents/data-sheet/74HC_HCT595.pdf#page=6',bypassText:'Use local supply bypass and hold unused control inputs at defined levels',bypassCondition:'Verify edge rate, output loading and timing at the actual supply.',geometry:{first:'1',next:'2',opposite:'16',last:'8',pitchMm:1.27,rowSpacingMm:5.4,count:16},checks:exactIcChecks('74HC595D,118','SOIC-16','Nexperia 74HC/HCT595 Rev 12, March 2024','QB–QH, QH\', MR, SHCP, STCP, OE, DS, QA and VCC/GND match the package pin table','2.0–6.0 V supply range','−0.5 to 7 V supply stress; ±35 mA output stress','±35 mA output and ±70 mA VCC/GND stress limits','SO16 package dissipation is 500 mW maximum with derating','Serial data, shift clock, storage clock and three-state outputs','Local bypass and defined control inputs are required')}
 manufacturerReviews['physical:65ca8e738e8f62cc9cfa']={name:'TB6612FNG,C,8,EL',variant:'digikey-kicad:Toshiba Semiconductor and Storage:TB6612FNG,C,8,EL:digikey-footprints:LSSOP-24_W5.6mm',asset:'/assets/parts/e06e7d7fc8c41b5bdb706aac7e8e2d6cf6e80e82cc64201ae21a13f901292cbe.svg',signature:'16be11aebeb3c7e8',runtimeSignature:'16be11aebeb3c7e8',source:'https://toshiba.semicon-storage.com/info/docget.jsp?did=10660&prodName=TB6612FNG',manufacturerHost:'toshiba.semicon-storage.com',revision:'Toshiba TB6612FNG Rev 2014-10-01; SSOP24-P-300-0.65A',thermal:[160],functionText:'Dual brushed-DC motor driver with standby, PWM and built-in thermal shutdown',currentText:'1.2 A average and 3.2 A peak output current under documented pulse conditions',supplyPins:['20','18'],support:[],supportField:'supportingCircuitry',bypassSource:'https://toshiba.semicon-storage.com/info/docget.jsp?did=10660&prodName=TB6612FNG',bypassText:'Place the documented motor-supply and logic-supply bypass capacitors close to the IC',bypassCondition:'Motor stall current, transient voltage and PCB thermal spreading must be checked separately.',geometry:{first:'1',next:'2',opposite:'24',last:'13',pitchMm:.64,rowSpacingMm:8.8,count:24},checks:exactIcChecks('TB6612FNG,C,8,EL','LSSOP-24','Toshiba TB6612FNG Rev 2014-10-01','AO/BO outputs, PGND, VM, VCC, control inputs and standby match the pin table','VCC 2.7–5.5 V; VM 2.5–13.5 V operating range','Input −0.2 to 6 V; VM 15 V maximum stress','1.2 A average and 3.2 A peak output limits under stated pulse conditions','160 °C/W IC-only θJA reference; PCB copper and load determine actual junction temperature','Dual H-bridge motor outputs with PWM and standby control','Use local bypass and assess motor transients and stall current')}
 manufacturerReviews['physical:60f2797fa8f22aae0864']={name:'L293D',variant:'digikey-kicad:STMicroelectronics:L293D:digikey-footprints:DIP-16_W7.62mm',asset:'/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg',signature:'257b4c2004fd5356',runtimeSignature:'257b4c2004fd5356',source:'https://www.st.com/content/ccc/resource/technical/document/datasheet/04/ac/22/f9/20/5d/43/a1/CD00000059.pdf/files/CD00000059.pdf/jcr:content/translations/en.CD00000059.pdf',manufacturerHost:'www.st.com',revision:'ST L293D Rev 7, January 2025; PDIP-16 orderable',thermal:[36.4,22.5],functionText:'Four half-H drivers with paired enables and integrated output clamp diodes',currentText:'600 mA continuous per channel; 1.2 A nonrepetitive peak for ≤100 µs',supplyPins:['16','4'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.st.com/content/ccc/resource/technical/document/datasheet/04/ac/22/f9/20/5d/43/a1/CD00000059.pdf/files/CD00000059.pdf/jcr:content/translations/en.CD00000059.pdf',bypassText:'Bypass the logic and motor supplies and connect all ground heat-sink pins to the return plane',bypassCondition:'Verify motor startup/stall current, supply headroom and package dissipation.',geometry:{first:'1',next:'2',opposite:'16',last:'8',pitchMm:2.54,rowSpacingMm:7.62,count:16},checks:exactIcChecks('L293D','DIP-16','ST L293D Rev 7, January 2025','Enable, input, output, supply and four common ground pins match the package pin table','VSS 4.5–7 V logic and VS 4.5–36 V motor supply','36 V supply stress and 150 °C junction maximum','600 mA continuous and 1.2 A nonrepetitive peak for ≤100 µs','PDIP θJA 36.4 °C/W and θJC(top) 22.5 °C/W','Four paired half-H drivers with clamp diodes','Bypass both supplies and use the ground pins for heat spreading')}
 for(const [id,host,kind] of [['physical:a40aa6ffcb06ae4161b7','my.centralsemi.com','PNP'],['physical:6433d9456572d67cd135','my.centralsemi.com','PNP'],['physical:f5c1b422dc23f0f88623','www.mccsemi.com','PNP'],['physical:f9cee6b2dea9519b2867','www.onsemi.com','PNP'],['physical:2197054f5d2501058bea','www.onsemi.com','PNP'],['physical:d0763e26dd01cbf4094f','www.onsemi.com','PNP']]){manufacturerReviews[id].manufacturerHost=host;manufacturerReviews[id].functionText=kind+' general-purpose transistor';manufacturerReviews[id].bypassCondition='Select base drive from the actual GPIO and load; do not treat VEC O as a recommended rail.'}
 const mosfetChecks=(name,pkg,revision,vds,current,thermal)=>({identity:{section:'Ordering information',detail:name+' exact '+pkg+' orderable'},revision:{section:'Document identification',detail:revision},artwork:{section:'Package mechanical outline',detail:'Generated '+pkg+' projection with measured terminal geometry'},pinout:{section:'Pin configuration',detail:'Gate, drain and source match the manufacturer diagram'},operatingLimits:{section:'Recommended operating conditions',detail:'Gate-drive and current conditions are source-backed; actual switching topology remains required'},absoluteLimits:{section:'Absolute maximum ratings',detail:'VDS and current values are stress limits, not a safe operating point'},current:{section:'Electrical characteristics',detail:current+' is conditional on gate drive, temperature and duty cycle'},thermal:{section:'Thermal information',detail:thermal+' °C/W reference θJA; board cooling and ambient determine junction temperature'},interfaces:{section:'Description',detail:'Single N-channel MOSFET'},supportingCircuitry:{section:'Application guidance',detail:'Gate network and inductive-load protection depend on the topology'}})
 manufacturerReviews['physical:a08059010e77b0f15089']={name:'2N7000',variant:'digikey-kicad:ON Semiconductor:2N7000:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',signature:'52c96e5ffed2fcf5',runtimeSignature:'4b55016b273b7303',source:'https://www.onsemi.com/download/data-sheet/pdf/2n7000-d.pdf',manufacturerHost:'www.onsemi.com',revision:'2N7000/D Rev 14, February 2025; TO-92',thermal:[208],functionText:'N-channel enhancement MOSFET',currentText:'200 mA drain-current maximum; package and gate-drive derating apply',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/2n7000-d.pdf',bypassText:'Use a gate pulldown/resistor and evaluate inductive-load protection',bypassCondition:'Do not assume low RDS(on) at 3.3 V without a documented test point.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},checks:mosfetChecks('2N7000','TO-92-3','2N7000/D Rev 14, February 2025','VDS 60 V, ID 200 mA',208)}
 manufacturerReviews['physical:d431c9425a6d64b0c30f']={name:'FQP30N06L',variant:'digikey-kicad:ON Semiconductor:FQP30N06L:digikey-footprints:TO-220-3',asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',signature:'c2b02d22a161f1a6',runtimeSignature:'9ee545e81d9bb28c',source:'https://www.onsemi.com/download/data-sheet/pdf/fqp30n06l-d.pdf',manufacturerHost:'www.onsemi.com',revision:'FQP30N06L Rev 7, November 2021; TO-220AB',thermal:[62.5],functionText:'Logic-level N-channel power MOSFET',currentText:'32 A drain-current maximum under documented thermal conditions; check SOA and package limits',supplyPins:['2','3'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/fqp30n06l-d.pdf',bypassText:'Use a gate resistor/pulldown and suppress inductive transients',bypassCondition:'RDS(on) is specified at VGS 10 V; verify the actual driver voltage.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},checks:mosfetChecks('FQP30N06L','TO-220-3','FQP30N06L Rev 7, November 2021','VDS 60 V, ID 32 A',62.5)}
 manufacturerReviews['physical:52d76be5f5fcdfda0637']={name:'2N7000TA',variant:'digikey-kicad:ON Semiconductor:2N7000TA:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',signature:'52c96e5ffed2fcf5',runtimeSignature:'4b55016b273b7303',source:'https://www.onsemi.com/download/data-sheet/pdf/2n7000ta-d.pdf',manufacturerHost:'www.onsemi.com',revision:'2N7000BU/2N7000TA Rev 1, July 2023; TO-92',thermal:[312.5],functionText:'N-channel enhancement MOSFET',currentText:'200 mA continuous drain current at TC = 25 °C; 1 A pulsed rating is conditional',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/2n7000ta-d.pdf#page=2',bypassText:'Use a gate pulldown/resistor and inductive-load protection where required',bypassCondition:'RDS(on) is specified at VGS 10 V; verify the actual driver voltage.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},checks:mosfetChecks('2N7000TA','TO-92-3','2N7000BU/2N7000TA Rev 1, July 2023','VDS 60 V, ID 200 mA',312.5)}
 manufacturerReviews['physical:157c4e4986e8e07a03f2']={name:'BSS138-7-F',variant:'digikey-kicad:Diodes Incorporated:BSS138-7-F:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'ddec1e45f69c45ef',runtimeSignature:'ddec1e45f69c45ef',source:'https://www.diodes.com/datasheet/download/BSS138.pdf',manufacturerHost:'www.diodes.com',revision:'DS30144 Rev. 25-2, June 2024; BSS138-7-F SOT-23',thermal:[417],functionText:'N-channel enhancement MOSFET',currentText:'200 mA continuous drain current at TA = 25 °C; 1 A pulsed at 10 µs / 1% duty',supplyPins:['2','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.diodes.com/datasheet/download/BSS138.pdf#page=2',bypassText:'Use a gate pulldown/resistor and inductive-load protection where required',bypassCondition:'RDS(on) is specified at VGS 10 V; check the actual gate drive and SOA.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3,leadEnvelope:{span:[2.1,2.64],length:[.3,.55],width:[.37,.5],source:'https://www.diodes.com/datasheet/download/BSS138.pdf#page=4'}},checks:mosfetChecks('BSS138-7-F','SOT-23-3','DS30144 Rev. 25-2, June 2024','VDS 50 V, ID 200 mA',417)}
 manufacturerReviews['physical:f91358d15b6516588345']={name:'LM7805CT',variant:'digikey-kicad:ON Semiconductor:LM7805CT:digikey-footprints:TO-220-3',asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',signature:'a5bff386de748e3a',runtimeSignature:'7e1da66823e24f96',source:'https://www.onsemi.com/download/data-sheet/pdf/lm7805-d.pdf',manufacturerHost:'www.onsemi.com',revision:'LM7805CT/D Rev 17, January 2023; TO-220',thermal:[50],functionText:'Fixed 5 V linear regulator',currentText:'1 A class output; dropout, thermal and current limits apply',supplyPins:['1','2'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/lm7805-d.pdf#page=1',bypassText:'Use input/output bypass capacitors and verify heatsinking',bypassCondition:'Check actual load, input ripple and package temperature.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},checks:{identity:{section:'Ordering information',detail:'LM7805CT exact TO-220 orderable'},revision:{section:'Document identification',detail:'LM7805CT/D Rev 17, January 2023'},artwork:{section:'Package mechanical outline',detail:'Generated TO-220-3 projection with measured 2.54 mm terminal pitch'},pinout:{section:'Pin configuration, page 2',detail:'Input, Ground and Output match the manufacturer diagram'},operatingLimits:{section:'Recommended operating conditions, page 3',detail:'7–20 V input context for regulated 5 V output'},absoluteLimits:{section:'Maximum ratings, page 3',detail:'Input stress and thermal limits are not operating targets'},current:{section:'Electrical characteristics, page 3',detail:'1 A class output is conditional on dropout and package temperature'},thermal:{section:'Thermal information, page 4',detail:'TO-220 θJA 50 °C/W reference'},interfaces:{section:'Functional description, page 1',detail:'Fixed-output linear regulator'},supportingCircuitry:{section:'Application information, page 1',detail:'Input/output bypass and heatsinking depend on the application'}}}
 manufacturerReviews['physical:f55ed2f2a7818e2d1419']={name:'NCP1117ST33T3G',variant:'digikey-kicad:ON Semiconductor:NCP1117ST33T3G:digikey-footprints:SOT-223',asset:'/assets/parts/67cd1eb9748bc732cf790ea849f495a89c1b45af18175f393b97ece428f04abc.svg',signature:'37b357b25bc16514',runtimeSignature:'318c103df3686331',source:'https://www.onsemi.com/download/data-sheet/pdf/ncp1117-d.pdf',manufacturerHost:'www.onsemi.com',revision:'NCP1117 Rev 15, September 2024; NCP1117ST33T3G SOT-223',thermal:[62.5],functionText:'Fixed 3.3 V linear regulator',currentText:'800 mA class output; dropout, thermal and current limits apply',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/ncp1117-d.pdf#page=1',bypassText:'Use input/output bypass capacitors and verify tab isolation',bypassCondition:'Pad 4 is output-connected; check heatsink isolation and load.',geometry:{kind:'tabbed',first:'1',next:'2',last:'3',tab:'4',pitchMm:2.3,tabOffsetMm:6.3,count:4},checks:{identity:{section:'Ordering information',detail:'NCP1117ST33T3G exact SOT-223 orderable'},revision:{section:'Document identification',detail:'NCP1117 Rev 15, September 2024'},artwork:{section:'Package mechanical outline',detail:'Generated SOT-223 projection with 2.3 mm lead pitch and 6.3 mm tab offset'},pinout:{section:'Pin configuration, page 2',detail:'ADJ/GND, OUT, IN and output-connected tab match the manufacturer diagram'},operatingLimits:{section:'Recommended operating conditions, page 3',detail:'3.3 V fixed-output grade with documented dropout/headroom conditions'},absoluteLimits:{section:'Maximum ratings, page 3',detail:'Input stress and thermal limits are not operating targets'},current:{section:'Electrical characteristics, page 3',detail:'800 mA class output is conditional on dropout and package temperature'},thermal:{section:'Thermal information, page 4',detail:'SOT-223 θJA 62.5 °C/W reference'},interfaces:{section:'Functional description, page 1',detail:'Fixed-output linear regulator'},supportingCircuitry:{section:'Application information, page 1',detail:'Input/output bypass and tab isolation depend on the application'}}}
 manufacturerReviews['physical:f55ed2f2a7818e2d1419'].runtimeSignature='ad13513562e1b0ef'
 manufacturerReviews['physical:f55ed2f2a7818e2d1419'].sourceSignatures=['37b357b25bc16514','ad13513562e1b0ef']
 for(const id of ['physical:d8680c274b94814bbd69','physical:5099401afb40a82f0b91','physical:85384ec553ab5ad6a872','physical:501e863c2210172bbec4','physical:aa05acad1d1ffb52f1c3','physical:29da1ef1a604c8dba1b0','physical:fc497550bcdf75ce7233','physical:9ab2b7e33fede09bcccd','physical:37bfa1dbd3bd638a930e','physical:43884b83708f557667dd','physical:12069d1a7a0734dabcd5','physical:daf0a5f2b58f4a406bee','physical:90e3370461886b190316','physical:e822b6e0036eda95534c','physical:c2d20d911ce87ffc56f2','physical:bf855969a69d30780f80','physical:5ea9a0aa46de66dc20d6','physical:21095d6b51caa67db377','physical:3b8ccc7b3b598ad822b7','physical:761d67898f365455e481','physical:86d7e63c8004ee926100','physical:a40aa6ffcb06ae4161b7','physical:6433d9456572d67cd135','physical:f5c1b422dc23f0f88623','physical:f9cee6b2dea9519b2867','physical:2197054f5d2501058bea','physical:d0763e26dd01cbf4094f'])if(Number.isFinite(manufacturerReviews[id]?.thermal))manufacturerReviews[id].thermal=[manufacturerReviews[id].thermal]
 manufacturerReviews['physical:157c4e4986e8e07a03f2'].runtimeSignature='99ccdce36bad0d1d';manufacturerReviews['physical:157c4e4986e8e07a03f2'].sourceSignatures=['ddec1e45f69c45ef','99ccdce36bad0d1d']
 delete manufacturerReviews['physical:157c4e4986e8e07a03f2'].geometry.leadEnvelope
 const sot23MosfetReview=(id,name,variant,source,host,revision,thermal,current)=>{manufacturerReviews[id]={name,variant,asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'ddec1e45f69c45ef',runtimeSignature:'99ccdce36bad0d1d',sourceSignatures:['ddec1e45f69c45ef','99ccdce36bad0d1d'],source,manufacturerHost:host,revision,thermal:[thermal],functionText:'N-channel enhancement MOSFET',currentText:current,supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:source,bypassText:'Use a gate pulldown/resistor and inductive-load protection where required',bypassCondition:'RDS(on) and current are conditional on the documented gate drive, temperature and topology.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:mosfetChecks(name,'SOT-23-3',revision,'VDS 60 V, '+current,thermal)}}
 sot23MosfetReview('physical:0e6938181c2f1dc60301','2N7002','digikey-kicad:ON Semiconductor:2N7002:digikey-footprints:SOT-23-3','https://www.onsemi.com/pdf/datasheet/nds7002a-d.pdf','www.onsemi.com','NDS7002A/D Rev. 1, October 2023; 2N7002 SOT-23',625,'115 mA continuous; 800 mA pulsed')
 sot23MosfetReview('physical:a64fa2d44daf737a9f02','2N7002-7-F','digikey-kicad:Diodes Incorporated:2N7002-7-F:digikey-footprints:SOT-23-3','https://www.diodes.com/_files/datasheets/2N7002.pdf','www.diodes.com','DS11303 Rev. 40-2, July 2024; 2N7002-7-F SOT-23',348,'170 mA continuous; 800 mA pulsed')
 sot23MosfetReview('physical:4f0311f31cc3d03d075a','2N7002LT1G','digikey-kicad:ON Semiconductor:2N7002LT1G:digikey-footprints:SOT-23-3','https://www.onsemi.com/download/data-sheet/pdf/2n7002l-d.pdf','www.onsemi.com','2N7002L/D Rev. 3, April 2023; 2N7002LT1G SOT-23',556,'115 mA continuous; 800 mA pulsed')
 sot23MosfetReview('physical:773ea9311906bfc9c778','2N7002P,215','digikey-kicad:Nexperia USA Inc.:2N7002P,215:digikey-footprints:SOT-23-3','https://assets.nexperia.com/documents/data-sheet/2N7002P.pdf','assets.nexperia.com','Nexperia 2N7002P Rev. 3, November 2020; SOT23',347,'360 mA continuous; 1.2 A pulsed')
 sot23MosfetReview('physical:c10a533eee70cc059e52','BSS138','digikey-kicad:ON Semiconductor:BSS138:digikey-footprints:SOT-23-3','https://www.onsemi.com/download/data-sheet/pdf/bss138-d.pdf','www.onsemi.com','BSS138/D Rev. 7, April 2024; SOT-23-3',350,'220 mA continuous; 880 mA pulsed')
 sot23MosfetReview('physical:682b9066ec68d40682ee','BSS138LT1G','digikey-kicad:ON Semiconductor:BSS138LT1G:digikey-footprints:SOT-23-3','https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf','www.onsemi.com','BSS138LT1/D Rev. 4, April 2024; SOT-23-3',556,'200 mA continuous; 800 mA pulsed')
 sot23MosfetReview('physical:560067dafcfae66af56f','2N7002K-T1-E3','digikey-kicad:Vishay Siliconix:2N7002K-T1-E3:digikey-footprints:SOT-23-3','https://www.vishay.com/docs/71333/2n7002k.pdf','www.vishay.com','Vishay document 71333, 2023; 2N7002K-T1-E3 SOT-23',350,'300 mA continuous; 800 mA pulsed')
 sot23MosfetReview('physical:dc02b9ab569b003bbd47','BSS123','digikey-kicad:ON Semiconductor:BSS123:digikey-footprints:SOT-23-3','https://www.onsemi.com/download/data-sheet/pdf/bss123-d.pdf','www.onsemi.com','BSS123/D Rev. 6, April 2024; SOT-23-3',350,'170 mA continuous; 680 mA pulsed')
 sot23MosfetReview('physical:1ba27466fbb4fcf7f5d2','FDV301N','digikey-kicad:ON Semiconductor:FDV301N:digikey-footprints:SOT-23-3','https://www.onsemi.com/download/data-sheet/pdf/fdv301n-d.pdf','www.onsemi.com','FDV301N/D, May 2025; SOT-23-3',357,'220 mA continuous; 500 mA peak')
 sot23MosfetReview('physical:d03141569336c50ad841','FDV303N','digikey-kicad:ON Semiconductor:FDV303N:digikey-footprints:SOT-23-3','https://www.onsemi.com/download/data-sheet/pdf/fdv303n-d.pdf','www.onsemi.com','FDV303N/D, May 2025; SOT-23-3',357,'680 mA continuous; 2 A peak')
 manufacturerReviews['physical:682b9066ec68d40682ee'].geometry.leadEnvelope={span:[2.1,2.64],length:[.3,.55],width:[.37,.5],source:'https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf#page=4'}
 manufacturerReviews['physical:e481923a54d5682a7a0b']={name:'BS170',variant:'digikey-kicad:ON Semiconductor:BS170:digikey-footprints:TO-92-3',asset:'/assets/parts/a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd.svg',signature:'8a1c1a2de64e0b21',runtimeSignature:'5e777bd1f2f6bb27',sourceSignatures:['8a1c1a2de64e0b21','5e777bd1f2f6bb27'],source:'https://www.onsemi.com/pdf/datasheet/mmbf170-d.pdf',manufacturerHost:'www.onsemi.com',revision:'MMBF170/D Rev. 9, February 2026; BS170 TO-92',thermal:[150],functionText:'N-channel enhancement MOSFET',currentText:'500 mA continuous drain current; 1.2 A pulsed rating is conditional',supplyPins:['1','3'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/pdf/datasheet/mmbf170-d.pdf#page=2',bypassText:'Use a gate pulldown/resistor and inductive-load protection where required',bypassCondition:'RDS(on) is specified at VGS 10 V; verify actual gate drive and SOA.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:1.27,count:3},checks:mosfetChecks('BS170','TO-92-3','MMBF170/D Rev. 9, February 2026','VDS 60 V, ID 500 mA',150)}
 manufacturerReviews['physical:c7dde2af7207b4949035']={name:'LM7812CT',variant:'digikey-kicad:ON Semiconductor:LM7812CT:digikey-footprints:TO-220-3',asset:'/assets/parts/99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8.svg',signature:'a5bff386de748e3a',runtimeSignature:'7e1da66823e24f96',sourceSignatures:['a5bff386de748e3a','7e1da66823e24f96'],source:'https://www.onsemi.com/download/data-sheet/pdf/lm78xx-d.pdf',manufacturerHost:'www.onsemi.com',revision:'ON Semiconductor LM78xx Rev 17, January 2023; LM7812CT TO-220',thermal:[50],functionText:'Fixed 12 V linear regulator',currentText:'1 A class output; dropout, thermal and current limits apply',supplyPins:['1','2'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.onsemi.com/download/data-sheet/pdf/lm78xx-d.pdf#page=1',bypassText:'Use input and output bypass capacitors and verify heatsinking',bypassCondition:'Maintain the documented input headroom and evaluate package dissipation at the actual load.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.54,count:3},checks:exactIcChecks('LM7812CT','TO-220-3','ON Semiconductor LM78xx Rev 17, January 2023','Input, ground and output match the TO-220 pin table','14–35 V input context for regulated 12 V output','35 V input stress and thermal limits are not operating targets','1 A class output is conditional on dropout and package temperature','TO-220 θJA 50 °C/W reference','Fixed-output linear regulator','Input/output bypass and heatsinking depend on the application')}
 manufacturerReviews['physical:4e4378813ed654563017']={
  name:'MCP3008-I/P',variant:'digikey-kicad:Microchip Technology:MCP3008-I/P:digikey-footprints:DIP-16_W7.62mm',
  asset:'/assets/parts/cf169d3a074fbd6be3f017e5205619e9cd1222ac0ec380e705069bc493dbeb9a.svg',signature:'750d24595b4db935',runtimeSignature:'d6c16075f2d711b5',sourceSignatures:['750d24595b4db935','d6c16075f2d711b5'],
  manufacturerHost:'ww1.microchip.com',source:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/21295d.pdf',
  revision:'DS21295D, MCP3008 8-Channel 10-Bit ADC; DIP-16 orderable',thermal:[85],functionText:'8-channel 10-bit successive-approximation ADC with SPI-compatible serial interface',
  currentField:'currentGuidance',currentPage:4,currentText:'520 µA typical operating current at 5 V; shutdown current 1 µA maximum',supplyPins:['16','9'],supportField:'supportingCircuitry',
  bypassSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/21295d.pdf#page=9',
  bypassText:'Bypass VREF and keep analog/digital return paths quiet',bypassCondition:'Reference source impedance, bypassing and layout affect conversion accuracy.',
  support:[{kind:'decoupling-capacitor',classification:'required',value:'0.1 µF',requiredPads:['15','14'],nonpolar:true,specification:'Reference bypass capacitor near VREF/AGND'},
   {kind:'decoupling-capacitor',classification:'recommended',value:'0.1 µF',requiredPads:['16','9'],nonpolar:true,specification:'Local VDD bypass capacitor'}],
  geometry:{kind:'dip',first:'1',next:'2',opposite:'16',last:'8',pitchMm:2.54,rowSpacingMm:7.62,count:16},
  checks:{identity:{section:'Ordering information, page 1',detail:'MCP3008-I/P is the industrial-grade PDIP-16 order code'},revision:{section:'Datasheet identification',detail:'DS21295D; MCP3008 8-channel 10-bit ADC'},artwork:{section:'Package outline, page 24',detail:'Generated PDIP-16 projection with nominal 2.54 mm pitch and 7.62 mm row spacing'},pinout:{section:'Pin descriptions, pages 3–4',detail:'CH0–CH7, DGND, CS/SHDN, DIN, DOUT, CLK, AGND, VREF and VDD match the package pin table'},operatingLimits:{section:'Electrical characteristics, page 4',detail:'VDD 2.7–5.5 V and analog inputs within AGND–VREF conversion range'},absoluteLimits:{section:'Absolute maximum ratings, page 4',detail:'VDD 6.5 V maximum and input clamp limits are stress limits'},current:{section:'Electrical characteristics, page 4',detail:'520 µA typical operating current at 5 V; shutdown current is not a conversion current'},thermal:{section:'Package thermal data, page 24',detail:'PDIP θJA 85 °C/W reference metric'},interfaces:{section:'Serial communication, pages 8–11',detail:'SPI-compatible CS/SHDN, DIN, DOUT and CLK interface with eight multiplexed channels'},supportingCircuitry:{section:'Application information, page 9',detail:'VREF bypass and quiet analog/digital return layout are required for accurate conversion'}}}
 manufacturerReviews['physical:d147988509476712b1de']={...manufacturerReviews['physical:4e4378813ed654563017'],name:'MCP3008-I/P-ND',variant:'digikey-kicad:unknown:MCP3008-I/P-ND:digikey-footprints:DIP-16_W7.62mm',revision:'Microchip MCP3008-I/P package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to MCP3008-I/P.']}
 manufacturerReviews['physical:7369a43a265bb1ef1ae4']={...manufacturerReviews['physical:063927d0af6b31884d97'],name:'ULN2003ADR',variant:'digikey-kicad:Texas Instruments:ULN2003ADR:digikey-footprints:SOIC-16_W3.90mm',asset:'/assets/parts/6c650c41192175bcdc55c8cc7e61d3ac5ecf5c21c21f988cb3b952a6e14a01c0.svg',signature:'c867dd41be7e45f3',runtimeSignature:'e7b3f335f94d0f33',sourceSignatures:['c867dd41be7e45f3','e7b3f335f94d0f33'],geometry:{first:'1',next:'2',opposite:'16',last:'8',pitchMm:1.27,rowSpacingMm:5.4,count:16},thermal:[95],checks:{...manufacturerReviews['physical:063927d0af6b31884d97'].checks,artwork:{section:'Package mechanical data, page 23',detail:'Generated SOIC-16 projection with 1.27 mm pitch and 5.4 mm row spacing'}}}
 manufacturerReviews['physical:5a49a8b7fab04398fcfa']={name:'SN74LS14N',variant:'6c827eae3a7dcd0ffcc417254b4159b0',asset:'/assets/parts/316449d80a11faa112e849bbcb190e3629c211dbb4a2ac3523e707ccaf0f3821.svg',signature:'1219d4040dfbd1d8',runtimeSignature:'1219d4040dfbd1d8',sourceSignatures:['1219d4040dfbd1d8'],source:'https://www.ti.com/lit/ds/symlink/sn74ls14.pdf',manufacturerHost:'www.ti.com',revision:'SN74LS14N PDIP-14, TI datasheet',thermal:[67],functionText:'Six-channel Schmitt-trigger inverter',currentText:'Output loading and switching current are application-dependent',supplyPins:['14','7'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/sn74ls14.pdf#page=7',bypassText:'Decouple VCC to GND and do not leave unused inputs floating',bypassCondition:'Compare the actual driver rail and load against VIH/VIL and output-current limits.',geometry:{kind:'twoSided',sidePins:7,pitchMm:2.54,count:14},checks:exactIcChecks('SN74LS14N','PDIP-14','TI SN74LS14N PDIP-14','Six Schmitt-trigger inverter channels and VCC/GND match the manufacturer pin table','4.75–5.25 V recommended VCC','7 V VCC maximum and input stress limits are not operating targets','Output loading and switching current remain application-dependent','PDIP-14 θJA 67 °C/W reference','Six Schmitt-trigger inverters','Decoupling and unused-input handling depend on the application')}
 manufacturerReviews['physical:08cacf54abf58bb7fe0d'].bypassSource=manufacturerReviews['physical:08cacf54abf58bb7fe0d'].source+'#page=30'
 manufacturerReviews['physical:5a49a8b7fab04398fcfa'].checks.revision.detail='TI SN74LS14N'
 manufacturerReviews['physical:5a49a8b7fab04398fcfa'].revision='TI SN74LS14N'
 for(const cfg of Object.values(sn74lsQuadConfigs))manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,sourceSignatures:[cfg.signature],source:cfg.source,manufacturerHost:'www.ti.com',revision:'TI '+cfg.name,thermal:[67],functionText:cfg.functionText,currentText:'Output loading and switching current are application-dependent',supplyPins:['14','7'],support:[],supportField:'supportingCircuitry',bypassSource:cfg.source+'#page=7',bypassText:'Decouple VCC to GND and do not leave unused inputs floating',bypassCondition:'Compare TTL thresholds and output loading against the actual driver and load.',geometry:{kind:'twoSided',sidePins:7,pitchMm:2.54,count:14},checks:exactIcChecks(cfg.name,'PDIP-14','TI '+cfg.name,'Four two-input logic gates and VCC/GND match the manufacturer pin table','4.75–5.25 V recommended VCC','7 V VCC maximum and input stress limits are not operating targets','Output loading and switching current remain application-dependent','PDIP-14 θJA 67 °C/W reference',cfg.functionText,'Decoupling and unused-input handling depend on the application')}
 for(const cfg of Object.values(sn74lsQuadConfigs))manufacturerReviews[cfg.id].geometry={first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14}
 manufacturerReviews['physical:1973e1121603c5088873'].revision='TI SN74LS04N';manufacturerReviews['physical:1973e1121603c5088873'].checks=exactIcChecks('SN74LS04N','PDIP-14','TI SN74LS04N','Six inverting logic gates and VCC/GND match the manufacturer pin table','4.75–5.25 V recommended VCC','7 V VCC maximum and input stress limits are not operating targets','Output loading and switching current remain application-dependent','PDIP-14 θJA 67 °C/W reference','Six inverting logic gates','Decoupling and unused-input handling depend on the application')
 manufacturerReviews['physical:2e413af9c91e910f65d5']={name:'MCP23017-E/SP',variant:'digikey-kicad:Microchip Technology:MCP23017-E/SP:digikey-footprints:DIP-28_W7.62mm',asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',signature:'e1a9b4426c1c0b04',runtimeSignature:'e1a9b4426c1c0b04',sourceSignatures:['e1a9b4426c1c0b04'],source:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip MCP23017-E/SP',thermal:[75],functionText:'16-bit I/O expander with I²C/SPI interface',currentText:'GPIO and supply current depend on VDD, load and operating mode',supplyPins:['9','10'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf#page=20',bypassText:'Decouple VDD to VSS and configure address/reset pins.',bypassCondition:'Verify GPIO loading and interrupt pull-ups in the actual topology.',geometry:{first:'1',next:'2',opposite:'28',last:'14',pitchMm:2.54,rowSpacingMm:7.62,count:28},checks:exactIcChecks('MCP23017-E/SP','PDIP-28','Microchip MCP23017-E/SP','16 GPIO, serial interface and VDD/VSS match the manufacturer pin table','1.8–5.5 V recommended VDD','6.5 V VDD maximum and input stress limits are not operating targets','GPIO and supply current depend on load and mode','PDIP-28 θJA 75 °C/W reference','I²C or SPI serial interface with 16 GPIO pins','Decoupling, address straps and reset state depend on the application')}
 manufacturerReviews['physical:ac13058f87d2cf2eb520']={name:'MCP23018-E/SP',variant:'digikey-kicad:Microchip Technology:MCP23018-E/SP:digikey-footprints:DIP-28_W7.62mm',asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',signature:'2ee5d1aa9cea01ce',runtimeSignature:'2ee5d1aa9cea01ce',sourceSignatures:['2ee5d1aa9cea01ce'],source:'https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MCP23018-Data-Sheet-DS20002103.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip MCP23018-E/SP',thermal:[75],functionText:'16-bit I/O expander with open-drain outputs and I²C interface',currentText:'GPIO sink current and supply current depend on VDD, load and operating mode',supplyPins:['11','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MCP23018-Data-Sheet-DS20002103.pdf#page=15',bypassText:'Decouple VDD to VSS and configure ADDR and reset pins.',bypassCondition:'Verify open-drain sink loading, pull-ups and interrupt wiring in the actual topology.',geometry:{first:'1',next:'2',opposite:'28',last:'14',pitchMm:2.54,rowSpacingMm:7.62,count:28},checks:exactIcChecks('MCP23018-E/SP','PDIP-28','Microchip MCP23018-E/SP','16 open-drain GPIO, I²C, VDD/VSS and ADDR match the manufacturer pin table','1.8–5.5 V recommended VDD','6.5 V VDD maximum and input stress limits are not operating targets','GPIO sink current and supply current depend on load and mode','PDIP-28 θJA 75 °C/W reference','I²C serial interface with 16 open-drain GPIO pins','Decoupling, address/reset state and pull-ups depend on the application')}
 manufacturerReviews['physical:724dfa903143ff7fba7d']={...manufacturerReviews['physical:ac13058f87d2cf2eb520'],name:'MCP23018-E/SP-ND',variant:'digikey-kicad:unknown:MCP23018-E/SP-ND:digikey-footprints:DIP-28_W7.62mm',revision:'Microchip MCP23018-E/SP package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to MCP23018-E/SP.']}
 manufacturerReviews['physical:9c508ac3ee90d564d869']={name:'MCP23017-E/SO',variant:'digikey-kicad:Microchip Technology:MCP23017-E/SO:digikey-footprints:SOIC-28_W7.5mm',asset:'/assets/parts/ac169f8dccf85abf57f4526f562006a9ee65e54a3082bf0e57a0e3bf088f9480.svg',signature:'8b06716219dbeb34',runtimeSignature:'8b06716219dbeb34',sourceSignatures:['8b06716219dbeb34'],source:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip MCP23017-E/SO',thermal:[85],functionText:'16-bit I/O expander with I²C/SPI interface',currentText:'GPIO and supply current depend on VDD, load and operating mode',supplyPins:['9','10'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf#page=20',bypassText:'Decouple VDD to VSS and configure address/reset pins.',bypassCondition:'Verify GPIO loading and interrupt pull-ups in the actual topology.',geometry:{first:'1',next:'2',opposite:'28',last:'14',pitchMm:1.27,rowSpacingMm:7.5,count:28},checks:exactIcChecks('MCP23017-E/SO','SOIC-28','Microchip MCP23017-E/SO','16 GPIO, serial interface and VDD/VSS match the manufacturer pin table','1.8–5.5 V recommended VDD','6.5 V VDD maximum and input stress limits are not operating targets','GPIO and supply current depend on load and mode','SOIC-28 θJA 85 °C/W reference','I²C or SPI serial interface with 16 GPIO pins','Decoupling, address straps and reset state depend on the application')}
 manufacturerReviews['physical:9c508ac3ee90d564d869'].geometry={first:'1',next:'2',opposite:'28',last:'14',pitchMm:1.27,rowSpacingMm:9.4,count:28}
 for(const cfg of Object.values(attiny85Configs))manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,sourceSignatures:[cfg.signature],source:'https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-2586-AVR-8-bit-Microcontroller-ATtiny25-ATtiny45-ATtiny85_Datasheet.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip '+cfg.name,thermal:[200],functionText:'8-bit AVR microcontroller with USI, ADC and PWM',currentText:'Supply and GPIO current depend on clock, load and operating mode',supplyPins:['8','4'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-2586-AVR-8-bit-Microcontroller-ATtiny25-ATtiny45-ATtiny85_Datasheet.pdf#page=10',bypassText:'Decouple VCC to GND and preserve RESET/clock requirements.',bypassCondition:'Verify operating frequency against the actual VCC range and load.',geometry:cfg.geometry,checks:exactIcChecks(cfg.name,cfg.name.endsWith('PU')?'PDIP-8':'SOIC-8','Microchip '+cfg.name,'PB0–PB5, VCC and GND match the exact package pin table','2.7–5.5 V operating supply; high-frequency limits are VCC-dependent','6.0 V maximum and input stress limits are not operating targets','Supply and GPIO current depend on clock and load','Package θJA reference; board thermal rise remains application-dependent','USI SPI/I²C serial interface, ADC and hardware PWM','Decoupling and multifunction-pin configuration depend on the application')}
 for(const cfg of Object.values(attiny85Configs)){const alternate=cfg.id==='physical:5bf6a481d84d0e19839a'?'16c15f2cae231b62':'6b2f0036e259ac9e';manufacturerReviews[cfg.id].sourceSignatures=[cfg.signature,alternate];manufacturerReviews[cfg.id].runtimeSignature=alternate}
 manufacturerReviews['physical:fce910044ddb3a70262d'].sourceSignatures=['ab9c7e9917a36613','16c15f2cae231b62'];manufacturerReviews['physical:fce910044ddb3a70262d'].runtimeSignature='16c15f2cae231b62'
 manufacturerReviews['physical:097e1ae70d2362ca2f3d']={name:'MCP23008-E/P',variant:'digikey-kicad:Microchip Technology:MCP23008-E/P:digikey-footprints:DIP-18_W7.62mm',asset:'/assets/parts/693148b9ec30fbc367ee06ed78e975387a808b081edb4fc65b079f9dd9f033f2.svg',signature:'d3893eb55f549e13',runtimeSignature:'d3893eb55f549e13',sourceSignatures:['d3893eb55f549e13'],source:'https://ww1.microchip.com/downloads/en/DeviceDoc/21919e.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip MCP23008-E/P',thermal:[75],functionText:'8-bit I/O expander with I²C interface',currentText:'GPIO and supply current depend on VDD, load and operating mode',supplyPins:['18','9'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/en/DeviceDoc/21919e.pdf#page=23',bypassText:'Decouple VDD to VSS and configure address/reset pins.',bypassCondition:'Verify GPIO loading and interrupt pull-up in the actual topology.',geometry:{first:'1',next:'2',opposite:'18',last:'9',pitchMm:2.54,rowSpacingMm:7.62,count:18},checks:exactIcChecks('MCP23008-E/P','PDIP-18','Microchip MCP23008-E/P','Eight GPIO, I²C pins and VDD/VSS match the manufacturer pin table','1.8–5.5 V recommended VDD','6.5 V VDD maximum and input stress limits are not operating targets','GPIO and supply current depend on load and mode','PDIP-18 θJA 75 °C/W reference','I²C serial interface with eight GPIO pins','Decoupling, address straps, reset and interrupt pull-up depend on the application')}
 manufacturerReviews['physical:b08ba63065fb0e34e554']={...manufacturerReviews['physical:097e1ae70d2362ca2f3d'],name:'MCP23008-E/P-ND',variant:'digikey-kicad:unknown:MCP23008-E/P-ND:digikey-footprints:DIP-18_W7.62mm',revision:'Microchip MCP23008-E/P package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to MCP23008-E/P.']}
 manufacturerReviews['physical:9bd90e521599940f2f77']={name:'ATtiny84A-SS',variant:'sparkfun-kicad:ATtiny84A-SS:SparkFun-Semiconductor-Standard:SO-14',asset:'/assets/parts/46dcc92113817fe6a99712f08491791793ea7744ff6f56b355a9c0e6c0446fe5.svg',signature:'9bdc0720e26b30e8',runtimeSignature:'9bdc0720e26b30e8',sourceSignatures:['9bdc0720e26b30e8','b37184fb18e4e1f3'],source:'https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip ATtiny84A-SS',thermal:[200],functionText:'8-bit AVR microcontroller with TWI, ADC and PWM',currentText:'Supply and GPIO current depend on clock, load and operating mode',supplyPins:['1','14'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf#page=35',bypassText:'Decouple VCC to GND and preserve RESET/clock requirements.',bypassCondition:'Verify operating frequency against the actual VCC range and load.',geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:1.27,rowSpacingMm:5.6,count:14},checks:exactIcChecks('ATtiny84A-SS','SO-14','Microchip ATtiny84A-SS','PA/PB multifunction pins, VCC and GND match the exact package mapping','1.8–5.5 V operating supply; clock limits are VCC-dependent','6.0 V maximum and input stress limits are not operating targets','Supply and GPIO current depend on clock and load','SO-14 thermal reference; board rise remains application-dependent','TWI/I²C, ADC and hardware PWM','Decoupling and multifunction-pin configuration depend on the application')}
 for(const cfg of Object.values(timer555Configs))manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,sourceSignatures:[cfg.signature],source:cfg.source,manufacturerHost:'www.ti.com',revision:'TI '+cfg.name,thermal:[106],functionText:'555 timer',currentText:'Output current and timing depend on supply, load and frequency',supplyPins:['8','1'],support:[],supportField:'supportingCircuitry',bypassSource:cfg.source+'#page=10',bypassText:'Decouple VDD to GND and dimension timing components for the actual mode.',bypassCondition:'Verify output loading, frequency and supply range in the actual circuit.',geometry:cfg.geometry,checks:exactIcChecks(cfg.name,cfg.name.includes('CDR')?'SOIC-8':'PDIP-8','TI '+cfg.name,'TRIG, THRES, DISCH, OUT, RESET/CONT and VDD/GND match the manufacturer pin table',cfg.supply,cfg.absolute,'Output current and timing are conditional on load and frequency','Package θJA 106 °C/W reference','Precision timer with monostable/astable/PWM modes','Decoupling and timing-network selection depend on the application')}
 for(const cfg of Object.values(lm386Configs))manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,runtimeSignatures:cfg.signatures||[cfg.signature],sourceSignatures:cfg.signatures||[cfg.signature],source:'https://www.ti.com/lit/ds/symlink/lm386.pdf',manufacturerHost:'www.ti.com',revision:'TI '+cfg.name,thermal:[107],functionText:'Low-voltage audio power amplifier',currentText:'Output current and dissipation depend on speaker load, supply and duty cycle',supplyPins:['6','4'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/lm386.pdf#page=7',bypassText:'Use the documented bypass and gain-setting network for the chosen gain.',bypassCondition:'Compare the actual speaker load, supply rail and thermal conditions against the LM386 grade.',geometry:cfg.geometry,checks:exactIcChecks(cfg.name,cfg.variant.includes('SOIC')?'SOIC-8':'PDIP-8','TI '+cfg.name,'GAIN, −IN, +IN, GND, OUT, V+, BYPASS and GAIN match the manufacturer pin table',cfg.supply,'22 V supply stress limit is not an operating target','Output current and dissipation depend on speaker load and duty cycle','Package θJA 107 °C/W reference','Low-voltage audio power amplifier','Bypass, gain-setting and speaker-load requirements depend on the application')}
 for(const cfg of Object.values(flipFlopConfigs))manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,sourceSignatures:[cfg.signature],source:'https://www.ti.com/lit/ds/symlink/'+(cfg.name==='CD4013BE'?'cd4013b':'sn74ls74')+'.pdf',manufacturerHost:'www.ti.com',revision:'TI '+cfg.name,thermal:[67],functionText:cfg.functionText,currentText:'Output current and switching dissipation depend on frequency, load and supply',supplyPins:['14','7'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/'+(cfg.name==='CD4013BE'?'cd4013b':'sn74ls74')+'.pdf#page=12',bypassText:'Decouple the supply and tie unused asynchronous controls to defined logic states.',bypassCondition:'Compare clock edge rate, input thresholds and output loading against the actual topology.',geometry:{first:'1',next:'2',opposite:'14',last:'7',pitchMm:2.54,rowSpacingMm:7.62,count:14},checks:exactIcChecks(cfg.name,'PDIP-14','TI '+cfg.name,'All 14 flip-flop, supply and ground pins match the manufacturer pin table',cfg.supply,'Supply and input stress values are absolute limits, not operating targets','Output current and switching dissipation depend on frequency, load and supply','PDIP-14 θJA 67 °C/W reference','Dual edge-triggered CMOS/TTL storage element','Decoupling and defined asynchronous control states depend on the application')}
 manufacturerReviews['physical:eb3bcd969d1b69e94cfa'].geometry.twoSided=true
 manufacturerReviews['physical:1bb69edcc98a31253044'].geometry.twoSided=true
 manufacturerReviews['physical:bab4f399b7ed8734b795'].geometry.last='7'
 // Digi-Key's -ND suffix records are supplier order aliases, not different
 // silicon. Keep their exact registry identities while binding the documented
 // Microchip package pinout and limits to the same physical artwork.
 const mcp23017NdConfigs=[
  {id:'physical:ef71798c4c7cd5093202',name:'MCP23017-E/SO-ND',pkg:'SOIC-28',asset:'/assets/parts/ac169f8dccf85abf57f4526f562006a9ee65e54a3082bf0e57a0e3bf088f9480.svg',signature:'8b06716219dbeb34',variant:'digikey-kicad:unknown:MCP23017-E/SO-ND:digikey-footprints:SOIC-28_W7.5mm',geometry:{first:'1',next:'2',opposite:'28',last:'14',pitchMm:1.27,rowSpacingMm:9.4,count:28}},
  {id:'physical:4be68e09487953d6139e',name:'MCP23017-E/SP-ND',pkg:'PDIP-28',asset:'/assets/parts/ec5b662efd8a984d68d8be7d31a378d31837515ea159c30e0e234d0c7b91385b.svg',signature:'e1a9b4426c1c0b04',variant:'digikey-kicad:unknown:MCP23017-E/SP-ND:digikey-footprints:DIP-28_W7.62mm',geometry:{first:'1',next:'2',opposite:'28',last:'14',pitchMm:2.54,rowSpacingMm:7.62,count:28}}
 ]
 const mcp23017NdLabels=['GPB0','GPB1','GPB2','GPB3','GPB4','GPB5','GPB6','GPB7','VDD','VSS','NC','SCK','SDA','NC','A0','A1','A2','~RESET','INTB','INTA','GPA0','GPA1','GPA2','GPA3','GPA4','GPA5','GPA6','GPA7']
 for(const cfg of mcp23017NdConfigs)manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,sourceSignatures:[cfg.signature],source:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf',manufacturerHost:'ww1.microchip.com',revision:'Microchip MCP23017-E package; Digi-Key -ND supplier suffix',thermal:[cfg.pkg==='SOIC-28'?85:75],functionText:'16-bit I/O expander with I²C/SPI interface',currentText:'GPIO and supply current depend on VDD, load and operating mode',supplyPins:['9','10'],support:[],supportField:'supportingCircuitry',bypassSource:'https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf#page=20',bypassText:'Decouple VDD to VSS and configure address/reset pins.',bypassCondition:'The -ND suffix is a supplier ordering alias; verify package and stock lot separately.',geometry:cfg.geometry,checks:exactIcChecks(cfg.name,cfg.pkg,'Microchip MCP23017 datasheet; -ND supplier alias','All 28 physical pins match the MCP23017 package pin table','1.8–5.5 V recommended VDD','6.5 V VDD maximum and input stress limits are not operating targets','GPIO and supply current depend on load and mode',''+cfg.pkg+' thermal reference; assembled-board performance remains application-dependent','I²C or SPI serial interface with 16 GPIO pins','Decoupling, address straps and reset state depend on the application')}
 const mcp600NdConfigs=[
  {id:'physical:eee63060353eed50ce6f',base:'physical:90f96ed7fb91440f9dcb',name:'MCP6002-I/P-ND',variant:'digikey-kicad:unknown:MCP6002-I/P-ND:digikey-footprints:DIP-8_W7.62mm'},
  {id:'physical:6d16244b56e70c9ba805',base:'physical:197c76992d0e8eb0fe09',name:'MCP6004-I/P-ND',variant:'digikey-kicad:unknown:MCP6004-I/P-ND:digikey-footprints:DIP-14_W3mm'}
 ]
 for(const cfg of mcp600NdConfigs)manufacturerReviews[cfg.id]={...manufacturerReviews[cfg.base],name:cfg.name,variant:cfg.variant,revision:'Microchip MCP600x package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to the documented MCP600x order code.']}
 const atmegaNdReviews=[
  ['physical:8467c74be5301fc08169','physical:00dfd09769e40a47ad8e','ATMEGA328P-AU-ND','digikey-kicad:unknown:ATMEGA328P-AU-ND:digikey-footprints:TQFP-32_7x7mm'],
  ['physical:077bec71546c635c15d5','physical:9f41d7fb6bcd6710b7c3','ATMEGA328P-AURCT-ND','digikey-kicad:unknown:ATMEGA328P-AURCT-ND:digikey-footprints:TQFP-32_7x7mm'],
  ['physical:5e5cf3cee34c9439c4ed','physical:c9d286f532d20b820760','ATMEGA328-PU-ND','digikey-kicad:unknown:ATMEGA328-PU-ND:digikey-footprints:DIP-28_W7.62mm'],
  ['physical:de020210f215c06562ac','physical:d4830455fe537033ec91','ATMEGA328P-PU-ND','digikey-kicad:unknown:ATMEGA328P-PU-ND:digikey-footprints:DIP-28_W7.62mm'],
  ['physical:78b61d953de5bed3d6c1','physical:4f17387e6427cf2fe4f5','ATMEGA328PB-AU-ND','digikey-kicad:unknown:ATMEGA328PB-AU-ND:digikey-footprints:TQFP-32_7x7mm']
 ]
 for(const [id,base,name,variant] of atmegaNdReviews)manufacturerReviews[id]={...manufacturerReviews[base],name,variant,revision:(manufacturerReviews[base]?.revision||'Microchip ATmega328 order code')+'; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to the exact Microchip order code.']}
 const mcp6001Review={name:'MCP6001T-I/OT',variant:'digikey-kicad:Microchip Technology:MCP6001T-I/OT:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'2f2779b28f9c14fa',runtimeSignature:'6e5fa240ee5224a4',sourceSignatures:['2f2779b28f9c14fa','6e5fa240ee5224a4'],source:'https://www.microchip.com/content/dam/mchp/documents/MSLD/ProductDocuments/DataSheets/MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L.pdf',manufacturerHost:'www.microchip.com',revision:'DS20001733L; MCP6001T-I/OT, SOT-23-5 orderable',thermal:[250],functionText:'Single rail-to-rail operational amplifier',currentField:'currentGuidance',currentPage:2,currentText:'±30 mA output and supply pins absolute maximum; analog input clamp current ±2 mA',supplyPins:['5','2'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.microchip.com/content/dam/mchp/documents/MSLD/ProductDocuments/DataSheets/MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L.pdf#page=11',bypassText:'Bypass VDD to VSS and verify feedback stability for the application',bypassCondition:'Check actual load and circuit stability.',geometry:{kind:'staggered5',pitchMm:.95,rowSpacingMm:2.7,count:5},checks:exactIcChecks('MCP6001T-I/OT','SOT-23-5','DS20001733L','OUT, VSS, IN+, IN− and VDD match the SOT-23-5 pin table','1.8–6.0 V supply; other parameters characterized at 1.8–5.5 V','7 V supply and ±2 mA input/±30 mA output values are stress limits','Output and supply current depend on load and duty cycle','SOT-23-5 thermal metric; assembled-board cooling remains application-dependent','Single rail-to-rail operational amplifier','Bypass, feedback stability and input common-mode conditions depend on the application')}
 manufacturerReviews['physical:b74074c1a7a3c257b77c']=mcp6001Review
 manufacturerReviews['physical:8c490636e8176dc4f481']={...mcp6001Review,name:'MCP6001T-I/OTCT-ND',variant:'digikey-kicad:unknown:MCP6001T-I/OTCT-ND:digikey-footprints:SOT-753',revision:'Microchip MCP6001T-I/OT package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to MCP6001T-I/OT.']}
 manufacturerReviews['physical:a576fdd4c90b08c1aaf5']={...manufacturerReviews['physical:4b01d2f4a8d4e8855cbd'],name:'MCP1700-3302E/TO-ND',variant:'digikey-kicad:unknown:MCP1700-3302E/TO-ND:digikey-footprints:TO-92-3',revision:'Microchip MCP1700-3302E/TO package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to MCP1700-3302E/TO.']}
 manufacturerReviews['physical:8896cf2d68a16ce2f49d']={name:'MCP1700T-3302E/TT',variant:'digikey-kicad:Microchip Technology:MCP1700T-3302E/TT:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'d5b2569bcd6e8d57',runtimeSignature:'d5b2569bcd6e8d57',source:'https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf',manufacturerHost:'www.microchip.com',revision:'DS20001826F Rev F; MCP1700T-3302E/TT 3.3 V SOT-23-3 orderable',thermal:[250],functionText:'Fixed 3.3 V low-quiescent-current linear regulator',currentField:'outputCurrentGuidance',currentPage:14,currentText:'Up to 250 mA continuous for output ≥2.5 V, subject to input/output differential and junction temperature',supplyPins:['3','1'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf#page=14',bypassText:'Minimum 1 µF output capacitor with ESR 0–2 Ω; input capacitance depends on source and load',bypassCondition:'Determine actual input capacitance from source impedance, proximity and load current.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:exactIcChecks('MCP1700T-3302E/TT','SOT-23-3','DS20001826F Rev F','SOT-23 pin 1 GND, pin 2 VOUT and pin 3 VIN match the package drawing','VIN 2.3–6 V; 3.3 V regulation needs load-dependent dropout headroom','6.5 V input is a stress limit, not operating voltage','250 mA output is conditional on thermal and differential limits','SOT-23 θJA reference; assembled-board cooling remains application-dependent','Three-terminal analog linear regulator','Output capacitance and input source impedance remain application-dependent')}
 manufacturerReviews['physical:8cc39207eb83455905b6']={...manufacturerReviews['physical:8896cf2d68a16ce2f49d'],name:'MCP1700T3302ETTCT-ND',variant:'digikey-kicad:unknown:MCP1700T3302ETTCT-ND:digikey-footprints:SOT-23-3',revision:'Microchip MCP1700T-3302E/TT package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to MCP1700T-3302E/TT.']}
 manufacturerReviews['physical:44a50fbf503a834280f3']={...manufacturerReviews['physical:08cacf54abf58bb7fe0d'],name:'ATTINY84A-PU-ND',variant:'digikey-kicad:unknown:ATTINY84A-PU-ND:digikey-footprints:DIP-14_W3mm',revision:'Microchip ATTINY84A-PU package; Digi-Key -ND supplier suffix',conditions:['The -ND suffix is a supplier ordering alias; package and electrical evidence remain bound to ATTINY84A-PU.']}
 manufacturerReviews['physical:9e4b3868c477ff09e801']={name:'TL431CLPM',variant:'digikey-kicad:Texas Instruments:TL431CLPM:digikey-footprints:TO-92-3_Formed_Leads',asset:'/assets/parts/76b66847adbaed2697564ad9b026e64ec039b34639f7a31f5bc377b0bba68deb.svg',signature:'09c0a50799127d45',runtimeSignature:'09c0a50799127d45',source:'https://www.ti.com/lit/ds/symlink/tl431.pdf',manufacturerHost:'www.ti.com',revision:'SLVS543S, May 2024; TL431CLPM TO-92 orderable',thermal:[180],functionText:'Adjustable precision shunt reference',currentField:'currentGuidance',currentPage:5,currentText:'1–100 mA recommended cathode current; actual power dissipation and grade limits apply',supplyPins:['3','2'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/tl431.pdf#page=23',bypassText:'Limit cathode current with a series network and use the reference divider for regulation',bypassCondition:'Check load current, resistor dissipation and capacitive-load stability.',geometry:{kind:'linear',first:'1',next:'2',last:'3',pitchMm:2.6,count:3},checks:exactIcChecks('TL431CLPM','TO-92-3','SLVS543S','TO-92 pin 1 REF, pin 2 A and pin 3 K match the package pin table','2.5–36 V cathode/reference operating range','37 V cathode voltage and 150 mA current are stress limits only','1–100 mA recommended cathode current is conditional on dissipation','TO-92 thermal reference; assembled-board cooling remains application-dependent','Adjustable precision shunt reference','Series current limiting and feedback resistors depend on the application')}
 manufacturerReviews['physical:7323cdb9efc52ae91eb2']={name:'TL431AQDBZR,215',variant:'digikey-kicad:Nexperia USA Inc.:TL431AQDBZR,215:digikey-footprints:SOT-23-3',asset:'/assets/parts/a7f1ee57add7b28d0730983050beb53cc8923a89b8dac6a0d749481c3d27470b.svg',signature:'8c08c98479d97610',runtimeSignature:'8c08c98479d97610',source:'https://assets.nexperia.com/documents/data-sheet/TL431.pdf',manufacturerHost:'assets.nexperia.com',revision:'Nexperia TL431 family; TL431AQDBZR,215 SOT-23-3 orderable',thermal:[250],functionText:'Adjustable precision shunt reference',currentField:'currentGuidance',currentPage:5,currentText:'1–100 mA recommended cathode current; actual power dissipation and grade limits apply',supplyPins:['1','3'],support:[],supportField:'supportingCircuitry',bypassSource:'https://assets.nexperia.com/documents/data-sheet/TL431.pdf#page=18',bypassText:'Limit cathode current with a series network and use the reference divider for regulation',bypassCondition:'Check load current, resistor dissipation and capacitive-load stability.',geometry:{kind:'triangle',first:'1',next:'2',opposite:'3',pitchMm:1.9,landRowMm:2.1,count:3},checks:exactIcChecks('TL431AQDBZR,215','SOT-23-3','Nexperia TL431 family','SOT-23 pin 1 K, pin 2 REF and pin 3 A match the manufacturer diagram','2.5–36 V cathode/reference operating range','37 V cathode voltage and 150 mA current are stress limits only','1–100 mA recommended cathode current is conditional on dissipation','SOT-23 thermal reference; assembled-board cooling remains application-dependent','Adjustable precision shunt reference','Series current limiting and feedback resistors depend on the application')}
 manufacturerReviews['physical:b80fc153a2354f7edf53']={name:'ULN2003D1013TR',variant:'digikey-kicad:STMicroelectronics:ULN2003D1013TR:digikey-footprints:SOIC-16_W3.90mm',asset:'/assets/parts/6c650c41192175bcdc55c8cc7e61d3ac5ecf5c21c21f988cb3b952a6e14a01c0.svg',signature:'c867dd41be7e45f3',runtimeSignature:'e7b3f335f94d0f33',sourceSignatures:['c867dd41be7e45f3','e7b3f335f94d0f33'],source:'https://www.st.com/resource/en/datasheet/uln2003.pdf',manufacturerHost:'www.st.com',revision:'STMicroelectronics ULN2003A family; ULN2003D1013TR SOIC-16 orderable',thermal:[95],functionText:'Seven-channel open-collector Darlington sink driver',currentText:'500 mA peak per channel; package current and thermal derating apply',supplyPins:['9','8'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.st.com/resource/en/datasheet/uln2003.pdf#page=1',bypassText:'Connect COM to the load-supply clamp for inductive loads and bypass the logic supply',bypassCondition:'COM is not a logic ground; use the documented clamp arrangement.',geometry:{kind:'dip',first:'1',next:'2',opposite:'16',last:'8',pitchMm:1.27,rowSpacingMm:5.4,count:16},checks:exactIcChecks('ULN2003D1013TR','SOIC-16','STMicroelectronics ULN2003A family','IN1–IN7, GND, COM and OUT1–OUT7 match the ST pin diagram','4.75–5.25 V logic supply and load-dependent output conditions','7 V VCC, 30 V inputs and 50 V outputs are stress limits only','500 mA channel peak is conditional on duty cycle, voltage drop and thermal limits','SOIC-16 θJA 95 °C/W reference','Seven open-collector Darlington sink channels','COM clamp and local bypass depend on the inductive-load topology')}
 const sn74lvc1gConfigs={
  'physical:71a730ad36a3fa623626':{id:'physical:71a730ad36a3fa623626',name:'SN74LVC1G04DBVR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G04DBVR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'4107774768761aa1',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g04.pdf',interface:'single inverter',support:'Local VCC bypass; input and output loading remain topology-dependent.',labels:{'1':'NC','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:72e48565696821398a57':{id:'physical:72e48565696821398a57',name:'SN74LVC1G07DBVR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G07DBVR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'4107774768761aa1',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g07.pdf',interface:'open-drain buffer',support:'Open-drain output requires an external pull-up selected for the actual rail and speed.',labels:{'1':'NC','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:c310a85f6ee374200802':{id:'physical:c310a85f6ee374200802',name:'SN74LVC1G08DBVR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G08DBVR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'4cca65a0f713e73e',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g08.pdf',interface:'two-input AND gate',support:'Local VCC bypass and defined states on both inputs are required.',labels:{'1':'A','2':'B','3':'GND','4':'Y','5':'VCC'}},
  'physical:a5d71364a50f46fea9a6':{id:'physical:a5d71364a50f46fea9a6',name:'SN74LVC1G125DBVR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G125DBVR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'9abb9ef8c1559bbc',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g125.pdf',interface:'tri-state buffer',support:'Define ~OE and input states; local VCC bypass is required.',labels:{'1':'~OE','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:0d3c281493351b06a79e':{id:'physical:0d3c281493351b06a79e',name:'SN74LVC1G14DBVR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G14DBVR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'4107774768761aa1',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g14.pdf',interface:'Schmitt-trigger inverter',support:'Local VCC bypass and defined input levels are required.',labels:{'1':'NC','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:36f9d23b17541152317a':{id:'physical:36f9d23b17541152317a',name:'SN74LVC1G17DBVR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G17DBVR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'4107774768761aa1',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g17.pdf',interface:'Schmitt-trigger buffer',support:'Local VCC bypass and defined input levels are required.',labels:{'1':'NC','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:498cb7d50290d0d4ee5e':{id:'physical:498cb7d50290d0d4ee5e',name:'SN74LVC1G07DCKR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G07DCKR:digikey-footprints:SOT-753',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'4107774768761aa1',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g07.pdf',interface:'open-drain buffer',support:'Open-drain output requires an external pull-up selected for the actual rail and speed.',labels:{'1':'NC','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:62d039cf3fe0c48936c5':{id:'physical:62d039cf3fe0c48936c5',name:'SN74LVC1G125DCKR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G125DCKR:digikey-footprints:SOT-353',asset:'/assets/parts/f514f19eea88a01a5266a94027e9f3e32a2a6aef1f51050a434862bcdff86459.svg',signature:'9abb9ef8c1559bbc',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g125.pdf',interface:'tri-state buffer',support:'Define ~OE and input states; local VCC bypass is required.',labels:{'1':'~OE','2':'A','3':'GND','4':'Y','5':'VCC'}},
  'physical:301602dbc12aefb934e6':{id:'physical:301602dbc12aefb934e6',name:'SN74LVC1G08DCKR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G08DCKR:digikey-footprints:SC-70-5',asset:'/assets/parts/2abeafe66fccde4c2c44d646cc4cc5667a18963a492949117a7888dcf2560359.svg',signature:'3a134597ab9e1af5',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g08.pdf',interface:'two-input AND gate',support:'Local VCC bypass and defined states on both inputs are required.',package:'SC-70-5',geometry:{kind:'staggered5',pitchMm:.65,rowSpacingMm:2.2,count:5},labels:{'1':'A','2':'B','3':'GND','4':'Y','5':'VCC'}},
  'physical:a4a3d10d59dea5d692e7':{id:'physical:a4a3d10d59dea5d692e7',name:'SN74LVC1G17DCKR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G17DCKR:digikey-footprints:SC-70-5',asset:'/assets/parts/2abeafe66fccde4c2c44d646cc4cc5667a18963a492949117a7888dcf2560359.svg',signature:'a36e4610338c993a',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g17.pdf',interface:'Schmitt-trigger buffer',support:'Local VCC bypass and defined input levels are required.',package:'SC-70-5',geometry:{kind:'staggered5',pitchMm:.65,rowSpacingMm:2.2,count:5},labels:{'1':'NC','2':'A','3':'GND','4':'Y','5':'VCC'}}
 }
 for(const cfg of Object.values(sn74lvc1gConfigs))manufacturerReviews[cfg.id]={name:cfg.name,variant:cfg.variant,asset:cfg.asset,signature:cfg.signature,runtimeSignature:cfg.signature,sourceSignatures:[cfg.signature],source:cfg.source,manufacturerHost:'www.ti.com',revision:'TI '+cfg.name+' orderable',thermal:[250],functionText:cfg.interface,currentText:'±24 mA class output drive; pin stress and thermal limits apply',supplyPins:['5','3'],support:[],supportField:'supportingCircuitry',bypassSource:cfg.source+'#page=10',bypassText:cfg.support,bypassCondition:'Verify actual logic thresholds, output loading and VCC conditions.',geometry:cfg.geometry||{kind:'staggered5',pitchMm:.95,rowSpacingMm:2.7,count:5},checks:exactIcChecks(cfg.name,cfg.package||'SOT-23-5','TI '+cfg.name,'All five package pins match the TI package table and function diagram','1.65–5.5 V operating VCC','6.5 V VCC and ±50 mA pin values are stress limits only','Output drive depends on VCC, temperature and load','Package thermal reference; assembled-board cooling remains application-dependent',cfg.interface,cfg.support)}
 manufacturerReviews['physical:b435bbc6d83d7bc6d1da']={name:'SN74LVC1G123DCTR',variant:'digikey-kicad:Texas Instruments:SN74LVC1G123DCTR:digikey-footprints:MSOP-8_W2.80mm',asset:'/assets/parts/259c5185246e343b07ec88b0528a3fe127904e7efbc0c2cb7233ef1fdbfb591c.svg',signature:'8e45e1ff2bf11961',runtimeSignature:'8e45e1ff2bf11961',source:'https://www.ti.com/lit/ds/symlink/sn74lvc1g123.pdf',manufacturerHost:'www.ti.com',revision:'TI SN74LVC1G123DCTR MSOP-8 orderable',thermal:[150],functionText:'Retriggerable monostable multivibrator',currentField:'currentGuidance',currentPage:5,currentText:'±24 mA class output drive; pin stress and thermal limits apply',supplyPins:['8','4'],support:[],supportField:'supportingCircuitry',bypassSource:'https://www.ti.com/lit/ds/symlink/sn74lvc1g123.pdf#page=10',bypassText:'Use the documented Rext/Cext timing network and local VCC bypass',bypassCondition:'Timing tolerance, leakage and retrigger behavior depend on the actual network.',geometry:{kind:'dip',first:'1',next:'2',opposite:'8',last:'4',pitchMm:.65,rowSpacingMm:3.4,count:8},checks:exactIcChecks('SN74LVC1G123DCTR','MSOP-8','TI SN74LVC1G123DCTR','~A, B, ~CLR, GND, Q, Cext, Rext/Cext and VCC match the package table','1.65–5.5 V operating VCC','6.5 V VCC and ±50 mA pin values are stress limits only','Output drive depends on VCC, temperature and load','MSOP-8 thermal reference; assembled-board cooling remains application-dependent','Retriggerable monostable multivibrator','Rext/Cext timing network and local bypass are required')}
 const api={evidenceFor:reviewedEvidenceFor,landPatterns,compareLandPattern,manufacturerReviews,reviewGeometry,reviewLandOverlap,applyManufacturerReview}
 if(typeof module!=='undefined')module.exports=api
 else root.CircuitMindDeviceEvidence=api
})(typeof window!=='undefined'?window:globalThis)

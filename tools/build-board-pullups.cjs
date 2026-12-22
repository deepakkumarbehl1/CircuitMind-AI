// Extract only explicit two-terminal resistor connections to documented rails.
// Resistor networks and unrecognized values remain unclassified.
const fs=require('node:fs'),path=require('node:path')
const {readBoard}=require('./eagle-board-pins.cjs')
const {valueOf}=require('./build-board-passives.cjs')
const proofs=require('../board-pin-evidence')
const dir=path.join(__dirname,'../competition/verification/visual-usability/board-sources')
function compile(board,proof){
 if(board.sha256!==proof.sha256)throw Error('Board source hash mismatch')
 const roles={'SDA':'SDA','SCL':'SCL','SDI/SDA':'SDA','SCK/SCL':'SCL'}
 const railLabels=new Set(['VIN','VCC','VDD','3.3V','VBUS'])
 const rails=proof.pins.filter(p=>railLabels.has(p.label.toUpperCase())).flatMap(p=>[
  {net:p.net,pin:p.id,label:p.label},...(p.seriesPath?[{net:p.seriesPath.toNet,pin:p.id,label:p.label}]:[])])
 const found=[]
 for(const signal of proof.pins){
  const role=roles[signal.label.toUpperCase()]
  if(!role||!signal.net)continue
  for(const element of board.elements){
   const spec=valueOf(element.name,element.value),nets=element.pads.map(p=>p.net)
   if(spec?.model!=='resistor'||nets.length!==2||!nets.includes(signal.net)||nets[0]===nets[1])continue
   const other=nets.find(n=>n!==signal.net),rail=rails.find(r=>r.net&&r.net===other)
   if(!rail)continue
   // Multiple headers can expose the same bus. One physical resistor is
   // one pull-up, regardless of how many connector aliases share its net.
   if(found.some(p=>p.resistor===element.name&&p.signalNet===signal.net))continue
   found.push({signalPin:signal.id,role,signalNet:signal.net,resistor:element.name,resistanceOhm:spec.resistanceOhm,
    railNet:other,railPin:rail.pin,railLabel:rail.label})
  }
 }
 return {variant:proof.variant,name:proof.name,source:proof.source,revision:proof.revision,sha256:proof.sha256,pullups:found}
}
function build(){
 const configs=fs.readdirSync(dir).filter(f=>f.endsWith('-map.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))
 return proofs.map(proof=>{
  const config=configs.find(c=>c.variant===proof.variant)
  if(!config||config.boardSha256!==proof.sha256)throw Error('Missing pinned board')
  return compile(readBoard(fs.readFileSync(path.join(dir,config.boardFile))),proof)
 }).filter(p=>p.pullups.length)
}
if(require.main===module){
 const output='// Derived from pinned manufacturer PCB files; see board-sources for attribution.\n'+
  '(function(){const data='+JSON.stringify(build(),null,2)+';if(typeof module!==\'undefined\')module.exports=data;else window.CircuitMindBoardPullups=data})()\n'
 const file=path.join(__dirname,'../board-pullups.js')
 if(process.argv.includes('--write'))fs.writeFileSync(file,output)
 else if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==output)throw Error('Board pull-up evidence is stale')
 console.log(JSON.stringify(build().map(b=>({variant:b.variant,pullups:b.pullups.length}))))
}
module.exports={compile,build}

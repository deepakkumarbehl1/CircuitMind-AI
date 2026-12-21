// Compare a Fritzing variant against a pinned manufacturer Eagle board.
// Only header positions are geometrically verified. Port contacts can be on
// the opposite side of the PCB and remain explicitly location-unverified.
const fs=require('node:fs'),path=require('node:path')
const {readBoard}=require('./eagle-board-pins.cjs')
const {loadRows}=require('./import-collections.cjs')
const configFile=process.argv[2]
if(!configFile)throw Error('Usage: node tools/verify-board-mapping.cjs <map.json> [--write]')
const config=JSON.parse(fs.readFileSync(configFile,'utf8'))
const board=readBoard(fs.readFileSync(path.join(path.dirname(configFile),config.boardFile)))
if(board.sha256!==config.boardSha256)throw Error('Board source hash differs')
const rows=loadRows(config.libraryFile||'adafruitLibrary.js',config.libraryVariable||(config.libraryFile?'importedLibrary':'adafruitLibrary'))
const row=rows.find(r=>r[0]===config.libraryRow&&r[5]===config.variant&&r[1]===config.name)
if(!row)throw Error('Exact Fritzing variant not found')
const repair=require('../source-pin-repairs.js').find(r=>r.id===row[0]&&r.variant===row[5]&&r.previousArtwork===row[6])
if(repair){row=row.slice();row[6]=repair.artwork;row[7]=repair.w;row[8]=repair.h;row[9]=repair.pads}
const pads=new Map(row[9].map(([id,label,x,y])=>[id,{id,label,x,y}]))
if(process.argv.includes('--suggest')){
 const {matchBoardTerminals}=require('./match-board-terminals.cjs')
 const candidates=matchBoardTerminals(board,[...pads.values()],{aliases:config.netAliases||{}})
 console.log(JSON.stringify({variant:config.variant,boardSha256:board.sha256,
  status:'review-required',candidates},null,2))
 process.exit(0)
}
const boardPads=new Map(board.elements.flatMap(e=>e.pads.map(p=>[e.name+':'+p.id,p])))
const elements=new Map(board.elements.map(element=>[element.name,element]))
const mapping=new Map(config.mappings.map(([key,id,kind,expectedNet])=>{
 const physical=boardPads.get(key),pin=pads.get(id)
 if(!physical||!pin||!physical.net||physical.net!==(expectedNet||pin.label))throw Error('Missing or conflicting net: '+key+' / '+id)
 if(!['header','port'].includes(kind))throw Error('Unknown mapping kind')
 const via=config.indirectNets?.[key]
 if(via){
  const pads=elements.get(via.element)?.pads||[]
  if(!via.net||via.net===physical.net||pads.length!==2||
     !pads.some(p=>p.net===physical.net)||!pads.some(p=>p.net===via.net))throw Error('Invalid documented series path: '+key)
 }
 return [key,{key,id,kind,physical,pin,via}]
}))
if(mapping.size!==pads.size||new Set([...mapping.values()].map(m=>m.id)).size!==pads.size)throw Error('Incomplete or repeated mapping')
const [a,b,c]=config.anchors.map(k=>mapping.get(k))
if(!a||!b||[a,b,c].filter(Boolean).some(v=>v.kind!=='header'))throw Error('Invalid anchors')
const dx1=b.physical.x-a.physical.x,dy1=b.physical.y-a.physical.y
const dx2=c?c.physical.x-a.physical.x:0,dy2=c?c.physical.y-a.physical.y:0
const det=dx1*dy2-dx2*dy1
if(!c){
 const length=dx1*dx1+dy1*dy1
 if(length<1e-8)throw Error('Coincident anchors')
 for(const m of mapping.values())if(m.kind==='header'&&Math.abs((m.physical.x-a.physical.x)*dy1-(m.physical.y-a.physical.y)*dx1)/Math.sqrt(length)>.01)throw Error('Two anchors require collinear header pads')
}else if(Math.abs(det)<1e-8)throw Error('Collinear anchors')
function coefficients(axis){
 const u=b.pin[axis]-a.pin[axis],v=c?c.pin[axis]-a.pin[axis]:0
 const length=dx1*dx1+dy1*dy1
 const x=c?(u*dy2-v*dy1)/det:u*dx1/length,y=c?(dx1*v-dx2*u)/det:u*dy1/length
 return [x,y,a.pin[axis]-x*a.physical.x-y*a.physical.y]
}
const X=coefficients('x'),Y=coefficients('y'),scale=c?Math.sqrt(Math.abs(X[0]*Y[1]-X[1]*Y[0])):Math.hypot(b.pin.x-a.pin.x,b.pin.y-a.pin.y)/Math.hypot(dx1,dy1)
if(!Number.isFinite(scale)||scale<.01)throw Error('Invalid coordinate transform')
const project=(p,v)=>v[0]*p.x+v[1]*p.y+v[2]
const evidence=[...mapping.values()].map(({key,id,kind,physical,pin,via})=>{
 const error=Math.hypot(project(physical,X)-pin.x,project(physical,Y)-pin.y)/scale
 if(kind==='header'&&error>.1)throw Error('Header position differs: '+key+' '+error.toFixed(3)+' mm')
 return {id,label:pin.label,boardPad:key,net:physical.net,boardMm:{x:physical.x,y:physical.y},
  status:kind==='header'?'board-position-matched':'port-net-matched-location-unverified',
  positionErrorMm:kind==='header'?+error.toFixed(5):null,...(via?{seriesPath:{element:via.element,toNet:via.net}}:{})}
})
const result={name:config.name,variant:config.variant,libraryRow:config.libraryRow,source:config.source,revision:config.revision,
 sha256:board.sha256,license:config.license,attribution:config.attribution,pins:evidence}
if(process.argv.includes('--write')){
 const data='// Derived from manufacturer PCB designs. See board-sources for per-board licenses and attribution.\n'+
  '(function(){const evidence='+JSON.stringify([result],null,1)+';if(typeof module!==\'undefined\')module.exports=evidence;else window.CircuitMindBoardPinEvidence=evidence})()\n'
 const previous=fs.existsSync('board-pin-evidence.js')?require('../board-pin-evidence.js'):[]
 const all=[...previous.filter(e=>e.variant!==result.variant),result]
 fs.writeFileSync('board-pin-evidence.js',data.replace(JSON.stringify([result],null,1),JSON.stringify(all,null,1)))
}
console.log(JSON.stringify({variant:config.variant,headerPositions:evidence.filter(p=>p.status==='board-position-matched').length,
 portNets:evidence.filter(p=>p.status==='port-net-matched-location-unverified').length,
 maxHeaderErrorMm:Math.max(...evidence.map(p=>p.positionErrorMm||0)),sha256:board.sha256}))

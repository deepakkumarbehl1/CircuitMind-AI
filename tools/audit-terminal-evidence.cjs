// Report electrical function and physical location evidence independently.
const fs=require('node:fs'),path=require('node:path')
const signature=require('../pin-agreement-signature'),boards=require('../board-pin-evidence')
const {loadRegistry,summarize}=require('./audit-electrical-coverage.cjs')
const {format}=require('../pin-label')
const {manufacturerDrawingMatch}=require('../pin-agreement')
function source(value){try{return new URL(value).protocol==='https:'?value:null}catch{return null}}
function assess(p,board,drawing){
 const e=p.libraryElectricalEvidence,summary=summarize(p),packageOK=summary?.packagePinoutMatches===p.pads.length&&p.pads.length>0
 const boardOK=board?.name===p.name&&board?.variant===p.variant&&source(board.source)
 const seen=new Set()
 return p.pads.map(pin=>{
  const duplicate=seen.has(pin.id);seen.add(pin.id)
  const match=boardOK&&board.pins.find(q=>q.id===pin.id&&q.label===pin.label)
  const pkg=packageOK&&e.fields?.pinFunctions?.value?.[pin.id]===pin.label
  const header=pin.headerDocumentation
  const functionSource=pkg?source(e.packagePinout.source):match?source(board.source):
   header?.status==='function-matched'?source(header.source):null
  const positionSource=match?.status==='board-position-matched'&&pin.positionEvidence?.status==='board-position-matched'&&
   pin.positionEvidence.boardPad===match.boardPad?source(board.source):null
  const label=format(pin.label).text
  return {id:pin.id,label,duplicate,validPosition:Number.isFinite(pin.x)&&Number.isFinite(pin.y)&&pin.x>=0&&pin.y>=0&&pin.x<=p.w&&pin.y<=p.h,
   functionStatus:functionSource?'manufacturer-matched':header?.status==='conflict'?'conflict':'unverified',functionSource:functionSource||null,
   positionStatus:positionSource?'manufacturer-pcb-matched':pkg?'package-projection':'unverified',positionSource:positionSource||(pkg?source(e.packagePinout.source):null),
   drawingSource:drawing?.title===p.name?source(drawing.source):null}
 })
}
function run(){
 const lib=loadRegistry(),records=[],drawingRecords=require('../manufacturer-drawing-evidence.json').records
 const drawingIndex={drawingGeometry:require('../manufacturer-drawing-geometry'),manufacturerDrawings:new Map(drawingRecords.map(r=>[r.variant+'|'+r.artwork,r]))}
 const totals={components:0,terminals:0,functionMatched:0,pcbMatched:0,packageProjection:0,sourceDrawingMatched:0,unknownFunctions:0,unknownPositions:0,conflicts:0,invalid:0}
 const categories={}
 for(let offset=0;;offset+=500){
  const page=lib.page('',{offset,limit:500})
  for(const p of page.items){
   const board=boards.find(b=>b.name===p.name&&b.variant===p.variant),drawing=manufacturerDrawingMatch(drawingIndex,p,lib)
   const pins=assess(p,board,drawing),category=p.profileKind||'unclassified'
   const count={components:1,terminals:pins.length,functionMatched:0,pcbMatched:0,packageProjection:0,sourceDrawingMatched:0,unknownFunctions:0,unknownPositions:0,conflicts:0,invalid:0}
   for(const q of pins){
    if(q.functionStatus==='manufacturer-matched')count.functionMatched++;else count.unknownFunctions++
    if(q.functionStatus==='conflict')count.conflicts++
    if(q.drawingSource)count.sourceDrawingMatched++
    if(q.positionStatus==='manufacturer-pcb-matched')count.pcbMatched++
    else if(q.positionStatus==='package-projection')count.packageProjection++;else count.unknownPositions++
    if(q.duplicate||!q.validPosition)count.invalid++
   }
   const group=categories[category]||=(Object.fromEntries(Object.keys(totals).map(k=>[k,0])))
   for(const k of Object.keys(totals)){totals[k]+=count[k];group[k]+=count[k]}
   records.push({id:p.id,variant:p.variant,name:p.name,category,pins})
  }
  if(offset+500>=page.total)break
 }
 return {totals,categories,records}
}
if(require.main===module){
 const result=run(),out=process.env.CIRCUITMIND_EVIDENCE_DIR||path.resolve('.review/terminal-evidence')
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({totals:result.totals,categories:result.categories},null,2)+'\n')
 fs.writeFileSync(path.join(out,'terminals.jsonl'),result.records.map(r=>JSON.stringify(r)).join('\n')+'\n')
 console.log(JSON.stringify(result.totals))
}
module.exports={assess,run}

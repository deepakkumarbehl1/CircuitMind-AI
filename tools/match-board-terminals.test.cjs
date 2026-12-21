const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {matchBoardTerminals}=require('./match-board-terminals.cjs')
const {readBoard}=require('./eagle-board-pins.cjs')
const {loadRows}=require('./import-collections.cjs')
const dir=path.join(__dirname,'../competition/verification/visual-usability/board-sources')
test('pinned manufacturer headers match their reviewed positions using explicit net aliases',()=>{
 const rows=loadRows(path.join(__dirname,'../imported-library.js'))
 const repairs=require('../source-pin-repairs.js')
 for(const name of ['bme280','ads1115','vl53l0x']){
  const config=JSON.parse(fs.readFileSync(path.join(dir,name+'-map.json'),'utf8'))
  const board=readBoard(fs.readFileSync(path.join(dir,config.boardFile)))
  assert.equal(board.sha256,config.boardSha256)
  let row=rows.find(r=>r[0]===config.libraryRow&&r[5]===config.variant)
  const repair=repairs.find(r=>r.id===row[0]&&r.variant===row[5]&&r.previousArtwork===row[6])
  const pads=(repair?.pads||row[9]).map(([id,label,x,y])=>({id,label,x,y}))
  // Existing reviewed maps establish explicit net aliases for these fixtures.
  const aliases={}
  for(const [key,id,,net] of config.mappings){
   const pin=pads.find(p=>p.id===id)
   const [element,number]=key.split(':')
   aliases[pin.label]=net||board.elements.find(e=>e.name===element).pads.find(p=>p.id===number).net
  }
  const matches=matchBoardTerminals(board,pads,{aliases})
  assert.ok(matches.some(m=>m.pins.every(p=>config.mappings.some(([key,id])=>key===p.boardPad&&id===p.id))),name)
 }
})
test('ambiguous, mismatched and duplicate terminals never produce a single assumed mapping',()=>{
 const pads=[{id:'a',label:'GND',x:0,y:0},{id:'b',label:'VCC',x:10,y:0}]
 const element=name=>({name,pads:[{id:'1',net:'GND',x:0,y:0},{id:'2',net:'VCC',x:2.54,y:0}]})
 assert.equal(matchBoardTerminals({elements:[element('J1'),element('J2')]},pads).length,2)
 assert.equal(matchBoardTerminals({elements:[element('J1')]},[pads[0],{...pads[1],label:'OTHER'}]).length,0)
 assert.throws(()=>matchBoardTerminals({elements:[]},[pads[0],pads[0]]),/Invalid physical/)
})

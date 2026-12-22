// Suggest header mappings from a pinned PCB and the production drawing.
// Suggestions never modify the registry or certify assembled port locations.
const fs=require('node:fs'),path=require('node:path')
const {readBoard}=require('./eagle-board-pins.cjs')
const {matchBoardTerminals}=require('./match-board-terminals.cjs')
function suggestHeaders(board,pads,aliases={}){
 const groups=[]
 for(const axis of ['x','y']){
  const buckets=[]
  for(const pin of pads){
   const bucket=buckets.find(b=>Math.abs(b.coordinate-pin[axis])<=.1)
   if(bucket)bucket.pins.push(pin)
   else buckets.push({coordinate:pin[axis],pins:[pin]})
  }
  for(const b of buckets)if(b.pins.length>=3)groups.push(b.pins)
 }
 const suggestions=[]
 for(const pins of groups)for(const match of matchBoardTerminals(board,pins,{aliases})){
  const signature=match.pins.map(p=>p.id+'='+p.boardPad).sort().join('|')
  if(!suggestions.some(s=>s.signature===signature))suggestions.push({signature,...match})
 }
 return suggestions.sort((a,b)=>b.pins.length-a.pins.length||a.maximumErrorMm-b.maximumErrorMm)
  .map(({signature,...s})=>({...s,status:'review-required'}))
}
if(require.main===module){
 const file=process.argv[2]
 if(!file)throw Error('Usage: node tools/suggest-board-headers.cjs <board-map.json>')
 const config=JSON.parse(fs.readFileSync(file,'utf8'))
 const board=readBoard(fs.readFileSync(path.join(path.dirname(file),config.boardFile)))
 if(board.sha256!==config.boardSha256)throw Error('Board hash mismatch')
 const lib=require('./audit-electrical-coverage.cjs').loadRegistry()
 const profile=lib.search(config.name,{limit:100}).find(p=>p.variant===config.variant&&p.name===config.name)
 if(!profile)throw Error('Exact searchable variant missing')
 console.log(JSON.stringify({variant:config.variant,sha256:board.sha256,
  suggestions:suggestHeaders(board,profile.pads,config.netAliases||{})},null,2))
}
module.exports={suggestHeaders}

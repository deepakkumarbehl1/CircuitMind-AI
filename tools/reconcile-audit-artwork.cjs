const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const {records} = require('./registry-audit.cjs')
const rows = records.map(r=>r.row)
const context = {window:{CircuitMindCoreLibrary:rows}}
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','catalog.js'),'utf8'), context)
const lib = context.window.CircuitMindPhysicalLibrary
const names = new Map()
for(const row of rows){
  if(!names.has(row[6])) names.set(row[6],new Set())
  names.get(row[6]).add(String(row[1]||''))
}
let flagged=0, quarantined=0
const differences=[]
for(const [i,p] of lib.profiles.entries()){
  const hash=rows[i][6], raw=Boolean(hash && names.get(hash).size>1)
  const actual=p.assetStatus==='ambiguous-source-artwork'
  flagged+=Number(raw); quarantined+=Number(actual)
  if(raw!==actual)differences.push({sourceRecord:i+1,name:p.name,variant:p.variant,hash,names:[...names.get(hash)],rawFlag:raw,productionStatus:p.assetStatus})
}
assert.equal(quarantined,1129);assert.equal(flagged,1140);assert.equal(differences.length,11)
const result={checkpoint:'8bcdb497f0de3b24fdf9962213a87734a0ef5c49',rawNameComparison:flagged,productionNormalizedNameComparison:quarantined,afterVariantDeduplication:lib.stats.ambiguousArtworkDefinitions,differences}
fs.writeFileSync(path.join(process.argv[2],'Artwork_Count_Reconciliation.json'),JSON.stringify(result,null,2)+'\n')

// Report the production Studio registry, keeping source records and usable variants separate.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(context)
for(const file of ['coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js',
 'electrical-profiles.js','reference-modules.js','catalog.js'])
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})
const library=context.window.CircuitMindPhysicalLibrary,items=[]
for(let offset=0;offset<library.stats.searchIndexedDefinitions;offset+=500)
 items.push(...library.page('',{offset,limit:500}).items)
console.log(JSON.stringify({
 supplierListings:null,
 ...library.stats,
 searchableTerminalCount:items.reduce((sum,p)=>sum+p.pads.length,0),
 searchableArtworkPaths:new Set(items.map(p=>p.asset).filter(Boolean)).size,
 electricalCoverage:'Source-backed reference matches are partial; no comprehensive electrical certification is implied.'
},null,2))

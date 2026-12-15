const fs=require('node:fs'),vm=require('node:vm')
const audit=require('./registry-audit.cjs').audit()
function rows(file,name){const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(file,'utf8')+';this.rows='+name,c);return c.rows||[]}
const files=[['coreLibrary.js','coreLibrary'],['adafruitLibrary.js','adafruitLibrary'],['kicadPackageLibrary.js','kicadPackageLibrary'],['imported-library.js','importedLibrary'],['expandedLibrary.js','expandedLibrary'],['additionalLibrary.js','additionalLibrary'],['packageLibrary.js','packageLibrary']]
const sets=files.filter(([f])=>fs.existsSync(f)).map(([f,n])=>rows(f,n))
const all=sets.flat(), unique=new Set(all.map(r=>Array.isArray(r)?r[5]||r[1]:r.id||r.name)), assets=new Set(fs.existsSync('assets/parts')?fs.readdirSync('assets/parts'):[])
const valid=r=>Array.isArray(r)&&Array.isArray(r[9])&&r[9].length>0&&r[9].every(p=>Array.isArray(p)&&Number.isFinite(Number(p[2]))&&Number.isFinite(Number(p[3])))
const graphics=r=>Array.isArray(r)&&typeof r[6]==='string'&&(assets.has(r[6]+'.png')||assets.has(r[6]+'.svg'))
const terminals=all.reduce((n,r)=>n+(valid(r)?r[9].length:0),0)
console.log(JSON.stringify({supplierListings:0,sourceDefinitions:audit.sourceDefinitions,interactiveComponents:audit.uniqueComponentVariants,searchIndexedDefinitions:audit.searchIndexedDefinitions,physicalGraphics:audit.validPhysicalGraphics,documentedTerminals:terminals,placementEligible:audit.placementEligibleDefinitions,uniquePhysicalArtwork:audit.uniquePhysicalArtwork,verifiedElectricalProfiles:audit.electricallyDocumentedDefinitions,rejectedDefinitions:audit.rejectedDefinitions,sourceReport:audit.sourceReport,sourceFiles:files.filter(([f])=>fs.existsSync(f)).map(([f])=>f)},null,2))

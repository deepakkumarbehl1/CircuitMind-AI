const fs=require('node:fs'),vm=require('node:vm')
function rows(file,name){const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(file,'utf8')+';this.rows='+name,c);return c.rows||[]}
const files=[['coreLibrary.js','coreLibrary'],['adafruitLibrary.js','adafruitLibrary'],['kicadPackageLibrary.js','kicadPackageLibrary'],['expandedLibrary.js','expandedLibrary'],['additionalLibrary.js','additionalLibrary'],['packageLibrary.js','packageLibrary']]
const sets=files.filter(([f])=>fs.existsSync(f)).map(([f,n])=>rows(f,n))
const all=sets.flat(), unique=new Set(all.map(r=>Array.isArray(r)?r[5]||r[1]:r.id||r.name))
const terminals=all.reduce((n,r)=>n+(Array.isArray(r)&&Array.isArray(r[9])?r[9].length:0),0)
console.log(JSON.stringify({supplierListings:0,interactiveComponents:unique.size,physicalGraphics:all.filter(r=>Array.isArray(r)&&r[6]).length,documentedTerminals:terminals,verifiedElectricalProfiles:0,sourceFiles:files.filter(([f])=>fs.existsSync(f)).map(([f])=>f)},null,2))

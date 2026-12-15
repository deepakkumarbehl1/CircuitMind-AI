const fs=require('node:fs'),path=require('node:path'),read=require('../kicad')
const root=process.argv[2]
const files=fs.readdirSync(root).filter(f=>f.endsWith('.lib')).sort()
const records=files.flatMap(f=>read(fs.readFileSync(path.join(root,f),'utf8'),f.slice(0,-4)))
fs.copyFileSync(path.join(root,'LICENSE.md'),'KICAD-LICENSE.md')
fs.writeFileSync('symbol-data.js','// Adapted KiCad community library, CC BY-SA 4.0. See KICAD-LICENSE.md.\nconst symbolData=[\n'+records.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')
console.log(files.length,records.length,records.reduce((n,r)=>n+r[1].length,0),records.reduce((n,r)=>n+r[2].length,0))

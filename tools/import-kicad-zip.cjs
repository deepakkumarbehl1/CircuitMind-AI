// Import a user-supplied KiCad ZIP without Git/network access.
const fs=require('node:fs'),path=require('node:path'),{unzipSync,strFromU8}=require('fflate'),{parseFootprint}=require('../kicad-footprint')
const zip=process.argv[2];if(!zip||!fs.existsSync(zip))throw Error('Usage: node tools/import-kicad-zip.cjs <library.zip>')
const files=unzipSync(fs.readFileSync(zip),{filter:f=>f.originalSize<2e6}),rows=[],rejected=[]
for(const [name,bytes] of Object.entries(files)){if(!/\.kicad_mod$/i.test(name))continue;try{const p=parseFootprint(strFromU8(bytes),path.basename(name,'.kicad_mod'));rows.push({id:name,name:p.name,pads:p.pads,w:p.w,h:p.h,source:name,license:'CC BY-SA 4.0 with KiCad exception',electricalStatus:'unknown'})}catch(e){rejected.push({name,reason:e.message})}}
fs.writeFileSync('.review/physical/kicad-local-import.json',JSON.stringify({source:path.basename(zip),rows,rejected}));console.log({accepted:rows.length,rejected:rejected.length,source:zip})

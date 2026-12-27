const fs=require('node:fs'),vm=require('node:vm')
const context={window:{addEventListener(){}},document:{getElementById(){return null}}};vm.createContext(context)
for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','device-electrical-evidence.js','board-pin-evidence.js','board-power-paths.js','board-layouts.js','board-pullups.js','manufacturer-drawing-geometry.js','drawing-projection.js','source-pin-repairs.js','source-internal-buses.js','source-label-repairs.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','source-backed-profile-fallback.js','reference-modules.js','catalog.js'])
 vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f})
const lib=context.window.CircuitMindPhysicalLibrary,byVariant=new Map()
for(let offset=0;;offset+=500){const page=lib.page('',{offset,limit:500});for(const p of page.items)byVariant.set(p.variant,p);if(offset+500>=page.total)break}
module.exports={byVariant}

const test=require('node:test'),assert=require('node:assert/strict')
const {sexpr,symbols,footprint,mapIdentity}=require('./kicad-symbol-footprint.cjs')
test('KiCad symbols retain inherited pin functions and physical duplicate pads',()=>{
 const s=symbols('(kicad_symbol_lib (symbol "Base" (property "Footprint" "Pkg:Chip") (symbol "Base_1_1" (pin input line (name "IN") (number "1")) (pin power_in line (name "GND") (number "2")))) (symbol "Variant" (extends "Base") (property "Datasheet" "https://example.com/spec")))').symbols
 assert.equal(s[1].properties.Footprint,'Pkg:Chip')
 assert.equal(s[1].properties.Datasheet,'https://example.com/spec')
 const f=footprint('(footprint "Chip" (pad "1" smd rect (at 0 0) (size 1 1)) (pad "2" thru_hole circle (at 3 0) (size 1 1) (drill .5)) (pad "2" smd rect (at 3 2 90) (size 1 2)))')
 const pins=mapIdentity(s[1],f)
 assert.deepEqual(pins.map(p=>[p.id,p.number,p.label,p.electrical]),[['1','1','IN','input'],['2','2','GND','power_in'],['2#2','2','GND','power_in']])
 assert.ok(f.svg.includes('<rect')&&pins.every(p=>p.x>=0&&p.y>=0&&p.x<=f.w&&p.y<=f.h))
})
test('rejects incomplete mappings and malformed or excessive KiCad input',()=>{
 assert.throws(()=>sexpr('(a (b)'),/Unbalanced/)
 assert.throws(()=>sexpr('('.repeat(130)),/nesting/)
 assert.throws(()=>mapIdentity({pins:[{number:'1',name:'A'}]},{pads:[{id:'2',number:'2'}]}),/differ/)
 assert.throws(()=>mapIdentity({pins:[{number:'1',name:'A'},{number:'1',name:'B'}]},{pads:[]}),/Conflicting/)
})

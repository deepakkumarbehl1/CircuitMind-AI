const test=require('node:test'),assert=require('node:assert/strict')
const pulse=require('./pulse-echo'),Parts=require('./components')
function fixture(){
 const sensor={id:'physical:d8f1f3a1ef3d990af2c8',variant:'hc-sr0489a24442a28f4051a3a8757dd4825d87',
  asset:'/assets/parts/8ee8c20122c9008fc6a54f4d1d5e2a9c993347f6cb7b0c9cf8519e772a5ce719.svg',
  pads:['VCC','TRIG','ECHO','GND'].map((label,i)=>({id:'connector'+i,label,x:i,y:0}))}
 const board={asset:'/fixture.svg',pads:['5V','D2','D3','GND'].map((label,i)=>({id:'p'+i,label,x:i,y:0,kind:label==='GND'?'ground':'signal'}))}
 return {loads:[{definition:sensor},{definition:board}],wires:sensor.pads.map((p,i)=>[{i:0,pad:p.id},{i:1,pad:'p'+i}])}
}
const options={index:0,distanceCm:100,triggerUs:10,assumePowered:true}
test('dangling or reserved endpoints cannot satisfy pulse wiring',()=>{
 const dangling=fixture();dangling.wires[0][1].pad='missing'
 assert.match(pulse.evaluate(dangling,Parts,options).error,/invalid or reserved/)
 const reserved=fixture();reserved.loads[1].definition.pads[0].locked=true
 assert.match(pulse.evaluate(reserved,Parts,options).error,/invalid or reserved/)
 assert.match(pulse.evaluate(fixture(),Parts,{...options,index:'0'}).error,/valid sensor/)
})
test('ideal pulse timing uses documented width on exact wired variant',()=>{
 const r=pulse.evaluate(fixture(),Parts,options)
 assert.equal(r.ok,true);assert.equal(r.echoUs,5800);assert.equal(r.pins.ECHO,'connector2')
 assert.match(r.limitations,/unverified/);assert.match(r.source,/\.pdf/)
})
test('rejects unrecognized variants, invalid stimulus, missing power assumption and wiring',()=>{
 const c=fixture();c.loads[0].definition.variant='other'
 assert.equal(pulse.evaluate(c,Parts,options).ok,false)
 assert.equal(pulse.evaluate(fixture(),Parts,{...options,distanceCm:401}).ok,false)
 assert.equal(pulse.evaluate(fixture(),Parts,{...options,triggerUs:9}).ok,false)
 assert.equal(pulse.evaluate(fixture(),Parts,{...options,assumePowered:false}).ok,false)
 const open=fixture();open.wires.pop()
 assert.match(pulse.evaluate(open,Parts,options).error,/Connect/)
 const short=fixture();short.wires.push([{i:1,pad:'p1'},{i:1,pad:'p2'}])
 assert.match(pulse.evaluate(short,Parts,options).error,/distinct/)
})
test('boundary distances and trigger widths are accepted without inventing latency',()=>{
 for(const distanceCm of [2,400]){
  const r=pulse.evaluate(fixture(),Parts,{...options,distanceCm,triggerUs:60000})
  assert.equal(r.echoUs,distanceCm*58);assert.equal(r.latencyUs,undefined)
 }
})
test('every offered pulse profile binds a real source-matched registry variant',()=>{
 const fs=require('node:fs'),vm=require('node:vm')
 const context={window:{addEventListener(){}},document:{getElementById(){return null}}}
 vm.createContext(context)
 for(const f of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js',
  'imported-library.js','reference-modules.js','catalog.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f})
 const lib=context.window.CircuitMindPhysicalLibrary,index=require('./source-pin-agreement.json')
 const evidence={sources:new Map(index.sources.map(s=>[s.file,s.sha256])),
  records:new Map(index.records.map(r=>[r.id+'|'+r.variant+'|'+r.artwork,r]))}
 const agreement=require('./pin-agreement')
 const matches=lib.search('HC-SR04',{limit:50}).filter(p=>pulse.profile(p))
 assert.equal(matches.length,3)
 for(const part of matches)assert.ok(agreement.match(evidence,part,lib),part.variant+' must match its source drawing')
})

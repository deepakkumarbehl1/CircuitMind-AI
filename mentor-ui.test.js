const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
test('Mentor UI exposes a modular adapter contract without owning intelligence',()=>{const host={replaceChildren(){},textContent:'',append(){}};const context={window:{addEventListener(){}},document:{getElementById:id=>id==='mentorContent'?host:id==='mentorState'?{textContent:''}:null,querySelectorAll:()=>[],createElement:()=>({className:'',textContent:'',append(){}})},structuredClone:value=>JSON.parse(JSON.stringify(value))};vm.createContext(context);vm.runInContext(fs.readFileSync('mentor-ui.js','utf8'),context);const api=context.window.CircuitMindMentorUI;assert.deepEqual(Array.from(api.tabs),['recommendations','architecture','compatibility','bom','troubleshooting','corrections']);const registration=api.registerMentorAdapter({get:(tab,ctx)=>[{title:tab,message:ctx.project.name}]});assert.equal(registration.registered,true);assert.deepEqual(Array.from(registration.tabs),Array.from(api.tabs));api.updateMentorContext({project:{name:'fixture'}})})
test('Mentor UI adapter consumes the engine for every contextual tab',()=>{
 const engine={buildMentorResponse:()=>({beginner:'guided',actions:['review'],advanced:{
  recommendations:[{status:'available'}],architecture:{controller:'ESP32-S3'},findings:[{severity:'Critical'}],
  pinPlan:{recommendations:[{pin:4}],conflicts:[{pin:4}]},artifacts:{bom:[{kind:'resistor'}],assembly:['place it']},
  simulation:{message:'not run'},proposals:[{requiresApproval:true}]}})}
 const context={window:{CircuitMindMentor:engine,addEventListener(){}},document:{getElementById:()=>null,querySelectorAll:()=>[]}}
 vm.createContext(context);vm.runInContext(fs.readFileSync('mentor-ui.js','utf8'),context)
 const adapter=vm.runInContext('localMentorAdapter()',context)
 for(const tab of context.window.CircuitMindMentorUI.tabs){const output=adapter.get(tab,{project:{name:'demo'},circuit:{board:'ESP32-S3'}});assert.ok(Array.isArray(output));assert.ok(output.length>0,tab)}
})
test('Mentor purchasing rows expose only safe verified HTTPS sources and explain offline gaps',()=>{
 const host={children:[],replaceChildren(...children){this.children=children},textContent:'',append(...children){this.children.push(...children)}}
 const context={URL,window:{addEventListener(){}},document:{getElementById:id=>id==='mentorContent'?host:id==='mentorState'?{textContent:''}:null,querySelectorAll:()=>[],createElement:tag=>({tagName:tag,className:'',textContent:'',children:[],append(...children){this.children.push(...children)},set href(value){this._href=value},get href(){return this._href}})},structuredClone:value=>JSON.parse(JSON.stringify(value))}
 vm.createContext(context);vm.runInContext(fs.readFileSync('mentor-ui.js','utf8'),context)
 context.window.CircuitMindMentorUI.registerMentorAdapter({get:tab=>tab==='bom'?[{kind:'resistor',missing:true,source:{url:'https://example.com/resistor'}}]:[]})
 vm.runInContext("mentorActive='bom';renderMentor()",context)
 assert.equal(host.children.length,1)
 const row=host.children[0];assert.ok(row.children?.some?.(child=>child.textContent==='Open verified source'))
 context.window.CircuitMindMentorUI.registerMentorAdapter({get:tab=>tab==='bom'?[{kind:'capacitor',missing:true,source:{url:'javascript:alert(1)'}}]:[]})
 vm.runInContext("mentorActive='bom';renderMentor()",context)
 assert.ok(host.children[0].children?.some?.(child=>child.textContent==='No verified supplier link is available offline.'))
})

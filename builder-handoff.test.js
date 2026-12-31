const test = require('node:test');
const assert = require('node:assert/strict');
const handoff = require('./builder-handoff');

const profile = (id, variant, name, kind='complete-module') => ({
  id, variant, name, profileKind: kind, type:'module', asset:'/assets/parts/'+id+'.svg',
  pads:[{id:'1',label:'VCC',x:0,y:0},{id:'2',label:'GND',x:20,y:0}],
  manufacturer:'Example maker'
});

function fakeLibrary(items) {
  return {
    get:(id,variant)=>items.find(item=>item.id===id&&item.variant===variant)||null,
    search:query=>items.filter(item=>(item.name+' '+item.variant).toLowerCase().includes(String(query).toLowerCase())),
    validate:{terminals:item=>Array.isArray(item.pads)&&item.pads.length>0,graphics:item=>Boolean(item.asset)}
  };
}

test('Builder payload validation bounds fields, groups and quantities',()=>{
  const plan=handoff.validatePayload({format:'circuitmind-builder-handoff',version:1,project:{title:'sensor node',components:[{name:'BME280',quantity:2}]}});
  assert.equal(plan.components[0].quantity,2);
  assert.throws(()=>handoff.validatePayload({format:'other',version:1,project:{components:[]}}),/supported/);
  assert.throws(()=>handoff.validatePayload({format:'circuitmind-builder-handoff',version:1,project:{components:[{name:'motor',quantity:1.5}]}}),/whole number/);
  assert.throws(()=>handoff.validatePayload({format:'circuitmind-builder-handoff',version:1,project:{components:Array(101).fill({name:'part'})}}),/up to 100/);
});

test('candidate resolution preserves exact profile id and variant and excludes footprint templates',()=>{
  const exact=profile('physical:bme','Adafruit BME280 v1','Adafruit BME280');
  const template=profile('physical:bme-template','BME280 footprint','BME280 footprint','footprint-template');
  const library=fakeLibrary([exact,template]);
  assert.deepEqual(handoff.findCandidates({name:'BME280',profileId:exact.id,variant:exact.variant},library).map(item=>item.id),[exact.id]);
  assert.deepEqual(handoff.findCandidates({name:'BME280 footprint'},library).map(item=>item.id),[]);
});

test('placement builds a new exact-profile project with requested quantity and no unverified wires',()=>{
  const board=profile('physical:board','Board v1','Controller Board','controller');
  const sensor=profile('physical:sensor','Sensor breakout v1','Temperature Sensor');
  const profiles=[board,sensor];
  const library=fakeLibrary(profiles);
  const parts={peripheral:item=>({name:item.name,profile:item.id,variant:item.variant,definition:item}),ports:item=>item.pads.map((pad,index)=>index)};
  const plan={title:'Sensor logger',originalRequest:'board and two sensors',architecture:'Read temperature',assumptions:[],risks:[],unresolved:[],components:[
    {name:'Controller Board',category:'controller',quantity:1},
    {name:'Temperature Sensor',category:'sensor',quantity:2}
  ]};
  const project=handoff.buildProject(plan,{0:{id:board.id,variant:board.variant},1:{id:sensor.id,variant:sensor.variant}},library,parts);
  assert.equal(project.circuits[0].loads.length,3);
  assert.equal(project.circuits[0].loads.filter(item=>item.profile===sensor.id).length,2);
  assert.equal(project.circuits[0].loads[0].controller,true);
  assert.deepEqual(project.circuits[0].wires,[]);
  assert.equal(project.builderPlan.wiringStatus,'unwired · Builder preview was conceptual');
  assert.equal(project.builderPlan.componentGroups.length,2);
  assert.equal(project.builderPlan.unplacedComponents.length,0);
});

test('explicitly excluded hardware survives handoff validation and imported project metadata',()=>{
  const board=profile('physical:p4','P4 board v1','ESP32-P4 Board','controller');
  const library=fakeLibrary([board]);
  const parts={peripheral:item=>({name:item.name,profile:item.id,variant:item.variant,definition:item}),ports:item=>item.pads.map((pad,index)=>index)};
  const plan=handoff.validatePayload({format:'circuitmind-builder-handoff',version:1,project:{title:'P4 prototype',originalRequest:'ESP32-P4 not ESP32-S3 with one sensor',components:[{name:'ESP32-P4 Board',model:'ESP32-P4',category:'controller',quantity:1}],excludedRequests:[{name:'ESP32-S3 controller board',model:'ESP32-S3',requestedText:'ESP32-S3',reason:'Explicitly excluded by the user request.'}]}});
  assert.deepEqual(plan.excludedRequests,[{name:'ESP32-S3 controller board',model:'ESP32-S3',requestedText:'ESP32-S3',reason:'Explicitly excluded by the user request.'}]);
  const project=handoff.buildProject(plan,{0:{id:board.id,variant:board.variant}},library,parts);
  assert.deepEqual(project.builderPlan.excludedRequests,plan.excludedRequests);
  assert.equal(project.circuits[0].loads.some(item=>item.definition.name.includes('ESP32-S3')),false);
});

test('unselected and unavailable Builder groups remain in the imported project metadata',()=>{
  const sensor=profile('physical:sensor','Sensor v1','Temperature Sensor');
  const library=fakeLibrary([sensor]);
  const parts={peripheral:item=>({name:item.name,profile:item.id,variant:item.variant,definition:item})};
  const plan={title:'Mixed sensor plan',components:[
    {name:'Temperature Sensor',quantity:1,requested:true,status:'requested'},
    {name:'Unidentified camera module',quantity:2,requested:true,status:'needs-selection'}
  ]};
  const project=handoff.buildProject(plan,{0:{id:sensor.id,variant:sensor.variant}},library,parts);
  assert.equal(project.circuits[0].loads.length,1);
  assert.equal(project.builderPlan.componentGroups.length,2);
  assert.deepEqual(project.builderPlan.unplacedComponents.map(item=>({name:item.name,quantity:item.quantity,requested:item.requested})),[
    {name:'Unidentified camera module',quantity:2,requested:true}
  ]);
});

test('stale exact variant fails before import and unknown groups are not fabricated',()=>{
  const actual=profile('physical:part','Variant 2','Known module');
  const library=fakeLibrary([actual]);
  const parts={peripheral:item=>({definition:item})};
  const plan={title:'Test',components:[{name:'Known module',quantity:1}]};
  assert.throws(()=>handoff.buildProject(plan,{0:{id:actual.id,variant:'Variant 1'}},library,parts),/no longer available/);
  assert.throws(()=>handoff.buildProject(plan,{},library,parts),/at least one component/);
});

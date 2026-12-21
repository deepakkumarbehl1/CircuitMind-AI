const test=require('node:test'),assert=require('node:assert/strict')
const {route,clear}=require('./wire-router')
test('routes around intervening bodies and exits each endpoint at its physical edge',()=>{
 const boxes=[{id:0,left:0,top:0,right:10,bottom:40},{id:1,left:200,top:0,right:220,bottom:40},{id:2,left:80,top:-10,right:130,bottom:50}]
 const path=route({x:10,y:20},{x:200,y:20},boxes,0,1)
 assert.ok(path&&path.length>=4)
 assert.deepEqual(path[0],{x:10,y:20});assert.deepEqual(path.at(-1),{x:200,y:20})
 const obstacle={left:70,top:-20,right:140,bottom:60}
 for(let i=1;i<path.length;i++)assert.equal(clear(path[i-1],path[i],[obstacle]),true)
})
test('same-component terminals route around the body instead of through it',()=>{
 const box={id:0,left:0,top:0,right:100,bottom:30}
 const path=route({x:0,y:15},{x:100,y:15},[box],0,0)
 assert.ok(path)
 for(let i=1;i<path.length;i++)assert.equal(clear(path[i-1],path[i],[box]),true)
})
test('crowded escape paths are explicitly unresolved',()=>{
 const boxes=[{id:0,left:0,top:0,right:10,bottom:10},{id:1,left:12,top:0,right:22,bottom:10}]
 assert.equal(route({x:10,y:5},{x:22,y:5},boxes,0,1),null)
})
test('parallel connections prefer separate tracks',()=>{
 const boxes=[{id:0,left:0,top:0,right:40,bottom:100},{id:1,left:200,top:0,right:240,bottom:100}]
 const first=route({x:0,y:20},{x:200,y:20},boxes,0,1)
 const second=route({x:0,y:30},{x:200,y:30},boxes,0,1,10,[first])
 assert.ok(second)
 assert.ok(second.some(p=>p.y===-18),'second connection should use the adjacent track')
})

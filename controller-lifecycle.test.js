const test=require('node:test')
const assert=require('node:assert/strict')
const Parts=require('./components')

test('controllers use the same physical lifecycle as ordinary components',()=>{
 const profile=Parts.get('s3-N8@1')
 const controller=Parts.peripheral(profile)
 const passive=Parts.peripheral(Parts.get('rtc@1'))
 const circuit={name:'Main',loads:[controller,passive],wires:[]}
 Parts.syncControllerMetadata(circuit)
 assert.equal(Parts.isController(controller),true)
 assert.equal(circuit.board,profile.name)
 assert.deepEqual(circuit.ports,Parts.ports(profile))
 Parts.connect(circuit,{i:0,pad:'J1.4'},{i:1,pad:'JP1.3'})
 assert.equal(circuit.wires.length,1)
 assert.equal(Parts.edges(circuit).length,1)
 assert.equal(Parts.ref(circuit,{i:0,pad:'J1.4'}).pad.label,'4')
 assert.ok(Parts.inspect(circuit).some(([kind])=>kind==='Missing ground'||kind==='Unknown'))
})

test('legacy circuit migration materializes a controller without corrupting wires',()=>{
 const profile=Parts.get('s3-N8@1')
 const circuit=Parts.board(profile)
 circuit.loads.push(Parts.peripheral(Parts.get('rtc@1')))
 circuit.wires=[[{i:-1,pad:'J1.4'},{i:0,pad:'JP1.3'}]]
 Parts.migrateCircuit(circuit)
 assert.equal(circuit.loads.length,2)
 assert.equal(Parts.isController(circuit.loads[1]),true)
 assert.equal(circuit.wires[0][0].i,1)
 assert.equal(circuit.wires[0][1].i,0)
 assert.equal(circuit.board,profile.name)
})

test('deleting a controller removes only its connections and leaves ordinary parts intact',()=>{
 const controller=Parts.peripheral(Parts.get('s3-N8@1'))
 const first=Parts.peripheral(Parts.get('rtc@1'))
 const second=Parts.peripheral(Parts.get('drv@1'))
 const circuit={name:'Main',loads:[controller,first,second],wires:[
  [{i:0,pad:'J1.4'},{i:1,pad:'JP1.3'}],
  [{i:1,pad:'JP1.2'},{i:2,pad:'JP5.2'}]
 ]}
 Parts.syncControllerMetadata(circuit)
 Parts.detach(circuit,0,true)
 assert.equal(circuit.loads.length,2)
 assert.equal(circuit.loads[0].name,first.name)
 assert.equal(circuit.wires.length,1)
 assert.deepEqual(circuit.wires[0],[{i:0,pad:'JP1.2'},{i:1,pad:'JP5.2'}])
 Parts.syncControllerMetadata(circuit)
 assert.equal(circuit.board,undefined)
})

test('blank circuits remain valid with zero controllers',()=>{
 const circuit={name:'Blank',loads:[],wires:[]}
 Parts.migrateCircuit(circuit)
 assert.equal(Parts.isController(undefined),false)
 assert.deepEqual(Parts.edges(circuit),[])
 assert.equal(Parts.inspect(circuit).length,0)
})

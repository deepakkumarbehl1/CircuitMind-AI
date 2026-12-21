const test=require('node:test'),assert=require('node:assert/strict'),Parts=require('./components')
test('P4 Function EV v1.5.2 J1 labels follow the manufacturer table, with optional signals locked',()=>{
 const board=Parts.get('p4@1')
 const names=['3V3','5V','7','5V','8','GND','23','37','GND','38','21','22','20','GND','6','5','3V3','4','3','GND','2','NC(1)','NC(0)','36','GND','32','NC','NC','33','GND','26','54','48','GND','53','46','47','27','GND','NC(45)']
 assert.equal(board.geometryStatus,'illustrative-unverified')
 for(let n=1;n<=40;n++){
  const pin=board.pads.find(p=>p.id==='J1.'+n);assert.equal(pin.label,names[n-1])
  if(names[n-1].startsWith('NC'))assert.equal(pin.locked,true)
 }
 assert.match(board.source,/docs\.espressif\.com/)
})

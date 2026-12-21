const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),crypto=require('node:crypto'),Parts=require('./components')
const {layouts}=require('./board-art-layouts')
test('all sourced board layouts retain pinned artwork and map every header position',()=>{
 for(const [key,l] of Object.entries(layouts)){
  const source=fs.readFileSync('third_party/espressif-board-layouts/'+l.file)
  assert.equal(crypto.createHash('sha256').update(source).digest('hex'),l.sha256)
  for(const id of l.ids){
   const p=Parts.get(id)
   assert.equal(p.pads.length,l.rows.length*2)
   assert.equal(p.asset,'/assets/components/espressif-'+key+'-layout.png')
   assert.ok(fs.existsSync(p.asset.slice(1)))
   assert.equal(p.pads.find(a=>a.id==='J3.2').label,'TX')
   assert.equal(p.pads.find(a=>a.id==='J3.3').label,'RX')
   for(const a of p.pads){
    const [,header,number]=a.id.match(/^J([13])\.(\d+)$/)
    const x=l.columns[header==='1'?0:1],y=l.rows[Number(number)-1]
    const project=(v,axis)=>(v*l.size[axis]/l.preview[axis]-l.crop[axis])/l.crop[axis+2]*(axis?l.height:l.width)
    assert.ok(Math.abs(a.x-project(x,0))<.001&&Math.abs(a.y-project(y,1))<.001)
   }
  }
 }
})
test('Espressif v1.1 layout uses the pinned board drawing and distinct documented header positions',()=>{
 const source=fs.readFileSync('third_party/espressif-board-layouts/ESP32-S3-DevKitC-1-v1.1-pinlayout.jpg')
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'3237fd9183a10d686a5bdd2268e40fb6f5624526a85132e717b8ada8b5cbdf7b')
 for(const sku of ['N8','N8R2','N16R8']){
  const p=Parts.get('s3-'+sku+'@1')
  assert.equal(p.assetStatus,'manufacturer-layout-illustration')
  assert.ok(fs.existsSync(p.asset.slice(1)))
  assert.equal(p.pads.length,44)
  const pin=id=>p.pads.find(a=>a.id===id)
  assert.equal(pin('J1.1').label,'3V3');assert.equal(pin('J1.2').label,'3V3')
  assert.equal(pin('J1.22').label,'GND');assert.equal(pin('J3.1').label,'GND')
  assert.equal(pin('J3.21').label,'GND');assert.equal(pin('J3.22').label,'GND')
  assert.equal(pin('J1.4').gpio,4);assert.equal(pin('J3.10').gpio,38)
  assert.ok(pin('J1.1').x<p.w/2&&pin('J3.1').x>p.w/2)
  for(const header of ['J1.','J3.'])for(let n=2;n<=22;n++)assert.ok(pin(header+n).y>pin(header+(n-1)).y)
 }
 assert.equal(Parts.get('s3-N16R8@1').pads.find(p=>p.id==='J3.11').locked,true)
 assert.equal(Parts.get('s3-N8R8@1').asset,undefined,'Unverified SKU keeps its existing illustration')
})

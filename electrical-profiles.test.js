const test=require('node:test'),assert=require('node:assert/strict')
const profiles=require('./electrical-profiles')
const {loadRows}=require('./tools/import-collections.cjs')
test('source-backed profiles attach only to exact commercial module variants',()=>{
 const drv=profiles['adafruit_b1b54e5f6895d87deb7c46483fddee77_7']
 const tbKey='14451_14450_sfe_motor_driver-dual_TB6612FNG_v11_a9fe8c0da826b571b6170fd748e9b43b_1'
 const tb=profiles[tbKey]
 const charger=profiles['adafruit_54b7c7a1cacd597f30ab648b8b355876_1']
 assert.match(drv.variant,/DRV8833/);assert.match(tb.variant,/TB6612FNG/);assert.match(charger.variant,/BQ24074/)
 assert.match(drv.source,/adafruit\.com/);assert.match(tb.source,/sparkfun\.com/);assert.match(charger.source,/adafruit\.com/)
 assert.match(charger.operatingVoltage.value,/5–10V/)
 assert.ok(loadRows('imported-library.js').some(row=>String(row[5])===tbKey),'TB6612 profile must match an imported exact variant')
 assert.equal(profiles['MP1584EN'],undefined)
})

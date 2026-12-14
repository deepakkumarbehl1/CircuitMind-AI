const test=require('node:test'),assert=require('node:assert/strict'),{resolveDependencies}=require('./dependency-rules')
test('rules detect missing 5V-to-3V3 level conversion',()=>{const r=resolveDependencies({profile:'hc-sr04@1'},[],require('./electrical-profiles'));assert.equal(r[0].kind,'voltage-divider');assert.equal(r[0].severity,'Critical')})
test('rules do not duplicate existing support',()=>{const r=resolveDependencies({profile:'rtc@1'},[{kind:'pull-up'}],require('./electrical-profiles'));assert.equal(r.some(x=>x.kind==='pull-up'),false)})

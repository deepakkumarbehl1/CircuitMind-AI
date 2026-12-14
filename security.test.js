const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs')
test('application source contains no recognized private key or provider token',()=>{
 for(const f of fs.readdirSync('.').filter(name=>/\.(js|mjs|html|ps1|json)$/i.test(name))){
  if(/-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|\bsk-(?:or-v1-|proj-)?[A-Za-z0-9_-]{32,}|gh[pousr]_[a-zA-Z0-9]{36,}|AKIA[A-Z0-9]{16}/.test(fs.readFileSync(f,'utf8')))assert.fail('Review possible secret in '+f)
 }
})
test('private state is ignored by Git',()=>{
 const rules=fs.readFileSync('.gitignore','utf8').split(/\r?\n/)
 for(const dir of ['.private/','.review/','.build/','.env*'])assert.ok(rules.includes(dir))
})

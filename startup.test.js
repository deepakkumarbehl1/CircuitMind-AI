const test=require('node:test')
const assert=require('node:assert/strict')
const createServer=require('./server')

test('the localhost server serves every startup script and keeps the static allowlist closed',async()=>{
 const handle=createServer('').listeners('request')[0]
 const request=url=>new Promise(resolve=>{
  const response={headers:{}}
  response.setHeader=(key,value)=>{response.headers[key]=value}
  response.writeHead=(status,headers)=>{response.status=status;Object.assign(response.headers,headers)}
  response.end=body=>resolve({...response,body:String(body)})
  handle({url,method:'GET',headers:{host:process.env.CIRCUITMIND_HOST||'127.0.0.1:4178'}},response)
 })
 const page=await request('/')
 assert.equal(page.status,200)
 const scripts=[...page.body.matchAll(/<script[^>]*\ssrc=["']?([^ "'>]+)["']?/g)].map(match=>match[1])
 assert.ok(scripts.includes('startup.js'))
 assert.ok(scripts.includes('runtime-origin.js'))
 assert.ok(scripts.includes('prebuilt-studio.js'))
 assert.ok(scripts.includes('prebuilt-studio-ui.js'))
 assert.ok(scripts.includes('mentor-ui.js'))
 assert.ok(scripts.includes('warning-coordinator.js'))
 assert.ok(scripts.indexOf('mentor.js')<scripts.indexOf('mentor-ui.js'))
 assert.ok(scripts.indexOf('hardware-advisor.js')<scripts.indexOf('warning-coordinator.js'))
 assert.ok(scripts.indexOf('warning-coordinator.js')<scripts.indexOf('studio.js'))
 assert.ok(scripts.indexOf('mentor-ui.js')<scripts.indexOf('studio.js'))
 assert.ok(scripts.indexOf('component-stress.js')<scripts.indexOf('electrical-safety.js'))
 assert.ok(scripts.indexOf('power-tree.js')<scripts.indexOf('electrical-safety.js'))
 assert.ok(scripts.indexOf('electrical-safety.js')<scripts.indexOf('studio.js'))
 assert.equal(scripts.includes('symbol-data.js'),false)
 assert.equal([...page.body.matchAll(/<script[^>]*\ssrc=/g)].every(match=>/\sdefer(?:\s|>)/.test(match[0])),true)
 for(const name of [...scripts,'component-intelligence.js','enrichment.js','electrical-validation-ui.js','supporting-requirements-ui.js','enrichment-dashboard.js']){
  const resource=await request('/'+name)
  assert.equal(resource.status,200,name)
  assert.match(resource.headers['Content-Type'],/javascript/,name)
 }
 const pdfModule=await request('/pdf.min.mjs')
 assert.equal(pdfModule.status,200)
 assert.match(pdfModule.headers['Content-Type'],/javascript/)
 assert.equal((await request('/server.js')).status,404)
 assert.match(page.headers['Content-Security-Policy'],/default-src 'self'/)
})

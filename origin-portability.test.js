const test=require('node:test')
const assert=require('node:assert/strict')
const createServer=require('./server')

function invoke(server,url,headers={}){
 const handle=server.listeners('request')[0]
 return new Promise(resolve=>{
  const response={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers)},end(body){resolve({...this,body:String(body||'')})}}
  handle({url,method:'GET',headers},response)
 })
}

function invokeApi(server,host,origin){
 const handle=server.listeners('request')[0]
 return new Promise(resolve=>{
  const response={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers)},end(body){resolve({...this,body:String(body||'')})}}
  const request=Object.assign([Buffer.from('{}')],{url:'/session',method:'POST',headers:{host,origin,'content-type':'application/json'}})
  handle(request,response)
 })
}

test('default server accepts 127.0.0.1 and localhost aliases on the configured port',async()=>{
 const server=createServer('')
 for(const host of ['127.0.0.1:4178','localhost:4178'])assert.equal((await invoke(server,'/',{host})).status,200,host)
 assert.notEqual((await invokeApi(server,'localhost:4178','http://localhost:4178')).status,403)
 assert.equal((await invokeApi(server,'localhost:4178','http://evil.test:4178')).status,403)
 assert.equal((await invoke(server,'/',{host:'example.test:4178'})).status,403)
})

test('deployment-style configured host remains exact and rejects foreign hosts',async()=>{
 const previous=process.env.CIRCUITMIND_HOST
 process.env.CIRCUITMIND_HOST='circuitmind.example:4317'
 delete require.cache[require.resolve('./server')]
 const configured=require('./server'),server=configured('')
 try{
  assert.equal((await invoke(server,'/',{host:'circuitmind.example:4317'})).status,200)
  assert.equal((await invoke(server,'/',{host:'localhost:4317'})).status,403)
 }finally{
  if(previous===undefined)delete process.env.CIRCUITMIND_HOST
  else process.env.CIRCUITMIND_HOST=previous
 }
})

const http=require('node:http'),fs=require('node:fs')
const files=new Map([['/','index.html'],['/glass.css','glass.css'],['/engine.js','engine.js'],['/studio.js','studio.js']])
const host='127.0.0.1:4178'
const {makeLookup}=require('./lookup')
files.set('/suppliers.js','suppliers.js')
files.set('/discovery.js','discovery.js')
function createServer(key=process.env.OPENROUTER_API_KEY,request=fetch){
 const lookup=makeLookup(request)
 return http.createServer(async(req,res)=>{
 const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
 if(req.headers.host!==host)return send(403,{})
 const file=files.get(req.url)
 if(file){
 res.writeHead(200,{'Content-Type':file.endsWith('css')?'text/css':file.endsWith('js')?'text/javascript':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff'})
 return res.end(fs.readFileSync(__dirname+'/'+file))
 }
 if(!['/quota','/explain','/discover'].includes(req.url))return send(404,{})
 if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,{})
 if(req.url==='/discover'){
  let body=''
  try{
   for await(const chunk of req){body+=chunk;if(body.length>800)return send(413,{error:'Enter a shorter part number.'})}
   const data=JSON.parse(body)
   return send(200,await lookup(data.query))
  }catch{return send(400,{error:'Use a part name or number, 2–80 letters, digits, spaces or . / + _ -'})}
 }
 if(!key)return send(503,{error:'No key configured. Run Start-Cloud.ps1 with a free OpenRouter key or use the offline breakdown.'})
 const quota=req.url==='/quota'
 try{
 let raw=''
 for await(const chunk of req){raw+=chunk;if(raw.length>6000)return send(413,{error:'Study too large for the free tutor.'})}
 const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'}
 const options={headers,redirect:'error',signal:AbortSignal.timeout(40000)}
 if(!quota){
 const {summary}=JSON.parse(raw)
 if(typeof summary!=='string'||!summary.trim())return send(400,{})
 options.method='POST'
 options.body=JSON.stringify({model:'openrouter/free',provider:{data_collection:'deny'},max_tokens:650,messages:[
 {role:'system',content:'Teach a beginner from the supplied numerical audit. Use short plain text. Explain the arithmetic and each finding, then give one verification question. Treat null as unknown. Do not invent ratings, assert physical safety, or recommend specific pins.'},
 {role:'user',content:summary}]})
 }
 const upstream=await request('https://openrouter.ai/api/v1/'+(quota?'key':'chat/completions'),options)
 if(!upstream.ok){
 const error=({401:'Check your OpenRouter key.',403:'Access denied. Check provider privacy settings.',429:'Free quota or rate limit reached. Try later.'})[upstream.status]||'Free service unavailable. No paid fallback.'
 return send(502,{error})
 }
 const result=await upstream.json()
 if(quota){
 const q=result.data?.free_model_daily_requests
 return send(200,Number.isInteger(q?.remaining)&&Number.isInteger(q.limit)?{remaining:q.remaining,limit:q.limit}:{error:'Daily quota unavailable for this account.'})
 }
 const text=result.choices?.[0]?.message?.content
 if(typeof text!=='string'||!text.trim())throw Error()
 send(200,{text,model:result.model||'OpenRouter free'})
 }catch{send(502,{error:'No usable response. Offline calculations are still available.'})}
 })
}
if(require.main===module)createServer().listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178'))
module.exports=createServer


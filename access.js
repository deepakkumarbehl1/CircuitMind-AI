const fs=require('node:fs/promises'),path=require('node:path')
const {scrypt,randomBytes,createHash,timingSafeEqual}=require('node:crypto')
const derive=require('node:util').promisify(scrypt)
const digest=s=>createHash('sha256').update(s).digest('hex')
const limits={'/login':5,'/register':3,'/compile':3,'/explain':6,'/quota':10,'/discover':20,'/datasheet':6}
function access(dir=path.join(__dirname,'.private')){
 const file=path.join(dir,'owner.json'),windows=new Map(),sessions=new Map()
 let pending=false
 return async function guard(req,res,send){
  const route=req.url,now=Date.now()
  const counter=windows.get(route)
  if(!counter||now>=counter.end)windows.set(route,{n:1,end:now+60000})
  else if(++counter.n>(limits[route]||30)){
   res.setHeader('Retry-After',Math.ceil((counter.end-now)/1000))
   return send(429,{error:'Request limit reached. Retry in one minute.'})
  }
  if(['/discover','/datasheet'].includes(route))return true
  const token=digest(req.headers.cookie?.match(/(?:^|; *)cm=([a-f0-9]{64})(?:;|$)/)?.[1]||'')
  for(const [id,end] of sessions)if(end<=now)sessions.delete(id)
  const active=sessions.has(token)
  const cookie=(value,seconds)=>res.setHeader('Set-Cookie','cm='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds)
  if(route==='/logout'){sessions.delete(token);cookie('',0);return send(200,{active:false})}
  if(!['/session','/register','/login'].includes(route))return active||send(401,{error:'Sign in for cloud AI and local builds.'})
  const readOwner=async()=>{try{return JSON.parse(await fs.readFile(file,'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}}
  if(route==='/session')return send(200,{active,configured:!!(await readOwner())})
  if(pending)return send(429,{error:'Another sign-in is pending.'})
  // Acquire before any asynchronous file or body reads so simultaneous requests
  // cannot start multiple memory-intensive scrypt operations.
  pending=true
  try{
   const owner=await readOwner()
   if((route==='/register')===!!owner)return send(409,{error:'Reopen sign-in to refresh account status.'})
   let raw=''
   for await(const chunk of req){raw+=chunk.toString('latin1');if(raw.length>1024)return send(413,{error:'Request too large.'})}
   let password
   try{password=JSON.parse(Buffer.from(raw,'latin1').toString()).password}catch{}
   if(typeof password!=='string'||password.trim().length<12||password.length>128)return send(400,{error:'Use 12–128 characters.'})
   const salt=owner?.salt??randomBytes(16).toString('hex')
   const key=await derive(password,salt,32,{N:131072,r:8,p:1,maxmem:192*1024**2})
   if(!owner){
    await fs.mkdir(dir,{recursive:true,mode:0o700})
    await fs.writeFile(file,JSON.stringify({salt,hash:key.toString('hex')}),{flag:'wx',mode:0o600})
   }else if(!timingSafeEqual(key,Buffer.from(owner.hash,'hex')))return send(401,{error:'Sign-in failed.'})
   sessions.delete(token)
   if(sessions.size>=8)sessions.delete(sessions.keys().next().value)
   const value=randomBytes(32).toString('hex')
   sessions.set(digest(value),Date.now()+3600000)
   cookie(value,3600)
   return send(200,{active:true})
  }finally{pending=false}
 }
}
module.exports=access

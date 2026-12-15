const fs=require('node:fs'),path=require('node:path')
function create(name,options={}){
 const dir=path.resolve(options.directory||path.join('.review','physical')),file=path.join(dir,name+'-checkpoint.json');fs.mkdirSync(dir,{recursive:true})
 let state={version:1,source:name,completed:{},hashes:{},startedAt:new Date().toISOString()}
 try{state={...state,...JSON.parse(fs.readFileSync(file,'utf8'))}}catch{}
 const save=()=>{const tmp=file+'.tmp-'+process.pid;fs.writeFileSync(tmp,JSON.stringify({...state,updatedAt:new Date().toISOString()}));fs.renameSync(tmp,file)}
 return {state,save,has:(key)=>Boolean(state.completed[key]),mark:(key,value)=>{state.completed[key]=value;save()},asset:(hash)=>Boolean(state.hashes[hash]),remember:(hash)=>{state.hashes[hash]=true;save()}}
}
async function mapLimit(items,limit,worker){const out=new Array(items.length),queue=items.map((item,index)=>({item,index}));async function run(){for(;;){const next=queue.shift();if(!next)return;out[next.index]=await worker(next.item,next.index)}}await Promise.all(Array.from({length:Math.max(1,limit)},run));return out}
module.exports={create,mapLimit}

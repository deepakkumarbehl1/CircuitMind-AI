// Compare the supplied historical CSV with current source records. This does
// not establish physical or electrical correctness from an ID match.
const fs=require('node:fs'),crypto=require('node:crypto')
function parseCsv(text){
 const rows=[];let row=[],field='',quoted=false
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted
  }else if(c===','&&!quoted){row.push(field);field=''}
  else if((c==='\n'||c==='\r')&&!quoted){
   if(c==='\r'&&text[i+1]==='\n')i++
   row.push(field);rows.push(row);row=[];field=''
  }else field+=c
 }
 if(quoted)throw Error('Unclosed CSV quote')
 if(field||row.length){row.push(field);rows.push(row)}
 return rows
}
function compare(input){
 const data=fs.readFileSync(input),[header,...rows]=parseCsv(data.toString('utf8').replace(/^\uFEFF/,''))
 const required=['sheet','slot','name','id','sourceFile','terminalCount','reviewFlags']
 if(required.some(k=>!header.includes(k)))throw Error('Unexpected audit CSV format')
 const {records}=require('./registry-audit.cjs'),index=new Map()
 for(const r of records){
  const key=r.file+'|'+r.row[5]+'|'+r.row[1]
  if(!index.has(key))index.set(key,[])
  index.get(key).push(r)
 }
 const flags={},unresolved=[];let exact=0,countMismatch=0
 for(const row of rows){
  const item=Object.fromEntries(header.map((key,i)=>[key,row[i]||'']))
  for(const flag of item.reviewFlags.split(/[|; ]+/).filter(Boolean))flags[flag]=(flags[flag]||0)+1
  const found=index.get(item.sourceFile+'|'+item.id+'|'+item.name)||[]
  if(!found.length){unresolved.push({sheet:item.sheet,slot:item.slot,name:item.name,id:item.id,reason:'source identity not matched'});continue}
  if(found.some(r=>String(r.row[9]?.length)===item.terminalCount)){exact++;continue}
  countMismatch++;unresolved.push({sheet:item.sheet,slot:item.slot,name:item.name,id:item.id,reason:'terminal count differs'})
 }
 return {inputSha256:crypto.createHash('sha256').update(data).digest('hex'),candidates:rows.length,flags,exactSourceIdentityAndCount:exact,terminalCountMismatches:countMismatch,unresolved,scope:'Raw source identity and terminal-count comparison only; artwork and pin function require separate verification.'}
}
if(require.main===module){
 if(!process.argv[2])throw Error('Provide the supplied audit CSV path')
 console.log(JSON.stringify(compare(process.argv[2]),null,2))
}
module.exports={parseCsv,compare}

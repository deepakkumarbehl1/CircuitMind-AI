// Read KiCad v5 symbol fields and numbered pins without executing library code.
const pinTypes={I:'input',O:'output',B:'bidirectional',T:'tri_state',P:'passive',
 W:'power_in',w:'power_out',C:'open_collector',E:'open_emitter',N:'no_connect',U:'unspecified',F:'free'}
function legacySymbols(text){
 if(typeof text!=='string'||text.length>4e6||!text.startsWith('EESchema-LIBRARY'))throw Error('Invalid legacy symbol library')
 const symbols=[],rejected=[];let current=null
 for(const line of text.split(/\r?\n/)){
  let m
  if((m=line.match(/^DEF\s+(\S+)\s+(\S+)/))){
   if(current)rejected.push({name:current.name,reason:'Unterminated symbol'})
   current={name:m[1],reference:m[2],properties:{},pins:[]}
  }else if(current&&(m=line.match(/^F(\d+)\s+"((?:\\.|[^"])*)"(.*)$/))){
   const value=m[2].replace(/\\"/g,'"').replace(/\\\\/g,'\\')
   const field=m[3].match(/"([^"]+)"\s*$/)?.[1]
   current.properties[field||'F'+m[1]]=value
  }else if(current&&(m=line.match(/^X\s+(\S+)\s+(\S+)\s+[-\d]+\s+[-\d]+\s+[-\d]+\s+\S+\s+\d+\s+\d+\s+\d+\s+\d+\s+(\S+)/))){
   current.pins.push({name:m[1]==='~'?'Pin '+m[2]:m[1],number:m[2],electrical:pinTypes[m[3]]||'unknown'})
  }else if(line==='ENDDEF'&&current){symbols.push(current);current=null}
 }
 if(current)rejected.push({name:current.name,reason:'Unterminated symbol'})
 return {symbols,rejected}
}
module.exports={legacySymbols}

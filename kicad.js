// Data-only reader for legacy single-unit KiCad symbols. Never interpret drawings as markup.
function readSymbols(text,category){
 if(!/^EESchema-LIBRARY Version 2\./.test(text))throw Error('Use an uncompressed KiCad legacy .lib file.')
 const found=[]
 for(const block of text.split(/^DEF /m).slice(1)){
  const lines=block.split(/\r?\n/),fields=lines[0].split(/\s+/)
  if(fields[6]!=='1'||!lines.includes('ENDDEF'))continue
  const pads=[],seen=new Set()
  for(const line of lines){
   if(!line.startsWith('X '))continue
   const [,name,id,,,,,,,,style,role]=line.split(/\s+/)
   if(style==='2'||seen.has(id))continue
   if(!role||!id||id==='~'){pads.length=0;break}
   seen.add(id)
   pads.push([id,name==='~'?id:name,role])
  }
  if(!pads.length||pads.length>512)continue
  const names=[fields[0],...(lines.find(l=>l.startsWith('ALIAS '))||'').split(/\s+/).slice(1)]
  found.push([category,names,pads])
 }
 return found
}
if(typeof module!=='undefined')module.exports=readSymbols

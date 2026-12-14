// Maps logical symbol pins to documented physical pads without guessing.
function mapSymbolFootprint(symbol,footprint){
 if(!symbol||!footprint||!Array.isArray(symbol.pins)||!Array.isArray(footprint.pads))return {status:'unknown',reason:'Missing symbol or physical footprint'}
 const byNumber=new Map(footprint.pads.map(p=>[String(p.electricalPin??p.label),p])),mapped=[],missing=[]
 for(const pin of symbol.pins){const pad=byNumber.get(String(pin.number??pin.id));if(!pad)missing.push(pin.number??pin.id);else mapped.push({...pin,x:pad.x,y:pad.y,physicalId:pad.id})}
 return missing.length?{status:'partial',mapped,missing}:{status:'verified',mapped}
}
if(typeof module!=='undefined')module.exports={mapSymbolFootprint}

(function(){
 function evidenceNumber(v){const m=String(v?.value??v??'').match(/[+-]?\d+(?:\.\d+)?/);return m?Number(m[0]):NaN}
 function applyElectricalEvidence(load){const e=load?.electricalEvidence;if(!e)return load;load.electricalProfile={identity:e.identity||'unknown',fields:e.fields||{},conditions:e.conditions||[],source:e.source||null,conflicts:e.conflicts||[],status:e.status||'unknown'};const fields=e.fields||{};if(!Number.isFinite(load.limit)&&fields.inputLimits)load.limit=evidenceNumber(fields.inputLimits);return load}
 if(typeof module!=='undefined')module.exports={evidenceNumber,applyElectricalEvidence};else{window.CircuitMindElectricalBridge={evidenceNumber,applyElectricalEvidence}}
})()

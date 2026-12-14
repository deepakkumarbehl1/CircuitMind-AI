(function(){
 function evidenceNumber(v){const m=String(v?.value??v??'').match(/[+-]?\d+(?:\.\d+)?/);return m?Number(m[0]):NaN}
 function applyElectricalEvidence(load){const e=load?.electricalEvidence?.fields;if(!e)return load;if(!Number.isFinite(load.ma)&&e.current)load.ma=evidenceNumber(e.current);if(!Number.isFinite(load.volts)&&e.operatingVoltage)load.volts=evidenceNumber(e.operatingVoltage);if(!Number.isFinite(load.limit)&&(e.logicVoltage||e.inputLimits))load.limit=evidenceNumber(e.logicVoltage||e.inputLimits);return load}
 if(typeof module!=='undefined')module.exports={evidenceNumber,applyElectricalEvidence};else{window.CircuitMindElectricalBridge={evidenceNumber,applyElectricalEvidence}}
})()

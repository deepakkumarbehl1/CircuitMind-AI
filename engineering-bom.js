function engineeringBom(findings=[]){const map=new Map();for(const f of findings){const key=f.requirement?.id||f.dedupeKey||f.kind||f.id;if(!key)continue;const old=map.get(key)||{kind:f.kind||f.id,quantity:0,reasons:[],severity:f.severity||'Review',specification:f.specification||'Unknown',classification:f.requirement?.classification||'unknown',source:f.source||f.requirement?.source||null,page:f.page||f.requirement?.page||null,affected:[]};old.quantity++;old.reasons.push(f.reason);if(f.component)old.affected.push(f.component);map.set(key,old)}return [...map.values()].map(x=>({...x,reasons:[...new Set(x.reasons)],affected:[...new Set(x.affected)]}))}
function safetyBomRequirements(findings=[]) {
 return findings.filter(f=>f.missingComponent && f.source && f.verification==='deterministic').map(f=>({
  kind:f.missingComponent,
  reason:f.message,
  severity:f.severity,
  source:f.source,
  component:f.affected[0],
  requirement:{id:JSON.stringify([f.rule,f.affected]),classification:'mandatory'}
 }))
}
if(typeof module!=='undefined')module.exports={engineeringBom,safetyBomRequirements};else window.engineeringBom=engineeringBom

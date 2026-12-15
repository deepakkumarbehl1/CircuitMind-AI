// Generic documentation-derived supporting-component intelligence.
const REQUIREMENT_PATTERNS=[
 ['decoupling-capacitor',/(?:(?:on[- ]board|onboard|integrated|built[- ]in).{0,20})?(?:decoupling|bypass).{0,80}(\d+(?:\.\d+)?\s*(?:nF|uF|µF))|(?:\d+(?:\.\d+)?\s*(?:nF|uF|µF)).{0,40}(?:decoupling|bypass)/i,'mandatory'],
 ['bulk-capacitor',/(?:input|output|bulk).{0,50}(?:capacitor|capacitance).{0,50}(\d+(?:\.\d+)?\s*(?:uF|µF|mF))/i,'conditional'],
 ['pull-up-resistor',/(?:pull[- ]?up).{0,70}(\d+(?:\.\d+)?\s*(?:kΩ|kohm|k ohm|Ω))|((?:\d+(?:\.\d+)?\s*(?:kΩ|kohm|k ohm|Ω))).{0,40}(?:pull[- ]?up)/i,'mandatory'],
 ['pull-down-resistor',/(?:requires?|use|add).{0,50}(?:pull[- ]?down).{0,50}(\d+(?:\.\d+)?\s*(?:kΩ|kohm|k ohm|Ω))/i,'conditional'],
 ['current-limiting-resistor',/(?:current[- ]limiting|series).{0,50}(?:resistor).{0,50}(\d+(?:\.\d+)?\s*(?:Ω|ohm|kΩ))/i,'conditional'],
 ['bootstrap-capacitor',/(?:bootstrap).{0,60}(\d+(?:\.\d+)?\s*(?:nF|uF|µF)).{0,40}capacitor/i,'mandatory'],
 ['feedback-resistor-network',/(?:feedback|FB).{0,80}(?:resistor|divider).{0,80}(\d+(?:\.\d+)?\s*(?:kΩ|kohm|Ω))/i,'conditional'],
 ['flyback-diode',/(?:flyback|free[- ]wheel|inductive).{0,60}(?:diode)/i,'mandatory'],
 ['level-translator',/(?:level[- ]shifter|level[- ]translator|translate).{0,80}(?:required|recommended|needed)/i,'conditional'],
 ['crystal-load-capacitor',/(?:crystal|XTAL).{0,80}(?:load capacitor|capacitor).{0,50}(\d+(?:\.\d+)?\s*(?:pF|nF))/i,'conditional'],
 ['termination-resistor',/(?:termination|terminating).{0,60}(?:resistor).{0,50}(\d+(?:\.\d+)?\s*(?:Ω|ohm))/i,'conditional'],
 ['inductor',/(?:use|requires?|select).{0,50}(?:inductor|choke).{0,60}(\d+(?:\.\d+)?\s*(?:uH|µH|mH))|((?:\d+(?:\.\d+)?\s*(?:uH|µH|mH))).{0,40}(?:inductor|choke)/i,'mandatory'],
 ['schottky-diode',/(?:Schottky|rectifier|flyback).{0,50}diode/i,'conditional'],
 ['gate-resistor',/(?:gate|series).{0,50}resistor.{0,50}(\d+(?:\.\d+)?\s*(?:Ω|ohm|kΩ))|((?:\d+(?:\.\d+)?\s*(?:Ω|ohm|kΩ))).{0,40}(?:gate|series).{0,20}resistor/i,'conditional'],
 ['reset-circuit',/(?:reset|nRESET|NRST).{0,70}(?:pull[- ]up|capacitor|circuit)/i,'conditional'],
 ['enable-circuit',/(?:enable|shutdown|EN pin).{0,70}(?:pull[- ]up|pull[- ]down|circuit)/i,'conditional'],
 ['esd-protection',/(?:ESD|electrostatic).{0,60}(?:protection|TVS|diode)/i,'recommended'],
 ['battery-protection',/(?:battery|cell).{0,60}(?:protection|over[- ]charge|over[- ]discharge)/i,'mandatory'],
 ['voltage-regulator',/(?:external|separate).{0,50}(?:voltage regulator|LDO|regulator)/i,'conditional']
]
function extractSupportingRequirements(text,source='unknown',page=null,variant='unknown'){
 const input=String(text||''),requirements=[]
 for(const [kind,re,classification] of REQUIREMENT_PATTERNS){const m=input.match(re);if(!m)continue;const value=m[1]||m[2]||null;const before=input.slice(0,m.index),near=[...before.matchAll(/p\.(\d+)/gi)].pop(),evidencePage=page??(near?Number(near[1]):null);requirements.push({id:kind+'-'+requirements.length,kind,classification,quantity:1,specification:value?'Value '+value:'Documented '+kind,value,affectedVariant:variant,source,page:evidencePage,evidence:m[0].slice(0,500),confidence:'deterministic-text-match',verification:'documented',scope:/(?:on[- ]board|onboard|integrated|built[- ]in)/i.test(m[0])?'internal':'external',conditions:classification==='conditional'?'See source conditions':'documented'})}
 for(const requirement of requirements){
  const index=input.indexOf(requirement.evidence)
  if(index<0)continue
  const prefix=input.slice(Math.max(0,index-50),index)
  if(/(?:on[- ]board|onboard|integrated|built[- ]in)\s*$/i.test(prefix))requirement.scope='internal'
 }
 return requirements
}
function evaluateSupportingRequirements(requirements,netlist=[]){return requirements.map(r=>{const candidates=netlist.filter(n=>n&&((n.kind||n.category)===r.kind||(n.label||'').toLowerCase().includes(r.kind.replaceAll('-',' '))));if(!candidates.length)return {...r,status:'missing'};const connected=candidates.some(n=>n.connected!==false&&(!n.rating||!r.value||String(n.rating).includes(String(r.value))));return {...r,status:connected?'satisfied':'incorrectly-rated'}})}
function mergeSupportingRequirements(requirements=[]){const map=new Map();for(const r of requirements){const key=[r.kind,r.value||'',r.affectedPin||''].join('|');if(!map.has(key))map.set(key,{...r,quantity:r.quantity||1});else map.get(key).quantity+=(r.quantity||1)}return [...map.values()]}
if(typeof module!=='undefined')module.exports={extractSupportingRequirements,evaluateSupportingRequirements,mergeSupportingRequirements};else Object.assign(window,{extractSupportingRequirements,evaluateSupportingRequirements,mergeSupportingRequirements})

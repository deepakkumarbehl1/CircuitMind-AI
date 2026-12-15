// Additional table-label extraction kept separate from the core parser for safe reuse.
function enrichAdditionalFields(profile,text,source){
 const fields=profile.fields||{},add=(key,re,extra={})=>{const m=String(text||'').match(re);if(m&&!fields[key])fields[key]={value:m[1].trim().slice(0,240),source,confidence:'deterministic-text-match',...extra}}
 add('pinFunctions',/(?:pin\s+(?:description|function|configuration)|pinout)[^\n:]{0,80}[: ]+([^\n]+)/i)
 add('physicalDimensions',/(?:(?:physical|package|board|module)\s+dimensions?|outline)[^\n:]{0,80}[: ]+([^\n]+)/i)
 add('softwareDependencies',/(?:software|firmware|driver|library|sdk)\s+(?:requirement|dependency|support|package|library)?[^\n:]{0,80}[: ]+([^\n]+)/i)
 add('supportingComponents',/(?:external|supporting|required|recommended)\s+(?:components?|circuitry)[^\n:]{0,80}[: ]+([^\n]+)/i)
 add('protection',/(?:protection|protected\s+against|short[- ]circuit|over[- ]temperature)[^\n:]{0,80}[: ]+([^\n]+)/i)
 add('gpioCurrentLimit',/(?:GPIO|I\/O|output)\s+(?:pin\s+)?(?:current|drive)[^\n:]{0,80}[: ]+([^\n]+)/i)
 profile.supportingRequirements=require('./supporting-requirements').extractSupportingRequirements(text,source,null,profile.identity);profile.unknownFields=(profile.unknownFields||[]).filter(key=>!fields[key]);return profile
}
if(typeof module!=='undefined')module.exports={enrichAdditionalFields}

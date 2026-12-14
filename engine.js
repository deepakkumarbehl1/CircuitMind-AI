const demo=()=>({limit:3.3,budget:3000,loads:[
 {name:'Front sonar',pin:4,volts:5,count:1,ma:15},
 {name:'Rear sonar',pin:4,volts:3.3,count:1,ma:15},
 {name:'LED chain',pin:8,volts:null,count:67,ma:60}
]})
function audit(d){
 const issues=[],pins=new Map()
 let total=0
 const valid=n=>Number.isFinite(n)&&n>=0
 d.loads.forEach((l,i)=>{
 const label=l.name+' #'+(i+1)
 if(!Number.isInteger(l.pin)||l.pin<0)issues.push(['Unknown',label+' needs a GPIO number'])
 else if(pins.has(l.pin))issues.push(['Conflict',label+' shares dedicated GPIO '+l.pin+' with '+pins.get(l.pin)+'. Choose a distinct verified pin.'])
 else pins.set(l.pin,label)
 if(l.volts!==null){
 if(!valid(l.volts)||!valid(d.limit))issues.push(['Unknown',label+' input voltage check incomplete'])
 else if(l.volts>d.limit)issues.push(['Critical',label+' sends '+l.volts+' V above the '+d.limit+' V input limit. Review signal conversion.'])
 }
 total+=valid(l.ma)&&Number.isSafeInteger(l.count)&&l.count>0?l.ma*l.count:NaN
 })
 if(!Number.isFinite(total)||!valid(d.budget))issues.push(['Unknown','Complete the rail and load ratings.'])
 else if(total>d.budget)issues.push(['Over budget','Listed loads exceed rail capacity by '+Number((total-d.budget).toFixed(3))+' mA. Review supply sizing.'])
 return {issues,total}
}
if(typeof module!=='undefined')module.exports={demo,audit}
function nextSlot(positions){
 for(let row=0;row<=positions.length*2;row++){
  for(const x of [515,760]){
   const y=35+row*130
   if(positions.every(p=>Math.abs(p.x-x)>=200||Math.abs(p.y-y)>=100))return {x,y}
  }
 }
 return {x:515,y:35+(positions.length*2+1)*130}
}
if(typeof module!=='undefined')module.exports.nextSlot=nextSlot

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
test('board terminal names retain documented prefixes',()=>{
 const context={document:{addEventListener(){}}};vm.createContext(context)
 vm.runInContext(fs.readFileSync('art.js','utf8'),context)
 const art=vm.runInContext('HardwareArt',context)
 for(const [name,expected] of [['11','IO11'],['D11','D11'],['GPIO11','GPIO11'],['IO11','IO11']]){
  const pin={id:'connector45',label:name,kind:'gpio',x:0,y:0}
  const svg=art.socket({type:'board',art:'physical',w:100,h:100,pads:[pin]},pin,'')
  assert.equal(svg.match(/class="terminal-label"[^>]*>([^<]+)<\/text>/)?.[1],expected)
 }
})

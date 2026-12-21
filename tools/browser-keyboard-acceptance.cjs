// Keyboard access to the visible controls in their actual workspaces.
const assert=require('node:assert/strict'),fs=require('node:fs'),net=require('node:net'),{chromium}=require('playwright')
const selector=':is(summary,button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"]))'
async function main(){
 const reserve=net.createServer();await new Promise((ok,fail)=>reserve.once('error',fail).listen(0,'127.0.0.1',ok))
 const port=reserve.address().port;await new Promise(ok=>reserve.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
 let browser;const results={},errors=[],failed=[]
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()))
  await page.goto('http://'+process.env.CIRCUITMIND_HOST);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  const routes={Architect:['library'],Build:['architect','system'],Review:['mentorDock','sheets'],Simulate:['simulationPanel']}
  await page.evaluate(()=>{
   window.__keyboardVisible=node=>{
    if(!node.getClientRects().length||node.disabled||getComputedStyle(node).visibility==='hidden')return false
    for(let parent=node.parentElement;parent;parent=parent.parentElement){
     if(parent.tagName==='DETAILS'&&!parent.open&&!parent.querySelector(':scope > summary')?.contains(node))return false
    }
    return true
   }
  })
  for(const [route,drawers] of Object.entries(routes)){
   await page.locator('#nav [data-go="'+route+'"]').click()
   const required=await page.evaluate(({drawers,selector})=>{
    const out={};for(const id of drawers){const root=document.getElementById(id);root.open=true
     for(let parent=root.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true
     if(!root.getClientRects().length)throw Error(id+' is unavailable in this workspace')
     out[id]=[...root.querySelectorAll(selector)].filter(window.__keyboardVisible).length
     if(!out[id])throw Error(id+' has no keyboard controls')
    }return out
   },{drawers,selector})
   const seen=Object.fromEntries(drawers.map(id=>[id,new Set()]));await page.locator('#nav [data-go="'+route+'"]').focus()
   let steps=0
   while(steps<2000&&drawers.some(id=>seen[id].size<required[id])){
    await page.keyboard.press('Tab');steps++
    const active=await page.evaluate(({drawers,selector})=>{
     const node=document.activeElement,root=drawers.map(id=>document.getElementById(id)).find(el=>el.contains(node));if(!root)return null
     const controls=[...root.querySelectorAll(selector)].filter(window.__keyboardVisible)
     return {drawer:root.id,index:controls.indexOf(node)}
    },{drawers,selector})
    if(active&&active.index>=0)seen[active.drawer].add(active.index)
   }
   for(const id of drawers){results[id]={workspace:route,controls:required[id],reached:seen[id].size};assert.equal(seen[id].size,required[id],id+' keyboard reachability')}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failed.filter(u=>!u.includes('favicon')),[])
  const report={transport:'real loopback HTTP',drawers:results,pageErrors:errors,failedRequests:failed.filter(u=>!u.includes('favicon'))}
  fs.writeFileSync('browser-keyboard-acceptance.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1})

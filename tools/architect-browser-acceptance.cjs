const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright')
async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message));await page.setContent('<main id="host"></main>');await page.addScriptTag({content:fs.readFileSync('architect.js','utf8')})
 await page.evaluate(()=>{window.architectMount=window.CircuitMindArchitect.mountArchitecture(document.getElementById('host'),{initial:{nodes:[{id:'controller',type:'controller',name:'Controller'}]}})})
 await page.locator('.architect-palette button[data-type="sensor"]').dispatchEvent('click');await page.locator('.architect-palette button[data-type="power"]').dispatchEvent('click');assert.equal(await page.locator('[data-node]').count(),3)
 await page.locator('[data-node="controller"]').click();await page.evaluate(()=>{window.architectMount.designer.connect({from:'controller',to:'sensor',protocol:'I2C'});window.architectMount.render()});assert.equal(await page.locator('[data-edge]').count(),1)
 await page.locator('[data-node]').first().click();assert.equal(await page.locator('[data-prop="name"]').count(),1);await page.evaluate(()=>{window.architectMount.designer.updateNode('controller',{name:'Main MCU'});window.architectMount.render()});assert.equal(await page.evaluate(()=>window.architectMount.designer.findNode('controller').name),'Main MCU')
 const before=await page.locator('svg').getAttribute('viewBox');await page.evaluate(()=>{window.architectMount.designer.model.camera.x=40;window.architectMount.designer.model.camera.y=25;window.architectMount.render()});assert.notEqual(await page.locator('svg').getAttribute('viewBox'),before)
 const persisted=await page.evaluate(()=>JSON.parse(window.architectMount.designer.serialize()));assert.equal(persisted.nodes.length,3);assert.equal(persisted.edges.length,1);assert.equal(persisted.nodes[0].name,'Main MCU');assert.deepEqual(errors,[])
 console.log(JSON.stringify({nodes:persisted.nodes.length,edges:persisted.edges.length,edited:persisted.nodes[0].name,pan:true,persisted:true,pageErrors:errors}));await browser.close()
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1})

const {chromium}=require('playwright');
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict');
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));
 const port=probe.address().port;await new Promise(ok=>probe.close(ok));
 process.env.CIRCUITMIND_HOST='127.0.0.1:'+port;const server=require('../server')('');
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));
 let browser;const cases=[
  ['2N4401-AP','physical:49cffff7e95e94813c2d','MCC 2N4401-AP'],
  ['BC847C,215','physical:22b83dd91761b1f27351','Nexperia BC847 series Rev 9'],
  ['BC847B,215','physical:125ceecfff7275133548','Nexperia BC847 series Rev 9'],
  ['BC846B,215','physical:cc7681bb5f6eac1bc6d7','Nexperia BC846 series Rev 9'],
  ['2N3904-AP','physical:675b029373401d65cb03','MCC 2N3904-AP'],
  ['2N3906-AP','physical:8c4e32137430947dedbd','MCC 2N3906-AP']
 ];
 const errors=[];
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+port);await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',{timeout:60000});
  await page.locator('#nav [data-go="Architect"]').click();const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/bjt-batch';fs.mkdirSync(out,{recursive:true});
  for(const [name,id,rev] of cases){if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click();await page.locator('#filter').fill(name);await page.locator('[data-profile-id="'+id+'"]:visible').first().click();const panel=page.locator('#studioSelectedEvidence');await panel.waitFor({state:'visible'});if(!(await panel.evaluate(e=>e.open)))await panel.locator('summary').first().click();const review=panel.locator('details').filter({hasText:'Manufacturer profile review'}).first();if(!(await review.evaluate(e=>e.open)))await review.locator('summary').click();assert.equal(await review.locator('li').count(),10);assert.ok((await panel.textContent()).includes('Revision: '+rev));await page.screenshot({path:out+'/'+name+'.png'})}
  assert.ok(await page.evaluate(()=>window.CircuitMindStudio.save()));await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',{timeout:60000});
  assert.equal(await page.evaluate(ids=>window.CircuitMindStudio.getCircuit().loads.filter(l=>ids.includes(l.definition.id)&&l.electricalEvidence?.status==='verified').length,cases.map(x=>x[1])),6);assert.deepEqual(errors,[]);
  fs.writeFileSync(out+'/report.json',JSON.stringify({profiles:cases.map(x=>x[0]),checksPerProfile:10,persisted:true,errors},null,2)+'\n');
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

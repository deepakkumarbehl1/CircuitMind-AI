const {chromium}=require('playwright');
const fs=require('node:fs'),net=require('node:net'),assert=require('node:assert/strict');
const audit=require('./audit-electrical-coverage.cjs');
const {manufacturerReviews}=require('../device-electrical-evidence');
async function freePort(){const s=net.createServer();await new Promise(ok=>s.listen(0,'127.0.0.1',ok));const p=s.address().port;await new Promise(ok=>s.close(ok));return p}
async function main(){
  const coverage=audit.run();
  const cases=coverage.profiles.filter(p=>p.status==='verified'&&manufacturerReviews[p.id]).map(p=>({name:p.name,id:p.id,revision:p.verification.revision}));
  assert.ok(cases.length>0,'No verified manufacturer profiles were discovered');
  const port=await freePort();
  const server=require('../server')('');
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/verified-profile-audit';
  fs.mkdirSync(out,{recursive:true});
  const errors=[],checked=[];let browser;
  try{
    browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push('pageerror: '+e.message));
    page.on('requestfailed',r=>errors.push('requestfailed: '+r.url()+' :: '+(r.failure()?.errorText||'unknown')));
    await page.goto('http://127.0.0.1:'+port);
    await page.waitForFunction(()=>['ready','failed'].includes(document.documentElement.dataset.startup),{timeout:120000});
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.startup),'ready','frontend startup');
    await page.locator('#nav [data-go="Architect"]').click();
    for(const item of cases){
      if(!(await page.locator('#filter').isVisible())) await page.locator('#studioAdd').click();
      await page.locator('#filter').fill(item.name);
      const card=page.locator('[data-profile-id="'+item.id+'"]:visible').first();
      await card.waitFor({state:'visible',timeout:10000});
      await card.click();
      const panel=page.locator('#studioSelectedEvidence');
      await panel.waitFor({state:'visible',timeout:10000});
      if(!(await panel.evaluate(e=>e.open))) await panel.locator('summary').first().click();
      const review=panel.locator('details').filter({hasText:'Manufacturer profile review'}).first();
      if(!(await review.evaluate(e=>e.open))) await review.locator('summary').click();
      assert.equal(await review.locator('li').count(),10,item.name+' review checks');
      assert.ok((await panel.textContent()).includes('Revision: '+item.revision),item.name+' revision');
      checked.push(item.id);
    }
    assert.ok(await page.evaluate(()=>window.CircuitMindStudio.save()),'project save');
    await page.reload();
    await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready',{timeout:60000});
    const persisted=await page.evaluate(ids=>window.CircuitMindStudio.getCircuit().loads.filter(l=>ids.includes(l.definition.id)&&l.electricalEvidence?.status==='verified').length,checked);
    assert.equal(persisted,cases.length,'verified profiles persisted after reload');
    assert.deepEqual(errors,[],'browser page errors');
    fs.writeFileSync(out+'/report.json',JSON.stringify({sourceCheckpoint:require('child_process').execSync('git rev-parse HEAD',{encoding:'utf8'}).trim(),discovered:cases.length,inspected:checked.length,persisted,checksPerProfile:10,errors},null,2)+'\n');
  }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

const net=require('node:net'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
async function main(){
 const probe=net.createServer();await new Promise(ok=>probe.listen(0,'127.0.0.1',ok));const port=probe.address().port
 await new Promise(ok=>probe.close(ok));process.env.CIRCUITMIND_HOST='127.0.0.1:'+port
 const server=require('../server')('');await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));let browser
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://'+process.env.CIRCUITMIND_HOST)
  await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.locator('#nav [data-go="Architect"]').click()
  const out=process.env.CIRCUITMIND_EVIDENCE_DIR||'.review/onsemi-regulator';fs.mkdirSync(out,{recursive:true})
  const cases=[['LM317T','physical:5fa343bb2965478a404f'],['LM317TG','physical:9bfaf587a80d6dfa8861'],
   ['LM339N','physical:f20d430acade15ebb919'],['CD4093BE','physical:7f611698f36b5e5a2f1e'],
   ['LM358AN','physical:2a5a80e113d5e4b4ba3e'],['LM358N','physical:94801988b058dc6993e9'],
   ['LM393N','physical:8bb13c395ee3105f51e7'],['LM324N','physical:591eabb9d64858da14a8'],
   ['LM317DCYR','physical:b8a2b42ef4d1b6b07f3a'],['MCP6002-I/P','physical:90f96ed7fb91440f9dcb'],
   ['MCP6004-I/P','physical:197c76992d0e8eb0fe09'],
   ['TLV70018DCKR','physical:a644512851dd9c3764f7'],
   ['MCP1700-3302E/TO','physical:4b01d2f4a8d4e8855cbd'],
   ['LD1117V33','physical:28138ad7461964b6b98b'],
   ['1N4007-T','physical:0c8910cd50c5bfc866ea'],
   ['LM741CN/NOPB','physical:ee988f1a0f8c5de33912'],
   ['TLV62569','physical:63a22ee2222f8936f874'],
   ['ULN2003AN','physical:063927d0af6b31884d97'],
   ['2N2222A','physical:bc4907d0decd17da7427'],
   ['BC547BTA','physical:e2064fadb63bf7d1fd8d'],
   ['2N7000','physical:a08059010e77b0f15089'],
   ['FQP30N06L','physical:d431c9425a6d64b0c30f'],
   ['LM7805CT','physical:f91358d15b6516588345'],
   ['NCP1117ST33T3G','physical:f55ed2f2a7818e2d1419'],
   ['2N3904BU','physical:d8680c274b94814bbd69'],['2N3904TA','physical:5099401afb40a82f0b91'],
   ['2N3904TF','physical:85384ec553ab5ad6a872'],['BC33725TA','physical:501e863c2210172bbec4'],
   ['BC33740TA','physical:aa05acad1d1ffb52f1c3'],['2N3904TFR','physical:29da1ef1a604c8dba1b0'],
   ['BC546BTA','physical:fc497550bcdf75ce7233'],['BC548BTA','physical:9ab2b7e33fede09bcccd'],
   ['BC548CTA','physical:37bfa1dbd3bd638a930e'],['2N4401BU','physical:43884b83708f557667dd'],
   ['2N4401TFR','physical:12069d1a7a0734dabcd5'],['2N5551TA','physical:daf0a5f2b58f4a406bee'],
   ['MPSA42','physical:90e3370461886b190316'],['2N5088BU','physical:e822b6e0036eda95534c'],
   ['MPSA06','physical:c2d20d911ce87ffc56f2'],['PN2222ABU','physical:bf855969a69d30780f80'],
   ['PN2222ATF','physical:5ea9a0aa46de66dc20d6'],['2N3906TA','physical:21095d6b51caa67db377'],
   ['2N3906TFR','physical:3b8ccc7b3b598ad822b7'],['2N4403BU','physical:761d67898f365455e481'],
   ['2N4403TFR','physical:86d7e63c8004ee926100'],['2N2907A','physical:a40aa6ffcb06ae4161b7'],
   ['2N3906','physical:6433d9456572d67cd135'],['2N4403-AP','physical:f5c1b422dc23f0f88623'],['BC32725TA','physical:f9cee6b2dea9519b2867'],
   ['BC557BTA','physical:2197054f5d2501058bea'],['MMBT3906','physical:d0763e26dd01cbf4094f']]
   .filter(([name])=>!process.argv[2]||process.argv.slice(2).includes(name))
  assert.ok(cases.length)
  for(const [name,id] of cases){
   if(!(await page.locator('#filter').isVisible()))await page.locator('#studioAdd').click()
   await page.locator('#filter').fill(name);await page.locator('[data-profile-id="'+id+'"]:visible').first().click()
   const panel=page.locator('#studioSelectedEvidence');await panel.waitFor({state:'visible'})
   if(!(await panel.evaluate(el=>el.open)))await panel.locator('summary').first().click()
   const review=panel.locator('details').filter({hasText:'Manufacturer profile review'}).first()
   if(!(await review.evaluate(el=>el.open)))await review.locator('summary').click()
   assert.equal(await review.locator('li').count(),10)
   assert.ok((await panel.textContent()).includes('Revision: '+(name==='1N4007-T'?'DS28002 Rev. 11-3, July 2024':
    name==='LM741CN/NOPB'?'SNOSC25D, October 2015':
    name==='TLV62569'?'SLVSDG1C, October 2017':
    name==='ULN2003AN'?'SLRS027H, November 2017':
    name==='2N2222A'?'Central Semiconductor 2N2222A TO-18':
    name==='BC547BTA'?'BC546/BC547 Rev 12, October 2021; BC547BTA TO-92':
    name==='2N7000'?'2N7000/D Rev 14, February 2025':
    name==='FQP30N06L'?'FQP30N06L Rev 7, November 2021':
    name==='LM7805CT'?'LM7805CT/D Rev 17, January 2023':
    name==='NCP1117ST33T3G'?'NCP1117 Rev 15, September 2024':
    name.startsWith('2N3904')?'2N3904 Rev 12, January 2025; '+name+' TO-92':
    name.startsWith('BC337')?'BC337 Rev 12, October 2021; '+name+' TO-92':
    name==='2N3904TFR'?'2N3904 Rev 12, January 2025; 2N3904TFR TO-92':
    name==='BC546BTA'?'BC546/BC547 Rev 12, October 2021; BC546BTA TO-92':
    name.startsWith('BC548')?'BC546/BC548 Rev 12, October 2021; '+name+' TO-92':
    name.startsWith('2N4401')?'2N4401 Rev 10, January 2025; '+name+' TO-92':
    name==='2N5551TA'?'2N5551 Rev 8, January 2025; 2N5551TA TO-92':
    name==='MPSA42'?'MPSA42 Rev 5, January 2025; MPSA42 TO-92':
    name==='2N5088BU'?'2N5088 Rev 4, January 2025; 2N5088BU TO-92':
    name==='MPSA06'?'MPSA06 Rev 7, January 2025; MPSA06 TO-92':
    name.startsWith('PN2222A')?'PN2222A Rev 6, January 2025; '+name+' TO-92':
    name==='2N2907A'?'Central Semiconductor 2N2907A TO-18':
    name==='2N3906'?'Central Semiconductor 2N3906 TO-92':
    name==='2N4403-AP'?'Micro Commercial Co 2N4403-AP TO-92':
    name==='BC32725TA'?'BC327 Rev 12, October 2021; BC32725TA TO-92':
    name==='BC557BTA'?'BC557 Rev 12, October 2021; BC557BTA TO-92':
    name==='MMBT3906'?'2N3906 Rev 9, January 2025; MMBT3906 SOT-23':
    name.startsWith('2N3906')?'2N3906 Rev 9, January 2025; '+name+' TO-92':
    name.startsWith('2N4403')?'2N4403 Rev 8, January 2025; '+name+' TO-92':
    name==='LD1117V33'?'DocID2572 Rev 38':
    '')), 'Inspector should show the reviewed document revision')
   assert.ok((await review.locator('a').first().getAttribute('href')).startsWith(
    name.startsWith('MCP')?'https://www.microchip.com/':
     name==='1N4007-T'?'https://www.diodes.com/':
     name==='LD1117V33'?'https://www.st.com/':
    ['CD4093BE','LM317DCYR','TLV70018DCKR','LM741CN/NOPB','TLV62569','ULN2003AN'].includes(name)?'https://www.ti.com/':
    ['2N2222A','2N2907A','2N3906'].includes(name)?'https://my.centralsemi.com/':
    name==='2N4403-AP'?'https://www.mccsemi.com/':'https://www.onsemi.com/'))
   await page.screenshot({path:out+'/'+name.replace(/[^a-zA-Z0-9.-]/g,'_')+'.png'})
  }
  assert.ok(await page.evaluate(()=>window.CircuitMindStudio.save()))
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready')
  assert.equal(await page.evaluate(ids=>window.CircuitMindStudio.getCircuit().loads.filter(l=>ids.includes(l.definition.id)&&l.electricalEvidence?.status==='verified').length,cases.map(c=>c[1])),cases.length)
  assert.deepEqual(errors,[]);fs.writeFileSync(out+'/report.json',JSON.stringify({profiles:cases.map(c=>c[0]),checksPerProfile:10,persisted:true,errors},null,2)+'\n')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1})

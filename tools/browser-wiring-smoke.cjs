// Browser acceptance harness. Run with the local server already listening.
// It uses real pointer events against the generic canvas; no netlist shortcuts.
const {chromium}=require('playwright')
const fs=require('node:fs')
const base=process.env.CIRCUITMIND_URL||'http://127.0.0.1:4178/'
const executable=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const names=['resistor','capacitor','transistor','breadboard','XL6009','battery','sensor','ESP32']
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:fs.existsSync(executable)?executable:undefined,args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const result={url:base,started:new Date().toISOString(),categories:{},errors:[]}
 try{
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:15000})
  await page.getByText('Studio',{exact:true}).first().click().catch(()=>{})
  for(const name of names){
   const filter=page.locator('#filter'); await filter.fill(name); await page.waitForTimeout(250)
   const cards=page.locator('#hardwareParts .hardwareCard'); const count=await cards.count()
   result.categories[name]={searchResults:count,wired:false}
   if(!count)continue
   await cards.first().click(); await page.waitForTimeout(250)
   const contacts=page.locator('#map [data-node]'); const n=await contacts.count()
   if(n>=2){const a=contacts.nth(0),b=contacts.nth(1),ra=await a.boundingBox(),rb=await b.boundingBox();if(ra&&rb){await page.mouse.click(ra.x+ra.width/2,ra.y+ra.height/2);await page.mouse.move(rb.x+rb.width/2,rb.y+rb.height/2);await page.mouse.down();await page.mouse.up();await page.waitForTimeout(150);result.categories[name].wired=await page.locator('#map [data-wire]').count()>0}}
  }
  result.screenshot='browser-wiring-smoke.png'; await page.screenshot({path:result.screenshot,fullPage:true})
 }catch(error){result.errors.push(String(error&&error.message||error))}
 await browser.close(); fs.writeFileSync('browser-wiring-smoke.json',JSON.stringify(result,null,2)); console.log(JSON.stringify(result,null,2)); if(result.errors.length)process.exitCode=1
})()

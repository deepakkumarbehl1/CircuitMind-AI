const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),createServer=require('../server')
async function main(){
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),handler=createServer('').listeners('request')[0]
 const out=path.join(__dirname,'..','.review','visual');fs.mkdirSync(out,{recursive:true})
 async function route(page){await page.route('http://127.0.0.1:4178/**',async route=>{const request=new URL(route.request().url()),response={headers:{}};const result=await new Promise(resolve=>{response.setHeader=(key,value)=>response.headers[key]=value;response.writeHead=(status,headers)=>{response.status=status;Object.assign(response.headers,headers)};response.end=body=>resolve({status:response.status,headers:response.headers,body});handler({url:request.pathname+request.search,method:'GET',headers:{host:request.host}},response)});await route.fulfill(result)})}
 for(const [theme,width,height] of [['Soft Ivory',1366,768],['Midnight Black',1366,768],['Nature Green',1366,768],['Soft Ivory',390,844]]){
  const page=await browser.newPage({viewport:{width,height}});await route(page);await page.goto('http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.startup==='ready');await page.getByRole('button',{name:'Appearance'}).click();await page.locator('#appearanceTheme').selectOption({label:theme});await page.locator('#appearanceDialog button[value=cancel]').click();await page.getByRole('button',{name:'Architect'}).click();await page.waitForTimeout(150);const slug=theme.toLowerCase().replace(/\s+/g,'-');const suffix=width===390?'-mobile':'';await page.screenshot({path:path.join(out,'ui-'+slug+suffix+'.png'),fullPage:false});await page.close()
 }
 await browser.close();console.log('UI screenshots captured in',out)
}
main().catch(error=>{console.error(error);process.exitCode=1})

// Compare the owner's supplied local design video with production captures.
// Usage: node tools/compare-design-video.cjs <video.mp4> [capture directory]
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')

async function main(){
 const videoPath=process.argv[2]
 if(!videoPath||!fs.existsSync(videoPath))throw Error('Provide the local approved design video path')
 const captures=path.resolve(process.argv[3]||path.join(__dirname,'..','.review','visual'))
 const points=[['home',1,'visual-home.png'],['studio',5,'visual-empty-studio.png'],['selected',18,'visual-selected-controller.png'],['dark',23,'visual-dark.png'],['nature',26,'visual-nature.png'],['review',28,'visual-engineering-review.png']]
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  await page.goto(pathToFileURL(path.resolve(videoPath)).href)
  await page.waitForFunction(()=>document.querySelector('video')?.readyState>=1,{timeout:20000})
  const metadata=await page.locator('video').evaluate(video=>({duration:video.duration,width:video.videoWidth,height:video.videoHeight}))
  const results=[]
  for(const [name,time,capture] of points){
   const capturePath=path.join(captures,capture)
   if(!fs.existsSync(capturePath))continue
   await page.locator('video').evaluate((video,at)=>new Promise(resolve=>{video.addEventListener('seeked',resolve,{once:true});video.currentTime=Math.min(at,Math.max(0,video.duration-.1))}),time)
   await page.locator('video').evaluate(video=>{video.pause();video.controls=false;video.style.width='100vw';video.style.height='auto'})
   const frame='data:image/png;base64,'+(await page.locator('video').screenshot()).toString('base64')
   const comparison=await browser.newPage({viewport:{width:1440,height:768},deviceScaleFactor:1})
   const actual='data:image/png;base64,'+fs.readFileSync(capturePath).toString('base64')
   await comparison.setContent('<style>body{margin:0;background:#1d1d1d;display:flex;gap:0}img{width:50%;height:auto;object-fit:contain;object-position:top}</style><img alt="Approved video frame"><img alt="Current application">')
   await comparison.locator('img').first().evaluate((img,src)=>img.src=src,frame)
   await comparison.locator('img').last().evaluate((img,src)=>img.src=src,actual)
   const out=path.join(captures,'comparison-'+name+'.png')
   await comparison.screenshot({path:out})
   await comparison.close()
   results.push({name,time,capture,out})
  }
  console.log(JSON.stringify({metadata,results},null,2))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})

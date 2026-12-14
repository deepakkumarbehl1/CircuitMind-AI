import {writeFileSync} from 'node:fs'
const base='https://evelta.com/'
const read=async url=>{
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(45000)})
 if(!response.ok)throw Error('Sitemap HTTP '+response.status)
 return [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].replaceAll('&amp;','&'))
}
const maps=(await read(base+'xmlsitemap.php')).filter(s=>s.startsWith(base+'xmlsitemap.php?type=products&page='))
const products=new Set()
if(!maps.length)throw Error('No product maps')
for(const url of maps){
 await new Promise(resolve=>setTimeout(resolve,10500))
 const links=(await read(url)).filter(s=>s.startsWith(base)&&s.length>base.length)
 if(!links.length)throw Error('No product links')
 for(const link of links)products.add(link.slice(base.length))
 console.log(links[0],products.size)
}
writeFileSync('evelta.js','const evelta='+JSON.stringify([...products],null,1)+';\n')

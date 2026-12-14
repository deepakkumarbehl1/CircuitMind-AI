import {writeFileSync} from 'node:fs'
const get=async url=>{
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error(url+' '+r.status)
 return (await r.text()).replaceAll('&amp;','&')
}
const locs=t=>Array.from(t.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1])
const index={}
for(const host of ['robocraze.com','quartzcomponents.com']){
 const base='https://'+host
 const maps=locs(await get(base+'/sitemap.xml')).filter(url=>url.startsWith(base+'/sitemap_products_'))
 if(!maps.length)throw Error('No product maps')
 const parts=new Set()
 for(const url of maps){
 const urls=locs(await get(url)).filter(u=>u.startsWith(base+'/products/'))
 if(!urls.length)throw Error('No product links '+url)
 urls.forEach(u=>parts.add(u.slice(base.length+10)))
 console.log(host,parts.size)
 await new Promise(r=>setTimeout(r,600))
 }
 index[host]=Array.from(parts)
}
writeFileSync('suppliers.js','const suppliers='+JSON.stringify(index,null,1)+';\n')

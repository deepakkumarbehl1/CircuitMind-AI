const http=require('node:http'),fs=require('node:fs')
const files=new Map([['/','index.html'],['/engine.js','engine.js'],['/studio.js','studio.js']])
http.createServer((req,res)=>{
 const file=files.get(req.url)
 if(!file){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('js')?'text/javascript':'text/html; charset=utf-8')
 res.end(fs.readFileSync(__dirname+'/'+file))
}).listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178'))

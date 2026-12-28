// Static clean-snapshot acceptance. It checks the files that server.js exposes
// against the tracked Git snapshot without copying or deleting user data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const root=path.resolve(__dirname,'..'),server=fs.readFileSync(path.join(root,'server.js'),'utf8')
const tracked=new Set(cp.execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:32*1024*1024}).toString().split('\0').filter(Boolean))
const entries=[]
for(const match of server.matchAll(/\[['"]([^'"]+)['"],['"]([^'"]+)['"]\]/g))entries.push({url:match[1],file:match[2]})
for(const match of server.matchAll(/files\.set\(['"]([^'"]+)['"],['"]([^'"]+)['"]\)/g))entries.push({url:match[1],file:match[2]})
for(const match of server.matchAll(/for\(const asset of \[([^\]]+)\]\)files\.set\(([^\n]+)\)/g)){
 const names=[...match[1].matchAll(/['"]([^'"]+)['"]/g)].map(item=>item[1]),expr=match[2]
 const prefix=expr.includes("'/assets/components/'")?'assets/components/':expr.includes("'/'+asset")?'':''
 for(const name of names)entries.push({url:prefix?prefix+name:'/'+name,file:prefix+name})
}
const unique=[...new Map(entries.map(item=>[item.file,item])).values()],missing=unique.filter(item=>!fs.existsSync(path.join(root,item.file))),dependencyFiles=unique.filter(item=>item.file.startsWith('node_modules/')),untracked=unique.filter(item=>fs.existsSync(path.join(root,item.file))&&!tracked.has(item.file)&&!item.file.startsWith('node_modules/')),runtime=unique.map(item=>({file:item.file,url:item.url,tracked:tracked.has(item.file)||item.file.startsWith('node_modules/'),exists:fs.existsSync(path.join(root,item.file)),class:item.file.startsWith('node_modules/')?'installed-dependency':/^assets\/(?:parts|components)\//.test(item.file)?'runtime-artwork':'runtime-code'}))
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')),lock=fs.existsSync(path.join(root,'package-lock.json')),result={snapshot:'git-tracked-working-tree',startScript:pkg.scripts?.start||null,packageLock:lock,serverEntries:runtime.length,dependencyFiles:dependencyFiles.map(item=>item.file),runtime,missing:missing.map(item=>item.file),untracked:untracked.map(item=>item.file),status:missing.length||untracked.length||!lock||pkg.scripts?.start!=='node server.js'?'incomplete':'clean-tracked-runtime'}
assert.equal(result.startScript,'node server.js');assert.equal(result.packageLock,true);assert.deepEqual(result.missing,[]);assert.deepEqual(result.untracked,[]);fs.writeFileSync(path.join(root,'browser-release-snapshot.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({status:result.status,serverEntries:result.serverEntries,missing:result.missing,untracked:result.untracked},null,2))

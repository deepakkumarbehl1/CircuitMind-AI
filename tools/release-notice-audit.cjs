// Collect notices from the installed, lockfile-pinned tree. Never copy package code.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process')
const root=path.resolve(__dirname,'..'),out=path.join(root,'third_party','npm-notices')
const lock=JSON.parse(fs.readFileSync(path.join(root,'package-lock.json'),'utf8'))
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
// Platform packages omit the upstream license file. Preserve the matching
// upstream package's notice alongside the platform package metadata.
const companion={
 'node_modules/@esbuild/win32-x64':'node_modules/esbuild/LICENSE.md',
 'node_modules/@resvg/resvg-js-win32-x64-msvc':'node_modules/@resvg/resvg-js/LICENSE',
 'node_modules/@lit-labs/ssr-dom-shim':'node_modules/lit/LICENSE'
}
fs.mkdirSync(out,{recursive:true})
const records=[]
for(const [location,info] of Object.entries(lock.packages)){
 if(!location)continue
 const dir=path.resolve(root,location)
 if(!dir.startsWith(path.join(root,'node_modules')+path.sep))throw Error('Invalid package path')
 const record={location,version:info.version,license:info.license||null,optional:!!info.optional,installed:fs.existsSync(path.join(dir,'package.json')),notices:[]}
 if(record.installed){
  const pkg=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8'))
  if(pkg.version!==info.version)throw Error('Version mismatch '+location)
  const target=location.replace(/^node_modules\//,'').replaceAll('/node_modules/','__').replaceAll('/','__')
  for(const name of fs.readdirSync(dir).filter(n=>/^(license|licence|notice|copying)([._-].*)?$/i.test(n))){
   const source=path.join(dir,name)
   if(!fs.statSync(source).isFile())continue
   const data=fs.readFileSync(source),relative=target+'/'+name
   fs.mkdirSync(path.join(out,target),{recursive:true});fs.writeFileSync(path.join(out,relative),data)
   record.notices.push({file:relative,sha256:hash(data)})
  }
  if(!record.notices.length&&companion[location]){
   const data=fs.readFileSync(path.join(root,companion[location])),relative=target+'/UPSTREAM-LICENSE'
   fs.mkdirSync(path.join(out,target),{recursive:true});fs.writeFileSync(path.join(out,relative),data)
   record.notices.push({file:relative,sha256:hash(data),companionSource:companion[location]})
  }
 }
 records.push(record)
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({scope:'Installed platform notices; other platform optional packages are listed from the lockfile and require notices when distributed.',records},null,2)+'\n')
console.log(JSON.stringify({locked:records.length,installed:records.filter(r=>r.installed).length,installedWithoutNotice:records.filter(r=>r.installed&&!r.notices.length).map(r=>r.location)},null,2))

// Report locations only. Never print credential contents.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const root=path.resolve(__dirname,'..')
const git=(args,options={})=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024,...options})
const patterns=[
 /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
 /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/,
 /\bAKIA[0-9A-Z]{16}\b/,
 /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/
]
const files=git(['ls-files','-z']).split('\0').filter(Boolean),matches=[],sensitivePaths=[]
for(const f of files){
 if(/(^|\/)(\.env(?:\..*)?|id_rsa|id_ed25519|credentials\.json)$|\.(pem|p12|pfx|key)$/i.test(f))sensitivePaths.push(f)
 if(!/\.(js|cjs|mjs|json|md|txt|ya?ml|py|html|css|sh|ps1)$/i.test(f))continue
 const full=path.join(root,f),stat=fs.statSync(full)
 if(stat.size>2*1024*1024)continue
 const text=fs.readFileSync(full,'utf8')
 if(patterns.some(p=>p.test(text)))matches.push(f)
}
let history=null
if(process.argv.includes('--history')){
 const expression='-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|(^|[^A-Za-z0-9_])sk-(proj-)?[A-Za-z0-9_-]{32,}'
 const lines=git(['log','--format=COMMIT %H','--name-only','-G',expression,'HEAD','--','.'],{timeout:180000}).split(/\r?\n/).filter(Boolean)
 history=lines
}
const result={scope:'Tracked text under 2 MiB; history searches all HEAD diffs for high-confidence patterns. Findings require human review.',trackedFiles:files.length,sensitivePaths,matches,history}
console.log(JSON.stringify(result,null,2))
if(matches.length||sensitivePaths.length||history?.length)process.exitCode=1

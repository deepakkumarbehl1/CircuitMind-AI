const path=require('node:path').posix
// Fritzing parts can refer to artwork in core, contrib or obsolete folders.
// Resolve a unique source file; identical copies are safe, conflicting copies
// remain ambiguous and must be reviewed.
function breadboardSource(entries,root,entry,image){
 if(!entry.startsWith(root)||typeof image!=='string'||!/^breadboard\/[^/\\]+\.svg$/i.test(image)||image.includes('..'))return null
 const folder=path.dirname(entry).slice(root.length)
 const direct=entries[root+'svg/'+folder+'/'+image]
 if(direct)return direct
 const names=Object.keys(entries).filter(n=>n.startsWith(root+'svg/')&&n.endsWith('/'+image)).sort()
 if(!names.length)return null
 const first=Buffer.from(entries[names[0]])
 return names.every(n=>first.equals(Buffer.from(entries[n])))?entries[names[0]]:null
}
module.exports={breadboardSource}

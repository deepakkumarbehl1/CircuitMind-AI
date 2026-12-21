// Rebuild pinned board illustrations from their source drawings.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const sharp=require('sharp')
const root=path.resolve(__dirname,'..')
const {layouts}=require('../board-art-layouts')
async function build(){
 for(const [key,l] of Object.entries(layouts)){
  const source=path.join(root,'third_party/espressif-board-layouts',l.file)
  const hash=crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex')
  if(hash!==l.sha256)throw Error('Source checksum mismatch: '+key)
  const [left,top,width,height]=l.crop
  await sharp(source).extract({left,top,width,height}).resize(l.width*2,l.height*2,{fit:'fill'}).png()
   .toFile(path.join(root,'assets/components/espressif-'+key+'-layout.png'))
 }
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
module.exports={build}

// Measure header marks in the pinned manufacturer illustrations.
// These are image coordinates, never PCB fabrication coordinates.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const sharp=require('sharp'),{layouts}=require('../board-art-layouts')
const root=path.resolve(__dirname,'..')
async function measure(layout){
 const file=path.join(root,'third_party/espressif-board-layouts',layout.file)
 if(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==layout.sha256)throw Error('Source hash mismatch')
 const {data,info}=await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const {width,channels}=info,[left,top,w,h]=layout.crop
 const gold=(x,y)=>{const i=(y*width+x)*channels;return data[i]>175&&data[i+1]>115&&data[i+2]<120&&data[i]>data[i+1]}
 return layout.columns.map(column=>{
  const center=Math.round(column*layout.size[0]/layout.preview[0]),seen=new Set(),marks=[]
  for(let y=top;y<top+h;y++)for(let x=center-25;x<=center+25;x++){
   const key=y*width+x
   if(seen.has(key)||!gold(x,y))continue
   const stack=[[x,y]];seen.add(key)
   let minX=x,maxX=x,minY=y,maxY=y
   while(stack.length){
    const [a,b]=stack.pop()
    minX=Math.min(minX,a);maxX=Math.max(maxX,a);minY=Math.min(minY,b);maxY=Math.max(maxY,b)
    for(const [c,d] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
     const k=d*width+c
     if(c<center-25||c>center+25||d<top||d>=top+h||seen.has(k)||!gold(c,d))continue
     seen.add(k);stack.push([c,d])
    }
   }
   if(maxX-minX>=15&&maxX-minX<=24&&maxY-minY>=10&&maxY-minY<=24)
    marks.push([(minX+maxX)/2,(minY+maxY)/2])
  }
  if(marks.length!==layout.rows.length)throw Error('Unexpected header mark count: '+marks.length)
  for(let i=0;i<marks.length;i++){
   const expected=layout.rows[i]*layout.size[1]/layout.preview[1]
   if(Math.abs(marks[i][1]-expected)>5)throw Error('Unexpected header order at '+i)
  }
  return marks
 })
}
if(require.main===module)(async()=>{
 for(const [key,layout] of Object.entries(layouts)){
  const centers=await measure(layout)
  if(process.argv.includes('--print'))console.log(key,JSON.stringify(centers))
  else if(JSON.stringify(centers)!==JSON.stringify(layout.sourceCenters))throw Error('Stored centers differ: '+key)
  else console.log(key,centers.flat().length+' source illustration marks verified')
 }
})().catch(e=>{console.error(e);process.exitCode=1})
module.exports={measure}

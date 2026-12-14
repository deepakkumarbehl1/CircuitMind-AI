const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{create,mapLimit}=require('./import-cache.cjs')
const dir=path.resolve('.review','physical')
test('checkpoint writes are resumable and recover corrupted JSON',async()=>{
 const file=path.join(dir,'cache-regression-checkpoint.json');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(file,'{broken')
 const c=create('cache-regression');c.mark('part-a',{status:'imported'});assert.equal(c.has('part-a'),true);assert.doesNotThrow(()=>JSON.parse(fs.readFileSync(file,'utf8')));fs.rmSync(file,{force:true})
})
test('bounded worker map preserves order',async()=>{let active=0,max=0;const out=await mapLimit([1,2,3,4,5],2,async n=>{active++;max=Math.max(max,active);await new Promise(r=>setTimeout(r,2));active--;return n*2});assert.deepEqual(out,[2,4,6,8,10]);assert.ok(max<=2)})

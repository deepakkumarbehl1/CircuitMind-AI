const test=require('node:test'),assert=require('node:assert/strict'),articles=require('./prebuilt-articles'),prebuilt=require('./prebuilt-studio')

test('every Pre-built project has one complete original learning guide',()=>{
 for(const project of prebuilt.projects){
  const article=articles.get(project.id)
  assert.ok(article,project.id)
  assert.equal(article.id,project.id)
  for(const key of ['intro','parts','pins','steps','code','test','mistakes','safety','sources'])assert.ok(article[key]?.length,project.id+' missing '+key)
  assert.ok(article.sources.every(source=>/^https:\/\//.test(source)),project.id)
 }
})

test('learning guides expose exact project links and primary source URLs',()=>{
 const beginner=articles.all.filter(a=>a.level==='Beginner')
 assert.ok(beginner.length>=3)
 assert.ok(beginner.every(a=>prebuilt.get(a.id)))
 assert.ok(beginner.flatMap(a=>a.sources).some(url=>url.includes('adafruit.com')))
 assert.ok(articles.get('climate').code.includes('Adafruit_BME280'))
})

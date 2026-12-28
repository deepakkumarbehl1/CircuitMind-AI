const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const articles=require('./prebuilt-articles'),ui=fs.readFileSync('prebuilt-studio-ui.js','utf8'),css=fs.readFileSync('prebuilt-studio.css','utf8')

test('beginner guides provide the evidence needed by guided project mode',()=>{
 const beginner=articles.all.filter(article=>article.level==='Beginner')
 assert.ok(beginner.length>=11)
 for(const article of beginner){
  assert.ok(article.parts?.length,article.id)
  assert.ok(article.pins?.length,article.id)
  assert.ok(article.test?.length,article.id)
  assert.ok(article.mistakes?.length,article.id)
 }
})

test('guided project mode persists progress and exposes each learning phase',()=>{
 for(const token of ['Choose parts','Place the parts','Wire named pins','Check the circuit','Try the supported tool','Quick knowledge check','What went wrong?','circuitmind.prebuilt.guide.'])assert.match(ui,new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')))
 assert.match(ui,/localStorage\.setItem/)
 assert.match(ui,/aria-valuenow/)
 assert.match(ui,/state\.auditMessage/)
 assert.match(ui,/CircuitGuard checked the imported project/)
 assert.match(ui,/state\.knowledge===true\|\|state\.knowledge==='passed'/)
})

test('Pre-built learning motion is scoped and reduced-motion safe',()=>{
 assert.match(css,/#Prebuilt[\s\S]*@keyframes prebuiltRise/)
 assert.match(css,/main\[data-route=Prebuilt\] #workspaceSurface\{overflow:auto!important/)
 assert.match(css,/main\[data-route=Prebuilt\] #workspaceViews\{overflow:visible!important/)
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)[\s\S]*prebuilt-article-card/)
})

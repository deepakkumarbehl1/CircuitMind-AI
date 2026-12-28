const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const cp=require('node:child_process')

test('release snapshot exposes only existing tracked runtime files',()=>{
  const root=__dirname
  const output=cp.execFileSync(process.execPath,['tools/release-snapshot-acceptance.cjs'],{cwd:root,encoding:'utf8'})
  const summary=JSON.parse(output)
  assert.equal(summary.status,'clean-tracked-runtime')
  assert.deepEqual(summary.missing,[])
  assert.deepEqual(summary.untracked,[])
  const snapshot=JSON.parse(fs.readFileSync(path.join(root,'browser-release-snapshot.json'),'utf8'))
  assert.equal(snapshot.serverEntries,summary.serverEntries)
  assert.ok(snapshot.runtime.every(item=>item.url.startsWith('/')))
})

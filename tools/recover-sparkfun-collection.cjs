// Recover physical parts inside SparkFun's FZBZ collection using the shared importer.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { loadRows } = require('./import-collections.cjs')
const { importArchive, writeLibrary } = require('./import-physical-archive.cjs')

async function main() {
  const archive = path.resolve(process.argv.slice(2).find(arg => !arg.startsWith('--')) || '.review/physical/Fritzing_Parts-main.zip')
  const bytes = fs.readFileSync(archive)
  const digest = crypto.createHash('sha256').update(bytes).digest('hex')
  const staging = path.resolve('.review/physical/sparkfun-recovery')
  const existing = loadRows('imported-library.js')
  const prior = [
    ...loadRows('coreLibrary.js', 'coreLibrary'),
    ...loadRows('adafruitLibrary.js', 'adafruitLibrary'),
    ...loadRows('kicadPackageLibrary.js', 'kicadPackageLibrary'),
    ...existing
  ]
  const report = await importArchive(bytes, {
    sourceName: 'SparkFun Fritzing Parts',
    sourceUrl: 'https://github.com/sparkfun/Fritzing_Parts',
    license: 'CC BY-SA 4.0',
    revision: 'archive-sha256:' + digest,
    previousRows: prior,
    assetsDir: path.join(staging, 'assets'),
    checkpointDir: path.join(staging, 'checkpoints'),
    cacheName: 'sparkfun-fzbz-v3-' + digest.slice(0, 12)
  })
  const added = report.rows.slice(prior.length)
  fs.mkdirSync(staging, { recursive: true })
  fs.writeFileSync(path.join(staging, 'report.json'), JSON.stringify({
    archiveSha256: digest, entries: report.entries, added: added.length,
    duplicates: report.duplicates, rejected: report.rejected
  }, null, 2))
  if (process.argv.includes('--apply') && added.length) {
    fs.mkdirSync('assets/parts', { recursive: true })
    for (const row of added) {
      for (const extension of ['svg', 'png']) {
        const name = row[6] + '.' + extension
        const source = path.join(staging, 'assets', name)
        const target = path.join('assets/parts', name)
        if (fs.existsSync(source) && !fs.existsSync(target)) fs.copyFileSync(source, target)
      }
    }
    writeLibrary('imported-library.js', [...existing, ...added])
  }
  console.log(JSON.stringify({ entries: report.entries, added: added.length,
    duplicates: report.duplicates.length, rejected: report.rejected.length,
    applied: process.argv.includes('--apply'), archiveSha256: digest }))
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })

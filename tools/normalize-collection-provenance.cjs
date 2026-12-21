// Correct provenance for the two identified local collections.
// The archive hashes and license files are recorded in the verification report.
const { loadRows } = require('./import-collections.cjs')
const { writeLibrary } = require('./import-physical-archive.cjs')
const sources = new Map([
  ['Supplied physical collection Fritzing_Parts-main.zip',
    ['https://github.com/sparkfun/Fritzing_Parts', 'CC BY-SA 4.0']],
  ['Supplied physical collection fritzing_parts-master.zip',
    ['https://github.com/Seeed-Studio/fritzing_parts', 'CC BY-SA 4.0']]
])
const rows = loadRows('imported-library.js')
let changed = 0
for (const row of rows) {
  const source = sources.get(row[3]) || (String(row[2]).startsWith('Fritzing_Parts-main/')&&String(row[15]).startsWith('UNVERIFIED')?['https://github.com/sparkfun/Fritzing_Parts','CC BY-SA 4.0']:null)
  if (!source) continue
  row[3] = source[0]
  row[15] = source[1]
  changed++
}
if (changed) writeLibrary('imported-library.js', rows)
console.log(JSON.stringify({ changed }))

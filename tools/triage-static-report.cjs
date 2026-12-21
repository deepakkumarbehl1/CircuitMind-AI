const fs = require('node:fs')
const path = require('node:path')
const input = process.argv[2]
if (!input) throw Error('Provide the scanner report path')
const lines = fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)
const root = path.resolve(__dirname, '..')
const results = []
for (let i = 0; i < lines.length; i++) {
 const match = lines[i].match(/^CircuitMind-AI\/(.+) \(Line (\d+)\)$/)
 if (!match) continue
 const [, file, number] = match
 const kind = lines[i + 1] || '', message = lines[i + 2] || ''
 const absolute = path.resolve(root, file)
 const safePath = absolute.startsWith(root + path.sep)
 const exists = safePath && fs.existsSync(absolute) && fs.statSync(absolute).isFile()
 const source = exists ? fs.readFileSync(absolute, 'utf8').split(/\r?\n/)[Number(number)-1] || '' : ''
 let disposition = 'manual-review'
 if (file.startsWith('.agents/')) disposition = 'reference-material'
 else if (!exists) disposition = 'missing-or-renamed'
 else if (/Hardcoded local development URL/.test(message)) disposition = file.startsWith('tools/') || /\.md$/.test(file) ? 'test-or-documentation' : 'runtime-url-review'
 else if (/console.log/.test(message)) disposition = file.startsWith('tools/') ? 'tool-output' : 'logging-review'
 else if (/Direct HTML injection/.test(message)) disposition = 'html-flow-review'
 else if (/alt attribute/.test(message)) disposition = 'accessibility-review'
 else if (/TODO/.test(message)) disposition = 'maintenance-review'
 results.push({file,line:Number(number),kind,message,disposition,sourceMatchesSignal: /innerHTML|insertAdjacentHTML/.test(source) && /Direct HTML injection/.test(message)})
}
console.log(JSON.stringify({total:results.length,counts:results.reduce((a,r)=>(a[r.disposition]=(a[r.disposition]||0)+1,a),{}),results},null,2))

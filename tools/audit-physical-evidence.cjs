// Structural evidence only. This does not certify electrical safety or artwork identity.
const fs = require('node:fs')
const path = require('node:path')
const { records } = require('./registry-audit.cjs')
const profiles = require('../electrical-profiles')
const root = path.resolve(__dirname, '..')
const assets = path.join(root, 'assets', 'parts')
const files = new Set(fs.readdirSync(assets))
const issues = [], counts = { source: records.length, svgPresent: 0, pngOnly: 0, noArtwork: 0, validGeometry: 0, uniquePinIds: 0, namedPins: 0, profileKeyMatchedRecords: 0, genericPinLabels: 0, coincidentTerminalPositions: 0, generatedPackageRecords: 0, sourceArtworkRecords: 0 }
const byHash = new Map(), matchedProfiles = new Set(), reviews = new Map()
for (const { file, row } of records) {
  const [key, name, , , , variant, hash, width, height, pins] = row
  const reasons = []
  const generated=row[16]?.kind==='generated-package'||(String(row[5]).endsWith('.kicad_mod')&&/kicad/i.test(String(row[4])))
  if(generated)counts.generatedPackageRecords++;else counts.sourceArtworkRecords++
  const validHash = typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash)
  const svg = validHash && files.has(hash + '.svg')
  const png = validHash && files.has(hash + '.png')
  if (svg) counts.svgPresent++
  else if (png) counts.pngOnly++
  else { counts.noArtwork++; reasons.push('no local artwork') }
  if (validHash&&!generated) {
    if (!byHash.has(hash)) byHash.set(hash, new Set())
    byHash.get(hash).add(String(name).toLowerCase().trim())
  }
  const geometry = Array.isArray(pins) && pins.length > 0 && Number(width) > 0 && Number(height) > 0 &&
    pins.every(p => Array.isArray(p) && Number.isFinite(Number(p[2])) && Number.isFinite(Number(p[3])) &&
      Number(p[2]) >= -0.5 && Number(p[3]) >= -0.5 && Number(p[2]) <= Number(width) + 0.5 && Number(p[3]) <= Number(height) + 0.5)
  if (geometry) counts.validGeometry++
  else reasons.push('terminal geometry missing or outside source bounds')
  const ids = Array.isArray(pins) && pins.length > 0 && pins.every(p => typeof p?.[0] === 'string' && p[0].trim()) && new Set(pins.map(p => p[0])).size === pins.length
  if (ids) counts.uniquePinIds++
  else reasons.push('missing or duplicate terminal IDs')
  const named = Array.isArray(pins) && pins.length > 0 && pins.every(p => typeof p?.[1] === 'string' && p[1].trim())
  if (Array.isArray(pins) && pins.some(p => /^(?:pin|pad|connector)\s*\d+$/i.test(String(p?.[1] || '')))) { counts.genericPinLabels++; reasons.push('generic terminal labels require source review') }
  if (Array.isArray(pins) && new Set(pins.map(p => String(p?.[2]) + ',' + String(p?.[3]))).size !== pins.length) { counts.coincidentTerminalPositions++; reasons.push('coincident terminal positions require mapping review') }
  if (named) counts.namedPins++
  else reasons.push('missing terminal names')
  const electrical = [key, variant].find(id => Object.hasOwn(profiles, id))
  if (electrical) { counts.profileKeyMatchedRecords++; matchedProfiles.add(electrical) }
  const review = { file, key, name, variant, reasons }
  reviews.set(row, review)
  if (reasons.length) issues.push(review)
}
const ambiguousArtworkHashes = [...byHash].filter(([, names]) => names.size > 1).length
let ambiguousArtworkRecords = 0
for (const { row } of records) {
  if ((byHash.get(row[6])?.size || 0) <= 1) continue
  ambiguousArtworkRecords++
  const review = reviews.get(row)
  if (!review.reasons.length) issues.push(review)
  review.reasons.push('artwork shared by different names; identity requires review')
}
const report = { counts, ambiguousArtworkRecords, distinctMatchedProfileKeys: matchedProfiles.size, ambiguousArtworkHashes, issues, limitations: [
  'Structural checks do not establish that artwork depicts the correct product or that terminal names match manufacturer documentation.',
  'Electrical profile key matches are not a complete circuit safety certification.',
  'Bare ICs do not represent complete modules. Source-level electrical and visual review remains necessary.'
] }
const out = process.argv[2] || path.join(root, '.review', 'physical-evidence-audit.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify({ counts, ambiguousArtworkRecords, distinctMatchedProfileKeys: matchedProfiles.size, ambiguousArtworkHashes, issues: issues.length, output: out }, null, 2))

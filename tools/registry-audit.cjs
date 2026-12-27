#!/usr/bin/env node
// Legacy source-tuple audit. Runtime search and placement counts are reported
// separately because the production catalog quarantines and deduplicates rows.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const sources = [
  ['coreLibrary.js', 'coreLibrary', 'Fritzing core'],
  ['adafruitLibrary.js', 'adafruitLibrary', 'Adafruit Fritzing'],
  ['kicadPackageLibrary.js', 'kicadPackageLibrary', 'KiCad packages'],
  ['imported-library.js', 'importedLibrary', 'Local imported archives'],
  ['expandedLibrary.js', 'expandedLibrary', 'expanded library'],
  ['additionalLibrary.js', 'additionalLibrary', 'additional library'],
  ['packageLibrary.js', 'packageLibrary', 'package library']
]
function load(file, variable) {
  const context = {}; vm.createContext(context)
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8') + `;this.value=${variable}`, context, { timeout: 30000 })
  return Array.isArray(context.value) ? context.value : []
}
const records = []
let electricalProfiles = {}
try { electricalProfiles = require(path.join(root, 'electrical-profiles.js')) } catch {}
const sourceReport = []
for (const [file, variable, label] of sources) {
  if (!fs.existsSync(path.join(root, file))) { sourceReport.push({ file, label, available: false, definitions: 0 }); continue }
  const rows = load(file, variable); records.push(...rows.map(row => ({ file, label, row })))
  sourceReport.push({ file, label, available: true, definitions: rows.length })
}
const assetDir = path.join(root, 'assets', 'parts')
const assets = new Set(fs.existsSync(assetDir) ? fs.readdirSync(assetDir) : [])
const validTerminals = r => Array.isArray(r.row[9]) && r.row[9].length > 0 && r.row[9].every(p => Array.isArray(p) && p.length >= 4 && typeof p[0] === 'string' && Number.isFinite(Number(p[2])) && Number.isFinite(Number(p[3])))
const validGraphics = r => typeof r.row[6] === 'string' && /^[a-f0-9]{64}$/.test(r.row[6]) && (assets.has(r.row[6] + '.png') || assets.has(r.row[6] + '.svg'))
const key = r => String(r.row[5] || r.row[1] || r.row[0] || '')
const variants = new Set(records.map(key))
const duplicateGroups = new Map()
for (const r of records) duplicateGroups.set(key(r), (duplicateGroups.get(key(r)) || 0) + 1)
const rejected = records.filter(r => !validTerminals(r)).map(r => ({ id: key(r), reason: 'missing or invalid physical terminal mapping', source: r.file }))
const sourceDetails = sourceReport.map(item => {
  const sourceRows = records.filter(r => r.file === item.file)
  const valid = sourceRows.filter(validTerminals)
  const graphicRows = sourceRows.filter(validGraphics)
  const licenses=[...new Set(sourceRows.map(r=>r.row[15]).filter(Boolean))]
  if(!licenses.length&&sourceRows.length)licenses.push(item.label==='KiCad packages'?'CC BY-SA 4.0 with KiCad exception':'CC BY-SA 3.0')
  return {...item, imported: sourceRows.length, rejected: sourceRows.length-valid.length, physicalGraphics: graphicRows.length, documentedTerminals: valid.reduce((n,r)=>n+r.row[9].length,0), uniqueVariants:new Set(sourceRows.map(key)).size, licenses}
})
const runtimeContext={window:{addEventListener(){}},document:{getElementById(){return null}}}
vm.createContext(runtimeContext)
for(const file of ['pin-agreement-signature.js','coreLibrary.js','adafruitLibrary.js','kicadPackageLibrary.js','imported-library.js','electrical-profiles.js','module-electrical-evidence.js','package-art-evidence.js','package-art-manifest.js','shared-module-art-manifest.js','source-backed-profile-fallback.js','reference-modules.js','catalog.js'])
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),runtimeContext,{filename:file})
const runtime=runtimeContext.window.CircuitMindPhysicalLibrary.stats
const report = {
  generatedAt: new Date().toISOString(),
  sourceDefinitions: records.length,
  successfullyImportedDefinitions: records.length - rejected.length,
  rejectedDefinitions: rejected.length,
  rejectedReasons: rejected,
  searchIndexedDefinitions: records.length - rejected.length,
  searchablePhysicalDefinitions: records.filter(validTerminals).length,
  validPhysicalGraphics: records.filter(validGraphics).length,
  validTerminalMappings: records.filter(validTerminals).length,
  placementEligibleDefinitions: records.filter(r => validTerminals(r) && validGraphics(r)).length,
  electricallyDocumentedDefinitions: runtime.electricallyDocumentedDefinitions,
  runtimeElectricalCoverage:{documentedDefinitions:runtime.electricallyDocumentedDefinitions,distinctPartialProfiles:runtime.distinctDocumentedElectricalProfiles,defaultSearch:runtime.searchIndexedDefinitions},
  legacyTupleElectricalMatches:new Set(records.map(r => key(r)).filter(id => electricalProfiles[id])).size,
  uniqueComponentVariants: variants.size,
  duplicateRecords: records.length - variants.size,
  duplicateKeys: [...duplicateGroups].filter(([, count]) => count > 1).map(([id, count]) => ({ id, count })),
  sourceReport: sourceDetails,
  uniquePhysicalArtwork: new Set(records.map(r => r.row[6]).filter(h => typeof h === 'string' && /^[a-f0-9]{64}$/.test(h))).size,
  limitations: ['Most counts describe raw legacy source tuples. Electrical coverage is calculated from the production registry and remains partial; use audit-studio-registry.cjs for runtime geometry and search counts.', 'Search/placement counts exclude only definitions with unusable terminal mappings.']
}
if (require.main === module) {
  const output = process.argv.includes('--json') ? JSON.stringify(report, null, 2) : [
    `source definitions: ${report.sourceDefinitions}`,
    `imported/search-indexed: ${report.successfullyImportedDefinitions}/${report.searchIndexedDefinitions}`,
    `rejected: ${report.rejectedDefinitions}`,
    `physical graphics: ${report.validPhysicalGraphics}`,
    `terminal mappings: ${report.validTerminalMappings}`,
    `placement eligible: ${report.placementEligibleDefinitions}`,
    `runtime documented definitions: ${report.electricallyDocumentedDefinitions}; distinct partial profiles: ${report.runtimeElectricalCoverage.distinctPartialProfiles}`,
    `unique variants: ${report.uniqueComponentVariants}; duplicates: ${report.duplicateRecords}`
  ].join('\n')
  process.stdout.write(output + '\n')
}
module.exports = { audit: () => report, records }

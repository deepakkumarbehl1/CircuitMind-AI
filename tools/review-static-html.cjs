// Record scoped data-flow review for each original scanner signal.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const triage = require('../competition/STATIC_FINDINGS_TRIAGE.json')
const notes = {
  'architect.js': ['Toolbar uses fixed TYPES constants. Graph rendering escapes node and edge text with escapeHtml and coerces node transforms to numbers.', 'Imported graph coordinates and camera values are not independently fuzz-tested here.'],
  'canvas.js': ['Card and SVG markup uses HardwareArt plus physical registry geometry. Labels are escaped by the artwork helper. Embedded portable definitions are checked for finite geometry and unique pin IDs.', 'This review does not prove safety of every custom registry source or every SVG path.'],
  'editor.js': ['Syntax highlighting escapes code before adding fixed span markup.', 'This is a source review of the highlight path; no exhaustive fuzzing was run.'],
  'enrichment.js': ['Inspector placeholder and upload form use fixed HTML strings. Evidence is rendered through DOM text nodes elsewhere in this module.', 'No exhaustive browser injection test was run for every evidence field.'],
  'universal-canvas.js': ['Toolbar is static. Search results escape identity and manufacturer strings before insertion.', 'The review covers these templates, not arbitrary upstream registry providers.'],
  'studio.js': ['Reviewed templates include fixed workspace controls, theme constants, numeric summaries, escaped lesson and architecture text, and static component cards populated with textContent.', 'Original scan line numbers have drifted. File-level review cannot uniquely map every original signal to a current sink. Stored appearance values and all dynamic paths have not been exhaustively fuzzed.']
}
const results = triage.results.filter(r => r.disposition === 'html-flow-review').map(r => {
  const note = notes[r.file]
  if (!note) throw Error('Missing review for ' + r.file)
  return { file: r.file, originalLine: r.line, classification: 'scoped-source-review', observation: note[0], limitation: note[1] }
})
if (results.length !== 33) throw Error('Expected 33 original HTML signals')
fs.writeFileSync(path.join(root, 'competition', 'STATIC_HTML_FLOW_REVIEW.json'), JSON.stringify({ source: 'STATIC_FINDINGS_TRIAGE.json', reviewScope: 'File-level source review; original scan coordinates retained', results }, null, 2) + '\n')

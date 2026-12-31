#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const modeArg = process.argv.find((arg) => arg.startsWith('--mode='));
const mode = modeArg ? modeArg.slice('--mode='.length) : (process.argv[process.argv.indexOf('--mode') + 1] || 'development');
const validModes = new Set(['development', 'release', 'submission']);
if (!validModes.has(mode)) {
  console.error(`Unknown mode: ${mode}`);
  process.exit(2);
}

const root = path.resolve(__dirname, '..');
const required = [
  'competition/CODEX_EVIDENCE_PACK.md',
  'competition/EVIDENCE_INDEX.md',
  'competition/PROJECT_OVERVIEW.md',
  'competition/DEMO_SCRIPT.md',
  'competition/ORIGINALITY_REPORT.md',
  'competition/KNOWN_LIMITATIONS.md',
  'competition/MODEL_USAGE.md',
  'competition/HUMAN_CONTRIBUTIONS.md',
  'competition/DEVELOPMENT_TIMELINE.md',
  'competition/SUBMISSION_CHECKLIST.md',
  'competition/COMPETITION_REQUIREMENTS.md',
  'competition/THIRD_PARTY_LICENSE_INVENTORY.md',
  'competition/NPM_LICENSE_INVENTORY.md',
  'development/ACCEPTANCE_GATES.md',
  'development/EXTERNAL_BLOCKERS.md',
];
const failures = [];
const warnings = [];
const files = new Map();
for (const rel of required) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) failures.push(`missing required document: ${rel}`);
  else files.set(rel, fs.readFileSync(full, 'utf8'));
}

const master = files.get('competition/CODEX_EVIDENCE_PACK.md') || '';
const index = files.get('competition/EVIDENCE_INDEX.md') || '';
if (!index.includes('CODEX_EVIDENCE_PACK.md')) failures.push('EVIDENCE_INDEX.md does not identify CODEX_EVIDENCE_PACK.md as canonical');
if (fs.existsSync(path.join(root, 'competition/UNIFIED_EVIDENCE_PACK.md'))) failures.push('temporary competing UNIFIED_EVIDENCE_PACK.md still exists');
if (!master.includes('Unified evidence reconciliation')) failures.push('canonical pack lacks unified reconciliation section');

// Resolve repository-relative Markdown links and reject stale local references.
const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;
for (const [rel, text] of files) {
  let match;
  while ((match = linkPattern.exec(text))) {
    const target = match[1].split('#')[0].trim();
    if (!target || /^(https?:|mailto:|#)/i.test(target)) continue;
    const clean = target.replace(/^<|>$/g, '').replaceAll('\\', '/');
    const full = path.resolve(path.dirname(path.join(root, rel)), clean);
    if (!fs.existsSync(full)) {
      if (clean.endsWith('/') || clean.endsWith('/.review/visual')) warnings.push(`referenced external evidence directory is not present in this checkout: ${target}`);
      else failures.push(`broken local link in ${rel}: ${target}`);
    }
  }
}

// Check hashes used as commit/checkpoint references. Scanning every hex-like
// token also mistakes IC order codes and datasheet document numbers for SHAs.
const commitReferences = [...master.matchAll(/\b(?:commit|checkpoint)\s+`?([0-9a-f]{7,40})`?/gi)].map((match) => match[1]);
for (const sha of commitReferences) {
  try { execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { cwd: root, stdio: 'ignore' }); }
  catch { failures.push(`commit reference is not present in Git: ${sha}`); }
}

const checkpoints = [...master.matchAll(/\|\s*`([0-9a-f]{7,40})`\s*\|/gi)].map((m) => m[1].toLowerCase());
const duplicates = checkpoints.filter((sha, i) => checkpoints.indexOf(sha) !== i);
if (duplicates.length) failures.push(`duplicate checkpoint contribution rows: ${[...new Set(duplicates)].join(', ')}`);

const testClaims = [...master.matchAll(/(?:passed|passing)\s+(\d+)\/(\d+)/gi)];
for (const claim of testClaims) if (claim[1] !== claim[2]) failures.push(`inconsistent passing test count: ${claim[0]}`);
if (!/unverified|pending|limitation/i.test(master)) failures.push('canonical pack does not disclose unresolved limitations');
if (!/license|attribution/i.test(files.get('competition/THIRD_PARTY_LICENSE_INVENTORY.md') || '')) failures.push('third-party licensing evidence is absent');
if (!/10\s*MB|10MB/i.test(master + index)) warnings.push('10 MB archive limit is not explicitly recorded in the canonical/index documents');

const unresolved = /unverified|pending|not verified|no submission made|requires.*confirmation/i.test(
  (files.get('competition/SUBMISSION_CHECKLIST.md') || '') + (files.get('competition/KNOWN_LIMITATIONS.md') || '') + master,
);
if (mode !== 'development' && unresolved) failures.push(`${mode} mode: unresolved submission requirements remain; human confirmation is required`);
if (mode === 'development' && unresolved) warnings.push('unresolved submission requirements are documented');

const result = { mode, ok: failures.length === 0, failures, warnings, requiredDocuments: required.length, checkpointRows: checkpoints.length };
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;

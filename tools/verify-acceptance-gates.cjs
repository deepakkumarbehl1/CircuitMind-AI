#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'development', 'ACCEPTANCE_GATES.json'), 'utf8'));
const allowed = new Set(data.statuses || []);
const required = ['id','requirement','source','command','observable','status','result','limitation'];
if (data.schemaVersion !== 1 || !Array.isArray(data.gates) || !allowed.size) throw new Error('invalid acceptance-gates schema');
const ids = new Set();
for (const gate of data.gates) {
  for (const field of required) if (typeof gate[field] !== 'string' || !gate[field].trim()) throw new Error(`${gate.id || '<unknown>'}: missing ${field}`);
  if (ids.has(gate.id)) throw new Error(`duplicate gate id: ${gate.id}`);
  if (!allowed.has(gate.status)) throw new Error(`${gate.id}: invalid status ${gate.status}`);
  ids.add(gate.id);
}
for (const p of ['AGENTS.md','development/ACTIVE_GOAL.md','development/TASK_QUEUE.md','development/REQUIREMENTS_REGISTRY.md','development/EXTERNAL_BLOCKERS.md']) if (!fs.existsSync(path.join(root, p))) throw new Error(`missing canonical record: ${p}`);
console.log(`acceptance gates valid: ${data.gates.length} gates, ${ids.size} unique IDs`);
const stress = spawnSync(process.execPath, ['--test', 'component-stress.test.js', 'correction-engine.test.js', 'startup.test.js'], {
  cwd: root, stdio: 'inherit', timeout: 30000
});
if (stress.error) throw stress.error;
if (stress.status !== 0) process.exitCode = 1;
if (process.argv.includes('--browser-startup') && !process.exitCode) {
  const browser = spawnSync(process.execPath, ['tools/browser-startup-smoke.cjs'], {
    cwd: root, stdio: 'inherit', timeout: 60000
  });
  if (browser.error) throw browser.error;
  if (browser.status !== 0) process.exitCode = 1;
}

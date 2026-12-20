'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const tool = path.join(__dirname, 'validate-evidence.cjs');
const cwd = path.resolve(__dirname, '..');

test('development evidence validation passes while reporting documented warnings', () => {
  const output = execFileSync(process.execPath, [tool, '--mode', 'development'], { cwd, encoding: 'utf8' });
  const result = JSON.parse(output);
  assert.equal(result.ok, true);
  assert.equal(result.failures.length, 0);
  assert.ok(result.requiredDocuments >= 10);
});

test('release validation fails closed when submission requirements remain unresolved', () => {
  assert.throws(
    () => execFileSync(process.execPath, [tool, '--mode', 'release'], { cwd, encoding: 'utf8' }),
    (error) => error.status === 1 && JSON.parse(error.stdout).ok === false,
  );
});

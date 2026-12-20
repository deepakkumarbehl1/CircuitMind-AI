# Engineering Corrections Handoff

This isolated checkpoint is based on `f816fee` on branch `codex/engineering-corrections`.
The successful firmware acceptance evidence remains preserved by reference to checkpoint
`76376ab`; this worktree does not rewrite that acceptance record or rerun unchanged native
toolchain builds.

## Corrected backend contracts

- Firmware controllers resolve through stable platform identities and explicit unsupported results.
- Compiler preflight rejects inaccessible executables or working directories before spawning.
- Simulation reports complete, partial, or unsupported status; connected unmodeled loads are retained as evidence.
- Simulation keeps physically separate ground domains separate and honors explicit model terminal mappings.
- Electrical coverage is never reported as verified when evidence is unknown or absent; the HC-SR04 to ESP32 safety case is covered by regression tests.
- Hardware-advisor procurement entries distinguish manufacturer-required items from engineering recommendations.

## Verification

Command: `node --test firmware.test.js simulation.test.js electrical-safety.test.js hardware-advisor.test.js`

Result: 54 passed, 0 failed. This is focused repository-side verification only; browser acceptance,
physical hardware verification, and unchanged external compilation were not repeated.

## Protected integration surface

No changes were made to `catalog.js`, `canvas.js`, `art.js`, `studio.js`, `glass.css`, or other shared
frontend files. Integrate the backend exports and tests into the performance work only after reviewing
the changed-file list and preserving the parallel worktree changes.

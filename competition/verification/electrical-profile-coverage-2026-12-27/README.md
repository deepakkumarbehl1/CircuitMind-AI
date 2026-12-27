# Electrical profile coverage — 2026-12-27

The current runtime audit reports 117 distinct source-backed electrical profiles across 6,104 searchable physical records. Fifty profiles meet the repository's complete manufacturer-device review gate and 67 remain partial. The 117 records are distinct exact variants. No profile was promoted from unknown data, and the remaining 5,987 records stay in the verification queue.

The 50 fully reviewed records have exact variant identity, source revisions, manufacturer package geometry, documented pin functions and source-backed electrical checks. They include discrete components, analog ICs, logic ICs, regulators, motor-control ICs and motion-control ICs. Fully reviewed profiles still do not certify assembled-board operation, thermal conditions or a user's actual circuit.

## Reproduction

- `node tools/audit-electrical-coverage.cjs`
- `node --test electrical-profile-coverage.test.js`
- `node tools/verify-manufacturer-profiles.cjs`

The coverage report is [coverage.json](coverage.json), with the complete per-record queue in [verification-queue.jsonl](verification-queue.jsonl). Source-backed, partial and fully reviewed counts remain separate.

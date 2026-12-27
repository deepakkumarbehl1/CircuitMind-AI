# Electrical profile coverage — 2026-12-27

The current runtime audit reports 1,211 distinct source-backed electrical profiles across 6,104 searchable physical records. Here, **source-backed** means at least one documented profile field has a traceable HTTPS datasheet reference; it is not a claim that every electrical field was extracted. Fifty-nine profiles meet the repository's complete manufacturer-device review gate and 1,152 remain explicitly **partial**. The 1,211 records are distinct exact variants; duplicate source rows do not inflate the count. The remaining 4,893 physical records have no source-backed electrical profile and stay unverified.

The 59 fully reviewed records have exact variant identity, source revisions, manufacturer package geometry, documented pin functions and source-backed electrical checks. They include discrete components, analog ICs, logic ICs, regulators, motor-control ICs, motion-control ICs, five exact Trinamic TMC2130/TMC2208/TMC5160 package variants, the exact ATMEGA328P-PU PDIP-28 variant and three ATmega328P TQFP-32 order codes. The QFP records use the reusable perimeter geometry verifier and retain the Microchip 200 mW package-dissipation limit as an absolute rating. Fully reviewed profiles still do not certify assembled-board operation, thermal conditions or a user's actual circuit. Partial profiles display their source, exact registry variant, revision when present, checked fields and explicit unknown fields in the Studio inspector; they are never labelled fully verified.

## Reproduction

- `node tools/audit-electrical-coverage.cjs`
- `node --test electrical-profile-coverage.test.js source-backed-profile-fallback.test.js`
- `node tools/verify-manufacturer-profiles.cjs`

The coverage report is [coverage.json](coverage.json), with the complete per-record queue in [verification-queue.jsonl](verification-queue.jsonl). Source-backed, partial and fully reviewed counts remain separate.

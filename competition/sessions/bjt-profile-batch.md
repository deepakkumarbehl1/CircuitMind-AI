# Grouped BJT electrical-profile verification

Checkpoint: pending commit (working on `main`)

## Batch

Two exact, searchable package variants were reviewed against manufacturer documentation in one reusable BJT path:

- `2N4401-AP` — MCC TO-92 formed leads, [MCC datasheet](https://www.mccsemi.com/pdf/Products/2N4401(TO-92).pdf), source-backed emitter/base/collector mapping, 40 V VCEO and 500 mA collector-current limit.
- `BC847C,215` — Nexperia SOT-23, [BC847 series datasheet](https://assets.nexperia.com/documents/data-sheet/BC847_SER.pdf), source-backed emitter/base/collector mapping, 45 V VCEO and 100 mA collector-current limit.

The generic `additionalBjtEvidence` route now accepts these IDs and preserves exact identity, artwork, pad geometry, source host validation and runtime label signatures. No component-specific renderer or wiring path was added.

## Verification

- Focused `node --test device-electrical-evidence.test.js --test-name-pattern="grouped BJT"`: 26 passing, 0 failing (the existing file's complete suite is exercised by the runner).
- Browser harness: `tools/browser-bjt-batch.cjs` passed 2 profiles × 10 manufacturer-review checks, save/reload persistence for both verified profiles, and zero page errors. Evidence is under `.review/bjt-batch`.
- Current audit: 6,104 searchable records; 1,216 source-backed profiles; 129 fully verified profiles (121 device, 8 board); 1,087 partial; 4,888 unverified; 122 profiles with complete manufacturer package pinout matches.

The unverified queue remains explicit; this batch does not claim that every catalog record is electrically certified.

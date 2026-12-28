# Onsemi BJT profile batch 3

Grouped exact-variant verification for 2N4401BU, 2N4401TFR, 2N5551TA and MPSA42.

- Package audit: `node tools/verify-manufacturer-profiles.cjs 2N4401BU 2N4401TFR 2N5551TA MPSA42` — 4/4 passed.
- Browser inspector/save/reload: `CIRCUITMIND_EVIDENCE_DIR=.review/bjt-batch-3 node tools/browser-onsemi-regulator.cjs 2N4401BU 2N4401TFR 2N5551TA MPSA42` — 40/40 checks, persisted and zero page errors.
- Current audit: 6,104 searchable records, 1,214 source-backed variants, 93 fully verified profiles (85 devices, 8 boards), 1,121 partial and 4,890 unverified records.
- Full regression: `node --test --test-concurrency=1` passed 590/590 with zero failures (`.review/bjt-batch-3-full-suite.log`). Acceptance-gate validation reports 124 unique valid gates.

The values are source-backed datasheet limits; actual base drive, gain, SOA, duty cycle, load waveform and thermal rise remain topology-dependent.

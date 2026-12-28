# Onsemi NPN profile batch 4

Grouped exact-variant verification for 2N5088BU, MPSA06, PN2222ABU and PN2222ATF.

- Package audit: `node tools/verify-manufacturer-profiles.cjs 2N5088BU MPSA06 PN2222ABU PN2222ATF` — 4/4 passed.
- Browser inspector/save/reload: `CIRCUITMIND_EVIDENCE_DIR=.review/bjt-batch-4 node tools/browser-onsemi-regulator.cjs 2N5088BU MPSA06 PN2222ABU PN2222ATF` — 40/40 checks, persisted and zero page errors.
- Current audit: 6,104 searchable records, 1,214 source-backed variants, 97 fully verified profiles (89 devices, 8 boards), 1,117 partial and 4,890 unverified records.
- Full regression: `node --test --test-concurrency=1` passed 591/591 with zero failures (`.review/bjt-batch-4-full-suite.log`). Acceptance-gate validation reports 125 unique valid gates.

These are source-backed datasheet limits. Actual base drive, gain, SOA, duty cycle, load waveform and thermal rise remain topology-dependent.

# Onsemi PNP profile batch

Grouped polarity-aware verification for 2N3906TA, 2N3906TFR, 2N4403BU and 2N4403TFR.

- Package audit: `node tools/verify-manufacturer-profiles.cjs 2N3906TA 2N3906TFR 2N4403BU 2N4403TFR` — 4/4 passed.
- Browser inspector/save/reload: `CIRCUITMIND_EVIDENCE_DIR=.review/bjt-pnp node tools/browser-onsemi-regulator.cjs 2N3906TA 2N3906TFR 2N4403BU 2N4403TFR` — 40/40 checks, persisted and zero page errors.
- Current audit: 6,104 searchable records, 1,214 source-backed variants, 101 fully verified profiles (93 devices, 8 boards), 1,113 partial and 4,890 unverified records.
- Regression verification: `node --test --test-concurrency=1` — 592/592 tests passed in 471,995.8137 ms; `node tools/verify-acceptance-gates.cjs` — 126/126 gates valid.

The reusable evidence path now models the PNP polarity explicitly: emitter is the positive terminal and collector is the negative terminal for the documented VEC limit. These are datasheet stress limits, not arbitrary safe operating points.

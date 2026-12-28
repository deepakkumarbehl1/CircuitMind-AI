# Grouped BSS123 and FDV Digital FET Batch

This batch verifies three exact onsemi SOT-23 variants together: BSS123, FDV301N and FDV303N. Their official datasheets bind the exact order codes, Gate/Source/Drain terminals, package geometry, VDS limits, current ratings and documented gate-drive conditions.

Verification:

- `node --test device-electrical-evidence.test.js` — 25/25 passed.
- `$env:CIRCUITMIND_EVIDENCE_DIR='.review/digital-fet-batch'; node tools/browser-digital-fet-batch.cjs` — three inspector journeys, 30 review checks, save/reload persistence and zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed variants; 127 fully verified profiles (119 devices, 8 boards); 1,089 partial; 4,888 unverified.

These records remain conditional on datasheet gate voltage, thermal conditions, duty cycle, SOA and actual circuit topology.

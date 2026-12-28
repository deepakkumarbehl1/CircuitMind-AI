# Grouped onsemi BSS138 and BS170 Manufacturer Batch

The reusable MOSFET evidence path now verifies two more exact order codes together: BSS138 SOT-23-3 and BS170 TO-92-3. Official onsemi datasheets provide the package pin order, VDS, continuous/pulsed current, RDS(on) conditions and thermal reference. The BS170 document is retained as the source for the TO-92 order family and its current revision status.

Verification:

- `node --test device-electrical-evidence.test.js` — 23/23 passed.
- `$env:CIRCUITMIND_EVIDENCE_DIR='.review/onsemi-mosfet-batch'; node tools/browser-onsemi-mosfet-batch.cjs` — two inspector journeys, 20 review checks, save/reload persistence and zero page errors.
- `node tools/audit-electrical-coverage.cjs` — 6,104 searchable records; 1,215 source-backed variants; 123 fully verified profiles (115 devices, 8 boards); 1,092 partial; 4,889 unverified.

The records remain conditional on the datasheet gate voltage, temperature, duty cycle, SOA and the actual assembled board. No generic footprint or unsupported load condition was promoted.

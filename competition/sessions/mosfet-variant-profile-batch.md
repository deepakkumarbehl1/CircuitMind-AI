# Grouped BSS138LT1G and 2N7002K Manufacturer Batch

Two exact SOT-23 variants were added through the reusable MOSFET evidence path: onsemi BSS138LT1G and Vishay Siliconix 2N7002K-T1-E3. Official manufacturer documents bind each order code to Gate/Source/Drain terminals, package geometry, VDS, current and gate-drive conditions.

Verification:

- `node --test device-electrical-evidence.test.js` — 24/24 passed.
- `$env:CIRCUITMIND_EVIDENCE_DIR='.review/mosfet-variant-batch'; node tools/browser-mosfet-variant-batch.cjs` — two inspector journeys, 20 review checks, save/reload persistence and zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed variants; 124 fully verified profiles (116 devices, 8 boards); 1,092 partial; 4,888 unverified.

RDS(on), SOA, switching loss and assembled thermal rise remain conditional on the documented test conditions and actual topology.

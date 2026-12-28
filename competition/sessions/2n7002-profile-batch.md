# Grouped 2N7002 Manufacturer Profile Batch

Checkpoint: pending commit after verification

This grouped batch adds four exact SOT-23 orderable variants through the existing universal MOSFET evidence path:

- onsemi 2N7002 — NDS7002A/D datasheet, 60 V VDS and 115 mA continuous / 800 mA pulsed limits.
- Diodes Incorporated 2N7002-7-F — DS11303 Rev. 40-2, 60 V VDS and 170 mA continuous / 800 mA pulsed limits.
- onsemi 2N7002LT1G — 2N7002L/D datasheet, 60 V VDS and 115 mA continuous / 800 mA pulsed limits.
- Nexperia 2N7002P,215 — 2N7002P datasheet, 60 V VDS and 360 mA continuous / 1.2 A pulsed limits.

All four retain the shared generated SOT-23 artwork with exact Gate/Source/Drain terminal coordinates. The electrical fields remain conditional on documented gate drive, temperature, duty cycle and switching topology; no arbitrary GPIO drive is treated as safe.

Verification:

- `node --test device-electrical-evidence.test.js` — 22/22 passed.
- `$env:CIRCUITMIND_EVIDENCE_DIR='.review/2n7002-batch'; node tools/browser-2n7002-batch.cjs` — four inspector journeys, 40 review checks, save/reload persistence and zero page errors.
- `node tools/audit-electrical-coverage.cjs` — 6,104 searchable records; 1,215 source-backed variants; 121 fully verified profiles (113 devices, 8 boards); 1,094 partial; 4,889 unverified.
- `node tools/verify-acceptance-gates.cjs` — 132 unique valid gates.

Limitations remain explicit: the Nexperia source is a short datasheet and its RDS(on) is curve/condition dependent; none of these records certifies assembled-board thermal rise, SOA or an unmeasured load.

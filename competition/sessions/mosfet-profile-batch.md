# MOSFET manufacturer-profile batch

This batch verifies two exact MOSFET variants using the existing reusable MOSFET evidence path:

| Variant | Package | Source | Key limits |
| --- | --- | --- | --- |
| 2N7000TA | TO-92 | onsemi 2N7000BU/2N7000TA Rev 1 | 60 V VDS, 200 mA continuous, 1 A pulsed, 312.5 °C/W reference |
| BSS138-7-F | SOT-23 | Diodes DS30144 Rev. 25-2 | 50 V VDS, 200 mA continuous, 1 A pulsed, 417 °C/W reference |

Both exact variants expose gate/drain/source roles, package terminal geometry, gate-drive conditions and source-backed stress limits through CircuitGuard. The SOT-23 review intentionally keeps the lead-overlap calculation out of the verified claim because the imported Diodes source does not provide the same independent lead-envelope evidence as the onsemi package drawing.

## Verification

- `node --test device-electrical-evidence.test.js --test-name-pattern='MOSFET|2N7000TA'` — 21/21 passed, including exact identity, pin labels, VDS limits and rejection of variant drift.
- `$env:CIRCUITMIND_EVIDENCE_DIR='.review/mosfet-batch'; node tools/browser-mosfet-batch.cjs` — passed. Both variants were searched, placed, inspected, saved and reloaded with ten review checks each and zero page errors.
- `node tools/audit-electrical-coverage.cjs` — 6,104 searchable records; 1,215 source-backed variants; 109 verified devices; 8 verified boards; 117 fully verified profiles; 1,098 partial; 4,889 unverified.

Actual gate waveform, switching losses, SOA, load transient and assembled-board thermal rise remain topology-dependent and are not claimed as verified.

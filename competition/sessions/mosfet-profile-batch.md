# MOSFET electrical profile batch

Date: 2026-12-14

## Source-backed additions

- 2N7000 TO-92-3 — onsemi 2N7000/D Rev 14: https://www.onsemi.com/download/data-sheet/pdf/2n7000-d.pdf
- FQP30N06L TO-220-3 — onsemi FQP30N06L Rev 7: https://www.onsemi.com/download/data-sheet/pdf/fqp30n06l-d.pdf

Both variants use the universal renderer and wiring engine. The profiles explicitly distinguish documented VDS/current limits from actual gate-drive, SOA, switching-loss and thermal conditions.

## Verification

- `node --check device-electrical-evidence.js` — passed.
- `node tools/verify-manufacturer-profiles.cjs 2N7000 FQP30N06L` — 2 verified; exact artwork hashes and three-terminal linear geometry passed.
- MOSFET focused electrical test — passed.
- Browser harness `tools/browser-onsemi-regulator.cjs 2N7000 FQP30N06L` — persisted true, 20 checks total, zero errors.
- Profiles expose gate/drain/source labels, VDS limits, conditional drain-current guidance, documented RDS(on) context, thermal reference values and gate-network support guidance.

## Updated counts

The live audit now reports 6,104 searchable records, 1,214 source-backed variants, 78 fully verified profiles (70 devices and 8 boards), 1,136 partial profiles and 4,890 unverified records.

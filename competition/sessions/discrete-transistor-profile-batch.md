# Discrete transistor electrical profile batch

Date: 2026-12-14

## Source-backed additions

- 2N2222A TO-18-3 — Central Semiconductor datasheet: https://www.centralsemi.com/PDFs/products/2N2222A.PDF
- BC547BTA TO-92-3 Formed Leads — onsemi BC546/BC547 Rev 12: https://www.onsemi.com/download/data-sheet/pdf/bc546-d.pdf

The universal package validator now supports an asymmetric `three-lead` geometry with independent A-B, A-C and B-C distances. This was required for the actual TO-18 lead arrangement and does not weaken the existing equilateral or linear geometry checks.

## Verification

- `node --check device-electrical-evidence.js` — passed.
- `node tools/verify-manufacturer-profiles.cjs 2N2222A BC547BTA` — 2 verified; exact artwork hashes and three-terminal geometry passed.
- Focused transistor electrical test — passed.
- Browser harness `tools/browser-onsemi-regulator.cjs 2N2222A BC547BTA` — persisted true, 20 checks total, zero errors.
- Profiles bind exact emitter/base/collector labels, VCEO limits, collector-current guidance, thermal reference values and required base/flyback support guidance.

## Updated counts

The live audit now reports 6,104 searchable records, 1,214 source-backed variants, 76 fully verified profiles (68 devices and 8 boards), 1,138 partial profiles and 4,890 unverified records.

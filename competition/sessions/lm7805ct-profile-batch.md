# LM7805CT electrical profile batch

Date: 2026-12-14

## Source-backed addition

- LM7805CT TO-220 — onsemi LM7805CT/D Rev 17: https://www.onsemi.com/download/data-sheet/pdf/lm7805-d.pdf

The exact TO-220-3 variant uses the universal renderer and wiring engine. Its profile separates the documented 7–20 V input context, 5 V nominal output, dropout behavior, current guidance and thermal reference from actual circuit load and cooling.

## Verification

- `node --check device-electrical-evidence.js` — passed.
- `node tools/verify-manufacturer-profiles.cjs LM7805CT` — passed; exact artwork hash and 2.54 mm terminal pitch.
- LM7805CT focused electrical test — passed.
- Browser harness `tools/browser-onsemi-regulator.cjs LM7805CT` — persisted true, 10 checks, zero errors.

## Updated counts

The live audit now reports 6,104 searchable records, 1,214 source-backed variants, 79 fully verified profiles (71 devices and 8 boards), 1,135 partial profiles and 4,890 unverified records.

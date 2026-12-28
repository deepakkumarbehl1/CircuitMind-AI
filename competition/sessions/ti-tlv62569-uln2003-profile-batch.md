# TI TLV62569 and ULN2003AN electrical profile batch

Date: 2026-12-14

## Source-backed additions

- TLV62569DBV SOT23-5 — TI SLVSDG1C, October 2017: https://www.ti.com/lit/ds/symlink/tlv62569.pdf
- ULN2003AN PDIP-16 — TI SLRS027H, November 2017: https://www.ti.com/lit/ds/symlink/uln2003a.pdf

Both records use existing generated package artwork and the universal manufacturer-review path. No component-specific renderer or wiring path was added.

## Verification

- `node --check device-electrical-evidence.js` — passed.
- `node tools/verify-manufacturer-profiles.cjs TLV62569` — 1 verified; five pads; SOT23-5 pitch 0.94998 mm and row spacing 2.60021 mm.
- `node tools/verify-manufacturer-profiles.cjs ULN2003AN` — 1 verified; sixteen pads; PDIP pitch 2.53989 mm and row spacing 7.62005 mm.
- Focused electrical tests for TLV62569 and ULN2003AN — 2 passed.
- Browser harness `tools/browser-onsemi-regulator.cjs TLV62569` — persisted true, 10 checks, zero errors.
- Browser harness `tools/browser-onsemi-regulator.cjs ULN2003AN` — persisted true, 10 checks, zero errors.

## Electrical coverage

- TLV62569: VIN 2.5–5.5 V, 0–2 A conditional output, 6 V pin stress limit, 188.2 °C/W reference θJA, and required inductor/capacitor/feedback support.
- ULN2003AN: IN1–IN7, OUT1–OUT7, GND and COM mapping; 7 V VCC stress limit, 50 V outputs, 500 mA peak channel guidance, 70 °C/W PDIP reference θJA, and inductive-load COM clamp guidance.

## Updated counts

After this batch: 6,104 searchable records; 1,214 source-backed profiles; 1,214 distinct variants; 74 fully verified profiles (66 device profiles and 8 board profiles); 1,140 partial; 4,890 unverified.

These counts distinguish source-backed records from fully verified electrical profiles. They do not certify the remaining queue.

# Grouped Nexperia BJT electrical-profile verification

## Batch

Two exact Nexperia SOT-23 variants were added to the shared BJT evidence route:

- `BC847B,215` — 45 V VCEO, 100 mA collector-current maximum.
- `BC846B,215` — 65 V VCEO, 100 mA collector-current maximum.

Both use the pinned Nexperia BC846/BC847 series datasheet, exact SOT-23 geometry, and the documented Base/Emitter/Collector mapping (pins 1/2/3). The renderer and wiring engine remain generic.

## Verification

- Full `device-electrical-evidence.test.js`: 26/26 passed, including the new grouped-variant assertions.
- Browser harness `tools/browser-bjt-batch.cjs`: 4 profiles × 10 manufacturer-review checks, save/reload persistence, zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed profiles; 131 fully verified profiles (123 device, 8 board); 1,085 partial; 4,888 unverified; 124 complete manufacturer package-pinout matches.

Remaining records stay unverified where exact manufacturer evidence is unavailable or incomplete.

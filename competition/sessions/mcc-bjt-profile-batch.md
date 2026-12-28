# Grouped MCC BJT electrical-profile verification

The shared BJT review path now covers the exact MCC formed-lead variants `2N3904-AP` and `2N3906-AP` using their respective MCC datasheets. The package geometry is exact, the emitter/base/collector labels are source-bound, and the PNP record retains polarity-aware rail handling.

Verification:

- Full `device-electrical-evidence.test.js`: 27/27 passed.
- Browser harness `tools/browser-bjt-batch.cjs`: six BJT profiles, 60 manufacturer-review checks, save/reload persistence and zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed profiles; 132 fully verified profiles (124 device, 8 board); 1,084 partial; 4,888 unverified; 125 complete manufacturer package-pinout matches.

The catalog-wide unverified queue remains explicit and is not treated as certified without exact source evidence.

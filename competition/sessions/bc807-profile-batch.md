# Grouped BC807 PNP electrical-profile verification

The shared BJT evidence route now verifies Nexperia `BC807-40,215`, an exact SOT-23 PNP variant. It binds the manufacturer datasheet, Base/Collector/Emitter mapping, polarity-aware rail direction, 45 V VCEO and 500 mA collector-current guidance.

Verification:

- Full device evidence suite: 30/30 passed.
- Browser harness `tools/browser-bc807-batch.cjs`: 10 manufacturer-review checks, save/reload persistence and zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed profiles; 137 fully verified profiles (129 device, 8 board); 1,079 partial; 4,888 unverified; 130 complete manufacturer package-pinout matches.

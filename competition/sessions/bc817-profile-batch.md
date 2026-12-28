# Grouped BC817 SOT-23 electrical-profile verification

The shared BJT evidence route now verifies three exact BC817 variants together:

- Nexperia `BC817-40,215`
- Micro Commercial Co. `BC817-25-TP`
- onsemi `BC817-25LT1G`

Each record binds its manufacturer datasheet, SOT-23 geometry, Base/Emitter/Collector mapping, 45 V VCEO and 500 mA collector-current limit. No separate renderer or wiring implementation was added.

Verification:

- Full device evidence suite: 29/29 passed.
- Browser harness `tools/browser-bc817-batch.cjs`: 3 profiles × 10 review checks, persistence after reload, zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed profiles; 136 fully verified profiles (128 device, 8 board); 1,080 partial; 4,888 unverified; 129 complete manufacturer package-pinout matches.

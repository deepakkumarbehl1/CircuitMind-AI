# Grouped MMBT2222A electrical-profile verification

The shared BJT evidence route now verifies three exact SOT-23 variants:

- onsemi/Fairchild `MMBT2222A`
- Diodes Incorporated `MMBT2222A-7-F`
- Micro Commercial Co. `MMBT2222A-TP`

Each record binds its manufacturer document, Base/Emitter/Collector mapping, 40 V VCEO, 600 mA collector-current guidance and package geometry.

Verification:

- Full device evidence suite: 31/31 passed.
- Browser harness `tools/browser-mmbt2222-batch.cjs`: 3 profiles × 10 review checks, save/reload persistence and zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed profiles; 140 fully verified profiles (132 device, 8 board); 1,076 partial; 4,888 unverified; 133 complete manufacturer package-pinout matches.

# Central/MCC PNP profile batch

Grouped cross-manufacturer verification for three exact PNP variants:

- `2N2907A` — Central Semiconductor TO-18-3, 60 V / 600 mA limits.
- `2N3906` — Central Semiconductor TO-92-3, 40 V / 200 mA limits.
- `2N4403-AP` — Micro Commercial Co. formed TO-92-3, 40 V / 600 mA limits.

Evidence and verification:

- Package audit: `node tools/verify-manufacturer-profiles.cjs 2N2907A 2N3906 2N4403-AP` — 3/3 passed, including exact terminal geometry.
- Browser inspector/save/reload: `$env:CIRCUITMIND_EVIDENCE_DIR='.review/bjt-pnp-external'; node tools/browser-onsemi-regulator.cjs 2N2907A 2N3906 2N4403-AP` — passed with persistence and zero page errors.
- Focused regression: `node --test --test-name-pattern="PNP package" device-electrical-evidence.test.js` — passed.
- Full regression: `node --test --test-concurrency=1` — 592/592 tests passed in 467,272.4664 ms; `node tools/verify-acceptance-gates.cjs` — 127/127 gates valid.
- Current audit: 6,104 searchable records, 1,214 source-backed variants, 104 fully verified profiles (96 devices, 8 boards), 1,110 partial and 4,890 unverified records.

The reusable review path keeps PNP emitter-to-collector polarity explicit and preserves unknown gain, base-drive, SOA, transient and thermal-rise conditions. Central Semiconductor and Micro Commercial Co. sources remain distinct from onsemi evidence; no supplier listing or generic package was promoted.

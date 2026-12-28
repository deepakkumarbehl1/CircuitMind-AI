# Grouped onsemi PNP TO-92/SOT-23 profile batch

This grouped evidence record covers three exact physical variants added through the shared electrical-evidence path:

| Variant | Package | Source evidence | Physical mapping |
| --- | --- | --- | --- |
| BC32725TA | TO-92-3 formed leads | [onsemi BC327 datasheet](https://www.onsemi.com/download/data-sheet/pdf/bc327-d.pdf), BC327 Rev 12 (October 2021) | Collector 1, base 2, emitter 3; 2.6 mm lead pitch |
| BC557BTA | TO-92-3 formed leads | [onsemi BC556/BC557 datasheet](https://www.onsemi.com/download/data-sheet/pdf/bc556-d.pdf), BC557 Rev 12 (October 2021) | Collector 1, base 2, emitter 3; 2.6 mm lead pitch |
| MMBT3906 | SOT-23-3 | [onsemi 2N3906 datasheet](https://www.onsemi.com/download/data-sheet/pdf/2n3906-d.pdf), Rev 9 (January 2025) | Base 1, collector 2, emitter 3; measured 1.9 mm pitch / 2.1 mm land row |

The profiles retain the documented current and voltage limits (BC32725TA 800 mA / 45 V, BC557BTA 100 mA / 45 V, MMBT3906 200 mA / 40 V) and use polarity-aware emitter-to-collector analysis. The package geometry comes from the pinned artwork signatures and is consumed by the universal renderer; no component-specific renderer was added.

## Verification

- Focused regression: `node --test --test-name-pattern="PNP package" device-electrical-evidence.test.js` — passed (10 exact PNP variants).
- Package audit: `node tools/verify-manufacturer-profiles.cjs BC32725TA BC557BTA MMBT3906` — 3/3 verified, with formed TO-92 and SOT-23 geometry checks.
- Browser acceptance: `$env:CIRCUITMIND_EVIDENCE_DIR='.review/bjt-pnp-onsemi-sot23'; node tools/browser-onsemi-regulator.cjs BC32725TA BC557BTA MMBT3906` — passed with inspector, save/reload and zero-page-error checks.
- Full serialized regression: `node --test --test-concurrency=1` — 592 passed, 0 failed (441,418.9092 ms).

The coverage audit after this batch reports 6,104 searchable records, 1,215 source-backed variants, 107 fully verified profiles (99 devices and 8 boards), 1,108 partial profiles and 4,889 explicitly unverified records. These counts describe source-backed profile coverage, not hardware certification; base drive, gain, SOA, waveform duty cycle and thermal rise remain topology-dependent.

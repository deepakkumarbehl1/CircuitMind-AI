# Grouped MMBT3904 SOT-23 electrical-profile batch

Four exact SOT-23 order codes were verified together through the reusable BJT evidence path:

| Variant | Manufacturer source | Pin mapping | VCEO |
| --- | --- | --- | ---: |
| `MMBT3904` | [onsemi PZT3904-D](https://www.onsemi.com/pub/Collateral/PZT3904-D.pdf) | 1 Base, 2 Emitter, 3 Collector | 40 V |
| `MMBT3904-7-F` | [Diodes DS30036](https://www.diodes.com/assets/Datasheets/ds30036.pdf) | 1 Base, 2 Emitter, 3 Collector | 40 V |
| `MMBT3904-TP` | [MCC MMBT3904](https://www.mccsemi.com/pdf/Products/MMBT3904(SOT-23).pdf) | 1 Base, 2 Emitter, 3 Collector | 40 V |
| `MMBT3904,215` | [Nexperia MMBT3904](https://assets.nexperia.com/documents/data-sheet/MMBT3904.pdf) | 1 Base, 2 Emitter, 3 Collector | 40 V |

The definitions retain the exact generated SOT-23 terminal geometry and source revision. Collector-current guidance is 200 mA maximum under documented conditions; thermal rise, gain, base drive and actual load remain topology-dependent and are not inferred as safe operating points.

Verification:

- `node --test device-electrical-evidence.test.js`: 32/32 passed.
- `tools/browser-mmbt3904-batch.cjs`: four profiles, ten inspector review checks each, save/reload persistence, zero page errors.
- Current audit: 6,104 searchable records; 1,216 source-backed variants; 144 fully verified profiles (136 devices, 8 boards); 1,072 partial; 4,888 unverified; 137 package pinout matches.
- Acceptance gates: `node tools/verify-acceptance-gates.cjs` passed after this batch.

This batch is evidence of documented package/device limits, not a substitute for topology-aware thermal, SOA or assembled-board measurements.

# Fritzing source artwork recovery

The production registry has 6104 default searchable definitions. 5579 match pinned source identity, artwork and terminal signatures; 525 do not. This increases agreement by 184 compared with checkpoint 9cc891ec.

| Kind | Searchable | Source agreement | No agreement |
| --- | ---: | ---: | ---: |
| Complete module | 891 | 803 | 88 |
| Discrete component | 2368 | 2027 | 341 |
| Other physical component | 1177 | 1156 | 21 |
| Bare IC | 1442 | 1384 | 58 |
| Module package | 108 | 108 | 0 |
| Controller | 118 | 101 | 17 |
| Total | 6104 | 5579 | 525 |

Source agreement covers 2739 Fritzing records and 2840 KiCad symbol/footprint records. The pinned index contains 7361 raw matches before registry filtering and deduplication.

## Change

Fritzing part definitions may reference artwork in another source folder. The replay now resolves a unique matching artwork across folders, or identical copies, while rejecting conflicting copies. Display-disambiguated variants can match only their original identity with the same artwork and pin signature. This repairs source evidence, without inventing pin positions or changing the renderer.

## Unmatched records

- ambiguous-source-artwork: 363
- source-review-required: 67
- source-backed-illustration: 58
- source-package-adapter: 29
- source-shared-module-artwork: 4
- source-backed-physical-artwork: 3
- illustrated-provisional: 1

These categories describe artwork status, not verified hardware. Inspectors retain explicit uncertainty. Source agreement does not certify electrical ratings, actual assembled hardware or full simulation.

## Dense pin-map readability

Interior rows on display modules now route labels toward the top and bottom of the map. The terminal coordinates remain unchanged. The [updated browser capture](../verification/visual-usability/production-followup/active-low-pin-map.png) shows the result for OLED_0.66in. This is a KiCad package projection, not a photograph of an assembled module.

## Verification

- Full `node --test`: 415 passed, 0 failed.
- `node tools/browser-pin-agreement.cjs`: production browser journey over loopback HTTP passed with no errors; it audits the full default searchable registry and samples six categories for inspector interaction.
- [Browser results](../verification/visual-usability/production-followup/source-pin-browser.json) and [per-record results](../verification/visual-usability/production-followup/source-pin-records.jsonl).
- The source replay uses pinned local archives. Hardware-level verification remains limited to the separately documented manufacturer evidence.

The acceptance validator passed 40 gates and 41 focused checks. The pin-map regression covers dense interior rows and unchanged terminal coordinates.

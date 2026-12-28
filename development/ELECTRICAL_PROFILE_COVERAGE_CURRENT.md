# Current electrical profile coverage

This is the canonical live coverage summary. Older session reports remain historical evidence and must not be interpreted as current totals.

Generated from the current main checkout with:

```text
node tools/audit-electrical-coverage.cjs
```

Current measured counts:

| Measure | Count |
| --- | ---: |
| Searchable physical records | 6,104 |
| Source-backed exact variants | 1,211 |
| Fully verified manufacturer-device profiles | 59 |
| Fully verified manufacturer-board profiles | 8 |
| Fully verified profiles (device + board) | 67 |
| Partial source-backed profiles | 1,144 |
| Unverified records | 4,893 |

“Source-backed” means at least one profile field has a traceable HTTPS source. “Fully verified” additionally requires exact identity and revision, complete documented checks, manufacturer evidence, matching pin signatures and physical package or PCB proof. The eight board profiles are exact Adafruit breakout variants with pinned PCB revisions and terminal geometry; their IC absolute limits, total board current and thermal behavior remain explicitly unknown where the source does not publish them. Unknown fields remain unknown; no supplier listing or generic footprint is promoted to verified status.

The older counts of 3, 37, 54 or 59 partial profiles in dated session records are preserved historical snapshots. They are not contradictory runtime results; they were produced before the current merged registry and manufacturer-review queue.

The complete current queue is generated in `.review/electrical-coverage-current/` (ignored runtime evidence). The committed reproducible baseline is [`competition/verification/electrical-profile-coverage-2026-12-27/coverage.json`](../competition/verification/electrical-profile-coverage-2026-12-27/coverage.json).

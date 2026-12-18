# Content-Based Local Library Expansion

This checkpoint continues from `0493c89` in the isolated engineering-corrections worktree.
The existing bounded importer was extended to inspect nested ZIP collections and the existing
collection runner now discovers local inputs from component content rather than archive names alone.
No network retrieval or dependency installation was used.

## Measured import

- Baseline imported-library rows: 2,259
- Discovered unique local collections: 11
- Candidate physical definitions inspected: 13,806
- Net-new imported rows: 5,551
- Final imported-library rows: 7,810
- Duplicate identities rejected during import: 6,968
- Rejected definitions: 1,290
- Final registry source definitions: 10,126
- Final deduplicated Studio-search variants: 8,732
- Valid physical artworks: 8,125 unique artwork hashes
- Valid terminal mappings / placement-eligible registry records: 10,126 source records
- Documented terminal entries in the local imported library: 116,095

The importer report with per-source entries, rejected reasons and duplicate reasons is retained at
`.review/physical/content-discovery-import-report.json` in the worktree (ignored local evidence,
2,111,642 bytes). Its source rows preserve the supplied archive path, detected source description,
revision when available, and license state. Records whose exact redistribution terms were not
present in inspected metadata remain marked `UNVERIFIED: source license not detected`.

## Source-wise contribution

| Content-detected collection | Candidates | Net new | Rejected | Duplicates |
| --- | ---: | ---: | ---: | ---: |
| Adafruit / Fritzing / Arduino | 1,073 | 0 | 74 | 999 |
| KiCad (Alternate collection) | 11,274 | 5,550 | 179 | 5,547 |
| DigiKey KiCad | 936 | 0 | 936 | 0 |
| DigiKey partner KiCad | 48 | 0 | 48 | 0 |
| Fritzing / DFRobot | 1 | 0 | 1 | 0 |
| Fritzing / Arduino | 62 | 0 | 6 | 56 |
| Fritzing collection | 21 | 0 | 0 | 21 |
| Fritzing / Arduino | 7 | 0 | 0 | 7 |
| SparkFun-containing Fritzing collection | 310 | 1 | 22 | 288 |
| Seeed Studio-containing Fritzing collection | 59 | 0 | 23 | 36 |
| Fritzing / Arduino | 15 | 0 | 1 | 14 |

Names above are content classifications, not filename-only assumptions. The supplied archives did
not contain standalone clean SparkFun or Seeed-only manifests; their contributions are therefore
reported under the combined collections that actually contained those identifiers.

## Verification and limitation

`node --test tools/catalog.test.cjs tools/import-physical-archive.test.cjs tools/import-collections.test.cjs tools/import-cache.test.cjs tools/sources.test.cjs` passed 14/14. The catalog contract confirms searchable, physical-artwork-backed, terminal-mapped and placement-eligible records, with deterministic variant deduplication.

The handler-routed Chromium registry smoke could not complete in this isolated checkout because its
server dependency path `/fflate.js` requires `node_modules/fflate`, which is intentionally not copied
into the worktree. This does not claim browser acceptance; the existing main-thread browser evidence
remains preserved and no runtime/frontend file was changed here.

# Diodes Incorporated 1N4007-T manufacturer profile batch

This batch follows checkpoint `9b23b97f` and verifies one exact order code in a new component category. The [Diodes Incorporated 1N4007 datasheet, DS28002 Rev. 11-3](https://www.diodes.com/datasheet/download/1N4007.pdf) identifies `1N4007-T` in DO-41, cathode band polarity, a 1000 V DC blocking and repetitive reverse rating, 700 V RMS reverse rating, and a 1 A average forward rating conditional on lead and ambient temperature. The datasheet calls for 20% current derating with capacitive loads. Its 30 A surge rating is nonrepetitive and limited to a single 8.3 ms half sine wave. The datasheet marks this family **not recommended for new designs**. Verification of an existing component is not a purchasing recommendation.

The importer supplies a generated package projection, not an exact photograph of a formed diode. The artwork SHA-256 is `65d464efb48ebf6c70959a56779401e5e4a91d92f421708749abd403689daf06`. The two physical terminals are 9.1998875 mm apart in the footprint projection and map to the manufacturer's anode and cathode. The actual lead forming, cooling, reverse recovery and circuit waveform remain project-dependent.

Verification:

- `node tools/verify-manufacturer-profiles.cjs 1N4007-T`: one exact variant passed artwork, terminal and geometry checks.
- `node --test --test-name-pattern=1N4007-T device-electrical-evidence.test.js`: one focused test passed, including variant and geometry drift rejection, 1000 V reverse and 1 A forward boundary checks, and CircuitGuard reassessment after correction.
- `CIRCUITMIND_EVIDENCE_DIR=.review/diodes-rectifier-batch node tools/browser-onsemi-regulator.cjs 1N4007-T`: Chrome searched, placed, inspected and saved the rectifier; its verified evidence persisted after reload with ten review checks and zero page errors. The screenshot and machine report are in the ignored local `.review/diodes-rectifier-batch/` folder.
- `node tools/audit-electrical-coverage.cjs`: 6,104 searchable records; 1,213 source-backed exact variants; 63 fully verified device profiles; 8 fully verified board profiles; 1,142 partial profiles; 4,891 unverified records.
- `node --test --test-concurrency=1`: 580/580 tests passed, zero failures, 484.3 seconds; ignored local log `.review/diodes-rectifier-batch/full-suite.log`.
- `node tools/verify-acceptance-gates.cjs`: 113 unique gate records valid and 41 behavioral checks passed.
- Visual inspection revealed that the inspector identity card said the revision was unknown despite the completed manufacturer review. `studio.js` now shows the reviewed revision; the Chrome journey asserted the corrected text and the refreshed screenshot confirms it.

The broader manufacturer-verification Goal remains open. This batch does not certify a fabricated circuit or resolve the five previously partial Adafruit board physical-position mappings.

# Visual and wiring verification

This evidence was produced on `codex/visual-usability` from working changes based on `c8696309`. The commit containing this report records those changes. No changes were pushed.

## Registry-wide check

The browser loaded the production registry and tested SVG placement, screen-space terminal hit detection, shared netlist connections and rendered wire geometry for each searchable definition. Image requests were disabled during this exhaustive geometry check. Real pointer interaction and artwork loading were tested separately.

| Result | Count |
| --- | ---: |
| Searchable including templates | 11,644 |
| Device/component records | 6,092 |
| Passed eligible terminal geometry | 6,049 |
| Coincident-terminal records needing inspector selection | 43 |
| Generic footprint templates excluded | 5,552 |
| Eligible terminals connected in geometry audit | 95,600 / 95,821 |
| Locked terminals excluded from eligible count | 1,452 |
| Records with only numeric terminal names | 1,090 |
| Records with missing/unknown terminal names | 4 |
| Records with source-backed electrical fields | 6 |

The [per-record results](registry/records.jsonl), [browser summary](registry/summary.json) and [category and label audit](registry/category-summary.json) retain exceptions. Category groups use registry metadata and name heuristics. A passing geometry check does not certify a manufacturer's pinout or electrical behavior. The 43 exceptions include coincident source pads; the [inspector interaction test](../../../../tools/browser-coincident-terminals.cjs) exercises explicit selection on a representative record. Locked terminals are not counted as wireable.

## Visual and interaction evidence

- [Studio captures](studio/) show empty Studio, XL6009 search and placement, a seven-component canvas, controller inspection, the full pin map, Firmware Studio and grouped CircuitGuard findings.
- [Artwork captures](artwork/) cover XL6009, SSD1306, OLED, LED matrix, MAX7219, ESP32-S3/P4/C3, HC-SR04 and a resistor. The report distinguishes complete modules, controllers, illustrations and bare ICs. ESP32-P4 was a bare IC in this journey.
- The real-pointer resistor journey passed 12 of 12 matching two-terminal records. Its screenshot and per-record results are in [Studio evidence](studio/).
- IDE and release journeys passed in Chromium at desktop viewport sizes. Fit, zoom, wiring, deletion, undo, redo, pin location and the expanded pin map passed in the Studio journey.
- The [virtual lab report](browser-virtual-lab.json) covers the existing numerical models and instrument controls. A real library resistor was tested with explicitly supplied resistance in the DC solver. Unmodeled modules remain partial or unsupported. No full-board simulation is implied.
- All 176 original findings have individual dispositions in `competition/STATIC_FINDINGS_TRIAGE.json`. The 33 HTML-flow findings have scoped observations and limitations in `competition/STATIC_HTML_FLOW_REVIEW.json`. Their tests check coverage of the recorded dispositions.

## Requested source libraries

Eight requested source families were reviewed. See the existing [import reports](../imports/) for pinned revisions and detailed rejection reasons.

| Source | Outcome |
| --- | --- |
| Seeed Studio | 7 added, 62 duplicates, 9 rejected |
| GreenShoeGarage | 6 added, 1 duplicate, 1 rejected |
| OgreTransporter | 4 added, 4 duplicates |
| MatsRobot | 14 duplicates, 1 rejected, 0 added |
| Wokwi | 46 source-backed illustrations exported separately; 5 candidates rejected |
| SparkFun KiCad | 669 accepted by mapping review, 0 newly added in replay, 139 rejected |
| DFRobot | No explicit redistribution license found in the supplied archive; not imported |
| Soldered Electronics | README describes files as open-source and requests attribution, but gives no specific license terms; not redistributed pending clarification |

The counts above describe source replays and are not additive to the current registry. Generic package drawings, shared artwork and illustrations are not exact manufacturer board photography. Artwork and pin mappings still require source review where marked. The 10,000 fully verified module target remains unmet.

## Reproduction

Run `node tools/browser-registry-wiring-audit.cjs` followed by `node tools/summarize-registry-wiring.cjs` to regenerate the registry reports under `.review/registry-wiring`. Run `node tools/browser-final-visual.cjs`, `node tools/browser-artwork-final.cjs`, `node tools/browser-resistor-wiring.cjs`, `node tools/browser-coincident-terminals.cjs`, `node tools/browser-ide-acceptance.cjs`, `node tools/browser-release-acceptance.cjs` and `node tools/browser-virtual-lab.cjs` for the browser journeys. Chrome and Playwright are required. Run `node --test` and `node tools/verify-acceptance-gates.cjs` for regression checks.

The final local regression run passed 384 tests and 41 focused checks. Full manufacturer validation of every terminal and simulation of every physical module remain outstanding.

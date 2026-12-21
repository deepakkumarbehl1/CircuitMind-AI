# Production visual and wiring verification

Base checkpoint `203b137b` plus the changes recorded with this report. Screenshots are from Chromium running the production application. This is not full manufacturer certification.

## Results

- The static reconciliation accounts for 176 individual dispositions and 33 scoped HTML reviews. Historical triage records nine original scan locations as matching. The HTML reviews retain their stated data-flow limitations.
- The registry audit contains 11,656 rows, including 6,104 physical records. Of these, 6,061 pass the recorded geometry checks and 43 remain unverified. Category totals reconcile with the per-record file. 5,774 have source pin agreement, while four records have 52 manufacturer-position matches. The source audit lists 5,555 unknown pin names. These counts do not certify the complete electrical behavior.
- [Production screenshots](.) include empty Studio, XL6009 search and placement, seven components, selected controller, Firmware Studio and grouped findings. Browser checks exercised fit, zoom, wiring, deletion, undo and redo.
- [Module journeys](modules/report.json) cover XL6009, OLED, LED matrix, ESP32 and HC-SR04, including physical-coordinate comparison, mouse wiring and reload. XL6009 uses a provisional illustration. Source artwork and matching coordinates for the other records do not prove exact manufacturer hardware revisions.
- [IDE](ide/browser-ide-acceptance.json) and [release](release/browser-release-acceptance.json) journeys exercise the production interface. Release uses the server request handler and tests five viewport sizes. A tablet toolbar offset was found and fixed. The added hit test checks actual pointer reachability before rotation.
- [VL53L0X guidance](../vl53-shutdown-guidance/report.json) covers manufacturer-linked shutdown and data-ready guidance. A wired, declared 5.1 V shutdown scenario produces a visible review finding. Missing or inconsistent return evidence remains unknown. The 3–5 V guidance is not an absolute rating.

## Libraries and limits

The [library integration report](../../../REQUESTED_LIBRARY_INTEGRATION.md) records the eight requested sources. Seeed, GreenShoeGarage, OgreTransporter, Wokwi and SparkFun KiCad added records. MatsRobot added no unique records. DFRobot and e-radionica remain excluded pending clear redistribution terms. Generated KiCad packages and provisional illustrations are not verified full modules.

Full manufacturer verification remains open. The current 35 source-backed electrical profiles are partial and zero profiles meet the complete verification standard. Do not interpret geometry passes or browser journeys as electrical approval. See [the active goal](../../../../development/ACTIVE_GOAL.md) for the ongoing work.

## Reproduction

Run `node --test`, `node tools/verify-acceptance-gates.cjs`, `node tools/browser-final-visual.cjs`, `node tools/browser-goal-modules.cjs`, `node tools/browser-ide-acceptance.cjs`, `node tools/browser-release-acceptance.cjs`, and `node tools/browser-sensor-die-limits.cjs`. Set `CIRCUITMIND_EVIDENCE_DIR` to an existing output directory to keep generated artifacts separate. Chrome and the installed Playwright dependencies are required.

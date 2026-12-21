# Component and production verification follow-up

This follow-up preserves the approved production design and adds source-label and dense-header improvements. The earlier [production review](../approved-production/README.md) remains historical evidence. No changes were published.

## What was corrected

Three Fritzing records were withheld because source pin names contained trailing spaces. Replaying the pinned source archives confirmed the same artwork, connector IDs and coordinates, with only whitespace differences in names. The exact variant and artwork hashes gate the repairs. The source audit verifies all three repairs on replay. Other unresolved reviews remain withheld.

The source replay now checks 4,336 Fritzing records with matching artwork and trimmed pin names and coordinates. It records 274 unmatched records and 228 candidate parse exceptions. These are source comparisons, not manufacturer certification. The source declares buses for 711 records. The registry applies 704 unambiguous definitions with 5,472 groups; seven remain withheld. Two newly recovered declarations are included.

Dense headers now reveal individual names while zoomed in where space permits. Fit All keeps dense labels quiet. The full pin map remains available for all terminals, including coincident pads. Physical coordinates stay unchanged. The browser test verified 150 labels at zoom on a breadboard, plus source bus continuity and reload.

## Library coverage

The production registry indexes 11,656 records, including 5,552 opt-in generic footprint templates. The default list has 6,104 component variants: 892 classified complete modules, 118 controllers, 1,448 bare ICs, 100 module packages, 2,369 discrete components and 1,177 other physical components. Classification is not manufacturer certification.

There are 5,674 default entries with usable graphics, including 2,742 source artwork records, 58 source illustrations, four shared module views, 29 package adapters and 2,840 generated package views. One additional local illustration is provisional. Graphics are not necessarily exact photographs or certified board pinouts. 363 ambiguous artwork records remain quarantined. Four definitions have manufacturer PCB position evidence and six have documented electrical fields. Full electrical verification and the 10,000 verified-component target remain unachieved.

## Exhaustive canvas geometry

The [per-record results](canvas/records.jsonl), [summary](canvas/summary.json) and [category breakdown](canvas/category-summary.json) use production SVG placement, screen hit testing and the shared connection renderer. Images were disabled for this pass. Locked pins and coincident positions are handled separately. This is software geometry validation, not a physical pinout certification.

| Category | Records | Passed | Failed | Unverified |
| --- | ---: | ---: | ---: | ---: |
| Resistors | 33 | 33 | 0 | 0 |
| Capacitors | 67 | 67 | 0 | 0 |
| Transistors | 42 | 42 | 0 | 0 |
| Diodes | 37 | 37 | 0 | 0 |
| LEDs | 145 | 145 | 0 | 0 |
| Sensors | 362 | 362 | 0 | 0 |
| Displays and matrices | 214 | 214 | 0 | 0 |
| Controllers | 118 | 118 | 0 | 0 |
| Other modules | 604 | 602 | 0 | 2 |
| Other bare ICs | 1,328 | 1,292 | 0 | 36 |
| Other components | 3,156 | 3,151 | 0 | 5 |

The category rows above must use the same classification as the recorded summary. Overall, 6,061 of 6,104 component records passed and 43 require explicit selection of coincident terminals. The 5,552 generic templates were excluded. Of 95,857 eligible terminal attempts, 95,636 connected; 1,452 locked pins were excluded. Category labels are heuristic; use the linked breakdown for exact counts.

Ten repository URLs plus one manual reference appear in the default registry. Of the eight requested collections, Seeed, GreenShoeGarage, OgreTransporter, Wokwi and SparkFun contributed records. MatsRobot yielded no new identities. DFRobot and Soldered Electronics remain excluded pending clear redistribution terms. See the [library inventory](../../../REQUESTED_LIBRARY_INTEGRATION.md) for revisions and counts.

## Browser and regression evidence

The [Studio screenshots](studio/) cover empty Studio, XL6009 search and placement, seven components, controller inspection, Firmware Studio and grouped findings. The [artwork screenshots](artwork/) and [report](artwork/report.json) cover XL6009, OLED/SSD1306, LED matrix, ESP32 variants, HC-SR04 and a resistor. ESP32-P4 is a bare IC in this registry; no verified complete P4 board is implied. The XL6009 reference module is an illustrative, provisional view.

The IDE, release and virtual lab browser journeys passed. [Label repairs](label-browser.json) were tested with actual mouse wires and reload for all three repaired records. [Passive wiring](passive-wiring/report.json) passed 84 of 84 searchable resistor/capacitor records selected by name or category, including nine multi-terminal records and 191 individual terminal connections. Browser checks use software models and cannot establish physical hardware correctness.

The existing [P4 board illustration](p4-board-placement.png) is available in Studio alongside the bare IC. Its 40 J1 labels were compared with the [Espressif guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html). Optional NC signals stay locked. The illustration's physical coordinates remain unverified and the UI says so. The [mixed simulation](module-simulation.json) placed five real module definitions and confirmed the simulator reports partial coverage. Only the explicitly configured resistor and test supply were solved. No module behavior was invented.

The final regression run passed 397 tests and the acceptance validator passed 38 gates with 41 focused checks.

All 176 static findings have individual dispositions and all 33 HTML signals have scoped observations or explicit limitations. The scanner was not rerun. See [triage](../../../STATIC_FINDINGS_TRIAGE.json) and [HTML flow review](../../../STATIC_HTML_FLOW_REVIEW.json). These records do not establish complete injection safety.

## Reproduce

Run `node tools/browser-registry-wiring-audit.cjs` and `node tools/summarize-registry-wiring.cjs` for the full canvas geometry check. Image requests are disabled in that audit; real mouse and image loading are tested separately. Run `node tools/browser-passive-wiring.cjs`, `node tools/browser-source-label-repairs.cjs`, `node tools/browser-source-buses.cjs`, `node tools/browser-board-reference.cjs`, `node tools/browser-module-simulation.cjs`, `node tools/browser-final-visual.cjs` and `node tools/browser-artwork-final.cjs` for interaction and visual checks. Chrome and Playwright are required.

Run `node --test` and `node tools/verify-acceptance-gates.cjs` for regression and acceptance checks. The source replay requires the hash-pinned archives listed in `tools/audit-source-artwork.cjs` and runs with `node tools/audit-source-artwork.cjs <archive-folder> <report-path>`. The archives are not required for normal website use.

## Coincident terminal follow-up

The [pointer report](coincident-wiring.json) verifies explicit inspector selection for all 45 coincident-terminal records: 221 independent connections and four reserved terminals disabled. Run `node tools/browser-coincident-wiring.cjs`. This verifies software connections, not hardware pinouts. Full regression passed 416 tests and 41 acceptance gates.

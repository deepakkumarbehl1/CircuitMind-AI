# Circuit Studio verification report

## Production browser results

The [IDE journey](browser-ide-acceptance.json) and [release journey](browser-release-acceptance.json) passed. Release covered seven workspaces at 1920, 1366, 1024, 768 and 390 pixels. The [production captures](production/evidence.json) include empty Studio, XL6009 search and placement, seven components, a selected controller, firmware and grouped findings.

The selected-wire state is now exposed correctly. Selected individual modules show all source-defined pin labels with leaders anchored at their physical terminals. Horizontal headers spread labels in physical order. Read-only Home and Review previews no longer show the canvas interaction targets. Multi-component overview labels can still be omitted to avoid collisions, and dense packages retain the full inspector pin map.

## Registry wiring

The [per-record audit](registry/records.jsonl) used production SVG transforms, hit testing and connection logic with image downloads disabled. Category names use the audit's name heuristics. This is separate from actual mouse journeys.

| Category | Records | Passed | Failed | Unverified |
| --- | ---: | ---: | ---: | ---: |
| Sensors | 362 | 362 | 0 | 0 |
| Other components | 4,487 | 4,446 | 0 | 41 |
| Other modules | 613 | 611 | 0 | 2 |
| LEDs | 140 | 140 | 0 | 0 |
| Displays and matrices | 214 | 214 | 0 | 0 |
| Resistors | 33 | 33 | 0 | 0 |
| Controllers | 118 | 118 | 0 | 0 |
| Diodes | 28 | 28 | 0 | 0 |
| Transistors | 42 | 42 | 0 | 0 |
| Capacitors | 67 | 67 | 0 | 0 |
| Generic footprint templates | 5,552 | 0 | 0 | 5,552 |
| **Total** | **11,656** | **6,061** | **0** | **5,595** |

The 5,552 generic templates are excluded from device wiring. The other 43 unverified records have coincident terminals requiring explicit selection. Earlier [passive pointer evidence](../goal-verification/passives/passive-transistor-pointer.json) covers real mouse clicks on 33 resistor, 67 capacitor and 42 transistor records.

## Artwork and electrical evidence

The [image audit](../shared-illustrations/render-audit/report.json) decoded 3,635 distinct displayed images. Of 6,104 searchable physical records, 5,869 load an image and 235 use a labelled fallback. Generated packages and shared drawings are not necessarily exact assembled boards. The [source-pin audit](../shared-illustrations/pin-agreement/source-pin-browser.json) found 5,774 source agreements and 330 unmatched records. Source agreement is not manufacturer certification. Four boards have 52 manufacturer-position-matched header terminals; six additional port positions remain unverified. The source audit records 5,555 unknown-name identifiers.

The [five named module journeys](modules/report.json) verify search, image loading, placement, source coordinates, label leaders, a mouse-created connection and reload. Screenshots and full pin maps are in [modules](modules). XL6009 Flying Fish is a provisional illustration, distinct from the bare XL6009 IC. OLED and LED matrix results use source drawings. ESP32 and HC-SR04 use the selected source variants. These checks do not establish manufacturer accuracy for every board.

There are 32 partial electrical profiles and zero fully verified electrical profiles. [Supply-rail evidence](../rail-evidence/README.md) explains the distinction. [Pulse echo](pulse-echo/report.json), [board passives](board-passives/report.json) and [ADC probe](adc-probe/report.json) passed supported simulations. Full active-module simulation is unavailable across the whole library.

## Libraries

The [pinned source review](../../../REQUESTED_LIBRARY_INTEGRATION.md) records eight requested collections. Seeed, GreenShoeGarage, OgreTransporter, Wokwi and SparkFun KiCad contributed records. MatsRobot had no new identities. DFRobot and e-radionica remain excluded pending clear redistribution terms. SparkFun Fritzing also contributed seven records. The review additionally records Alternate KiCad and two Digi-Key collections. Fritzing core, Adafruit and Espressif reference sources are separately tracked. Imported definitions are not necessarily unique commercial products or complete modules.

## Static findings

The [triage](../../../STATIC_FINDINGS_TRIAGE.json) contains 176 distinct classified locations. The [HTML review](../../../STATIC_HTML_FLOW_REVIEW.json) covers all 33 HTML signals with observations and explicit limitations. This is scoped source review, not proof of complete runtime data-flow safety. [Reconciliation](reconciliation.json) checks counts against per-record evidence.

## Reproduction and limitations

From the repository root run npm ci, node --test, node tools/verify-acceptance-gates.cjs and node tools/summarize-current-visual-goal.cjs. Browser checks require Chrome and Playwright. Run node tools/browser-ide-acceptance.cjs, node tools/browser-release-acceptance.cjs, node tools/browser-final-visual.cjs, node tools/browser-goal-modules.cjs and node tools/browser-registry-wiring-audit.cjs. Set CIRCUITMIND_EVIDENCE_DIR and AUDIT_OUTPUT to disposable output directories when reproducing. The [full regression log](node-test.log) records 433 passing tests.

The broader goal remains open. Full manufacturer verification, exact assembled artwork for every component, complete simulation and electrical evidence for all variants are not established. No GitHub push was performed.

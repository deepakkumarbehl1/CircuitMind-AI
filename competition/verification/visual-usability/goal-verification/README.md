# Production verification follow-up

Baseline `f2fb11cf` on `codex/visual-usability`. This report records local production-browser runs after the label changes. No preview interface was injected. Previous reports remain in place.

## What was verified

- [Static triage](../../../STATIC_FINDINGS_TRIAGE.json) has 176 unique classified locations. [HTML flow review](../../../STATIC_HTML_FLOW_REVIEW.json) covers the 33 corresponding signals with observations and limitations. These are scoped source reviews, not proof that all possible inputs are safe.
- [Visual evidence](evidence.json) includes the empty Studio, XL6009 search and placement, seven-component canvas, selected controller, full pin map, pin location, Firmware Studio and grouped CircuitGuard findings. Fit, zoom, wiring, deletion, undo and redo passed. Screenshots were inspected at desktop and mobile sizes.
- [IDE journey](journeys/browser-ide-acceptance.json) and [release journey](journeys/browser-release-acceptance.json) passed. Release viewports were 1920, 1366, 1024, 768 and 390 pixels. The mobile run exposed hidden selected-pin labels at overview scale. The selected component now retains its labels; the pin map remains available for dense components. Overview labels on unselected parts can still be omitted to prevent collisions.
- [Artwork checks](artwork/report.json) searched and placed XL6009, OLED, LED matrix, ESP32 and HC-SR04 examples. Search distinguishes the XL6009 module from the bare IC. The Flying Fish module illustration is provisional, not a certified manufacturer board drawing.
- [Pin agreement](pin-agreement/source-pin-browser.json) compares the default searchable records with pinned source mappings. [Per-record results](pin-agreement/source-pin-records.jsonl) retain unknown names and manufacturer-position evidence separately. Primary labels now show names such as D11, with source IDs available in detailed mapping.
- [Real pointer tests](passives/passive-transistor-pointer.json) clicked all 145 resistor, 138 capacitor and 220 transistor terminals across 142 records. The shared hit-target and connection code is used for all categories.
- [Pulse echo](pulse-echo/report.json), [board passive cases](board-passives/report.json) and [ADC probe](adc-probe/report.json) exercised real Studio wiring and the supported ideal models. These do not simulate a complete controller, power module or all board circuitry.

## Registry-wide results

The [per-record canvas audit](registry/records.jsonl) uses production SVG transforms, hit testing, connection logic and wire rendering. It disables artwork downloads during this geometry run and is separate from real mouse testing. [Summary](registry/summary.json) and [reconciliation](reconciliation.json) are machine-readable.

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

The 6,104 physical records exclude the 5,552 generic templates. Forty-three physical records require explicit selection for coincident terminals. The audit checked 95,857 eligible terminals and connected 95,636. Locked terminals are excluded from those figures. No claim of actual mouse testing for every record is made.

## Artwork and electrical limits

The physical registry contains 891 complete-module records, 118 controllers, 108 module packages, 1,442 bare IC records, 2,368 discrete records and 1,177 other physical records. These classifications do not certify assembled-board artwork or electrical safety. The [prior rendering audit](../production-followup/electrical-expansion/README.md) decoded 3,553 distinct images used by 5,674 records; 430 records used labelled fallbacks. Decoding does not verify physical identity.

Pinned source agreement was found for 5,579 of 6,104 records, including 2,739 Fritzing and 2,840 KiCad symbol/footprint mappings. The other 525 lack indexed agreement. There are 5,555 pin identifiers without a usable name under the audit's conservative name check. Source agreement is not manufacturer certification. Four boards have manufacturer-position evidence for 52 terminals. Repeated ground pins are checked by physical identifier and position where that evidence exists.

The [electrical coverage audit](../production-followup/electrical-expansion/README.md) reports 28 distinct partial source-backed profiles, zero fully verified profiles. Voltage ranges, interfaces and mapped pin functions are available for those profiles. Absolute limits, current, thermal behavior and revisions remain unknown where evidence is absent. Ten thousand manufacturer-verified complete modules and full-circuit simulation are not established.

## Library provenance

The [requested library review](../../../REQUESTED_LIBRARY_INTEGRATION.md) covers all eight requested collections. Seeed, GreenShoeGarage, OgreTransporter, Wokwi and SparkFun contributed records; MatsRobot produced no new identities. DFRobot and e-radionica remain excluded pending clear redistribution terms. Additional reviewed sources include Alternate KiCad and the two Digi-Key KiCad collections. Generic footprints and generated package projections remain distinct from exact module artwork. Consult the review for pinned revisions, licenses and rejection reasons.

## Verification commands

From the repository root, install dependencies with `npm ci` and provide Chrome for Playwright. Set `CHROME_PATH` if needed.

- `node --test` — 431 passed, 0 failed.
- `node tools/verify-acceptance-gates.cjs` — 41 checks passed, 41 unique gates.
- `node tools/browser-final-visual.cjs`
- `node tools/browser-ide-acceptance.cjs`
- `node tools/browser-release-acceptance.cjs`
- `node tools/browser-artwork-final.cjs`
- `node tools/browser-pin-agreement.cjs`
- `node tools/browser-registry-wiring-audit.cjs`
- `node tools/browser-passive-transistor-pointer.cjs`
- `node tools/browser-pulse-echo.cjs`
- `node tools/browser-board-passives.cjs`
- `node tools/browser-adc-probe.cjs`
- `node tools/summarize-goal-verification.cjs` — reconciles saved reports.

Browser scripts use isolated loopback servers. Set `CIRCUITMIND_EVIDENCE_DIR` to a disposable directory for scripts supporting that option. The registry audit uses `AUDIT_OUTPUT`. Some scripts otherwise write to historical evidence paths, so choose disposable output locations before rerunning. The release journey uses the server handler transport; the visual and pointer journeys use real loopback HTTP.

## Remaining work

Full manufacturer board-revision and electrical verification, unknown pin names, provisional or missing artwork, coincident physical pads, and complete active-board simulation remain unresolved. This is a verified local follow-up, not completion of the broader 10,000-component ambition. No GitHub push was made.

# Approved production design and verification

The approved navy navigation, teal actions, contextual headers, responsive navigation and card styling are now loaded by the actual application. The design proposal remains preserved separately. The production workspace adds live finding breakdowns, source-aware pin previews, grouped instrument settings and clearer Build controls. Existing circuit, firmware and simulation engines remain in use.

## Production screenshots

Captured from the running local server with Chromium, without injected styles or preview scripts.

- [Home](01-home.png) · [Empty Studio](02-studio-empty.png) · [XL6009 search](03-library-search.png) · [Placed circuit](04-studio-circuit.png)
- [Engineering Review](05-review.png) · [Build Planner](06-build.png) · [Simulation Lab](07-simulation.png) · [Firmware Studio](08-firmware.png) · [Academy](09-academy.png)
- [Dark Studio](10-dark-studio.png) · [Mobile Home](11-mobile-home.png) · [Mobile library](12-mobile-library.png) · [Capture checks](browser.json)

Reproduce with `node tools/capture-production-design.cjs`. The approved reference is in [design-proposal](../design-proposal/README.md). The design review also consulted the [Wokwi interactive editor](https://docs.wokwi.com/guides/diagram-editor) and [Cirkit Designer workflow](https://www.cirkitdesigner.com/docs/tutorials/simulating-your-circuit/).

## Interaction checks

[Studio evidence](studio/evidence.json) records fresh screenshots of the empty canvas, XL6009, seven components, controller inspector, firmware and grouped findings. Fit All, zoom, wiring, deletion, undo/redo and pin location passed. The selected controller exposed all 34 pin-map entries. [Artwork evidence](artwork/report.json) records search, thumbnail loading and placement for XL6009, SSD1306, OLED, LED matrix, MAX7219, ESP32 variants, HC-SR04 and a resistor. Adjacent images show each result. These are representative browser tests, not exhaustive hardware validation.

The complete IDE and release journeys passed, with release coverage at 1920, 1366, 1024, 768 and 390 pixels. The visual journey covered desktop, tablet, mobile, three themes, controller lifecycle and canvas editing. The supported virtual-lab journey passed its voltage, resistance guard, current-limit and scope checks. Run `node tools/browser-ide-acceptance.cjs`, `node tools/browser-release-acceptance.cjs`, `node tools/browser-visual-acceptance.cjs` and `node tools/browser-virtual-lab.cjs`. Browser transport differs by harness, with real loopback HTTP for the production captures and server-handler routing for release.

## Registry and source verification

The [registry audit](audits/registry.json) scanned 13,048 source definitions and indexed 11,656 entries including 5,552 generic footprint templates. The default search contains 6,104 component variants, including 892 complete modules, 118 controllers, 1,448 bare ICs, 100 module packages, 2,369 discrete components and 1,177 other physical components. The audit found zero structural issues. It reports 5,671 default records with usable graphics, 2,739 source-backed artwork records, 58 source illustrations, 4 shared module views, 29 shared package adapters, 363 quarantined artwork records and 70 source-review records. Generated packages and shared views have different evidence levels from exact board artwork.

The [source replay](audits/source-artwork.json) compared 4,336 records with pinned Fritzing artwork, with 4,333 matching pin maps and three mapping discrepancies. Another 274 records were unmatched and 231 source candidates could not be parsed. Matching source artwork and coordinates establishes source agreement only. Four definitions have board-pin evidence and six have documented electrical profiles. Manufacturer-level verification of every physical variant remains incomplete.

The runtime source breakdown contains ten repository URLs plus one XL6009 manual reference. Of the eight specifically requested collections, five contributed records, MatsRobot added no new identities, and DFRobot and e-radionica remain excluded pending clear redistribution terms. See [the library inventory](../../../REQUESTED_LIBRARY_INTEGRATION.md). Generic KiCad templates are separately opt-in and do not represent assembled modules.

The importer had discarded Fritzing internal buses. The corrected importer and registry restore source-declared connections for 702 unambiguous profiles, containing 5,448 groups. Seven of 709 source records remain withheld because of artwork or identity conflicts. [Browser wiring evidence](source-buses/browser.json) covers a breadboard and OLED module, including joined nets and reload. Saved snapshots are restored only when identity, artwork and pin geometry match. These are source-declared connections, not independent manufacturer certification.

## Static review and remaining limits

All 176 original findings have individual dispositions in [triage](../../../STATIC_FINDINGS_TRIAGE.json). All 33 HTML signals have matching scoped observations and limitations in [the flow review](../../../STATIC_HTML_FLOW_REVIEW.json). The original scanner was not rerun, and the review does not establish complete injection safety.

The full regression suite passed 395 tests and the acceptance validator passed 38 gates with 41 focused checks. No physical hardware was tested. Unsupported simulation models, unknown electrical limits, conflicting variants and unverified physical positions require further evidence. A generic package or illustrative module should not be used as a certified board pinout.

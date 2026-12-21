# Final visual and interaction review

Branch `codex/visual-usability`, based on `250899e` and subsequent checkpoint `d64af57d`. Production visual design remains unchanged pending owner approval. The separate [design proposal](../design-proposal/README.md) contains desktop, dark and mobile previews.

## Evidence and scope

- [Studio screenshots and interaction results](studio/evidence.json) cover empty Studio, XL6009 search and placement, seven components, selected controller, firmware and grouped CircuitGuard findings. Fit All, zoom, wiring, deletion, undo and redo passed in the running browser.
- [Artwork results](artwork/report.json) and adjacent search/placement screenshots cover XL6009, SSD1306/OLED, LED matrix, MAX7219, ESP32 variants, HC-SR04 and a resistor. Images loaded and rendered coordinates matched the registry for the selected records. XL6009 is a provisional illustration, SSD1306 uses a Wokwi illustration and ESP32-P4 selected a bare IC. These checks do not certify physical hardware pinouts.
- [Board evidence](boards/report.json) covers three Adafruit variants. The source comparison matched 42 header positions and six port nets. Port physical locations remain unverified. See the [source follow-up](../source-and-browser-followup/README.md) for the comparison method.
- [Coincident pins](coincident-pins.json) records 43 records and 221 individually connected terminals using the inspector. The prior [registry-wide category audit](../source-and-browser-followup/registry-category-summary.json) covers 6,092 default records, with 6,049 passing direct canvas checks and 43 requiring inspector selection. All 33 resistor and 67 capacitor records passed that canvas audit. The 5,552 opt-in generic footprints are excluded from wiring verification. Category assignment uses metadata and heuristics.
- [IDE](browser-ide-acceptance.json) and [release](browser-release-acceptance.json) journeys passed with no page errors. Release used the server-handler transport at five viewport sizes. [Virtual lab](virtual-lab.json) passed supported numerical checks with no page errors or failed requests. Unsupported models remain unverified.
- All 176 entries in [triage](../../../STATIC_FINDINGS_TRIAGE.json) have individual dispositions. The 33 HTML signals have [scoped data-flow observations and limitations](../../../STATIC_HTML_FLOW_REVIEW.json). The original scanner was not rerun and these reviews do not establish absence of injection.

## Library and electrical limitations

The registry has 11,644 searchable entries, including 6,092 default component records and 5,552 generic templates. The default set includes bare ICs, generated packages and provisional artwork. The [category audit](../source-and-browser-followup/registry-category-summary.json) lists counts and exceptions per category. Six legacy electrical profiles matched the catalog; three Adafruit variants have partial manufacturer-guide evidence. These are not 10,000 fully verified assembled modules. Repeated grounds and physical positions remain unverified for most records.

The [requested library inventory](../../../REQUESTED_LIBRARY_INTEGRATION.md) records eight reviewed collections. Five contributed new records, MatsRobot yielded no new identities, and DFRobot and e-radionica remain excluded pending clear redistribution terms. Fritzing core and Adafruit are separate existing sources.

## Corrections and verification

The older reference panel retained a previous selection after search changes. It now refreshes or clears its selection, and prevents placement when no explicitly linked physical definition exists. Family and substring substitutions were removed. The main physical library remains available for documented variants. `node tools/browser-reference-selection.cjs` passed in Chromium. `node --test` passed 389 tests. `node tools/verify-acceptance-gates.cjs` passed 38 gates and 41 focused checks.

The [design preview](../design-proposal/README.md) proposes polished findings, pin previews, responsive library spacing, grouped simulation controls and clearer Build controls. It is available for approval before the full production redesign. Screenshot inspection still shows crowded labels on dense boards and incomplete source-backed module artwork. Full manufacturer verification, comprehensive simulation coverage and final visual approval remain open.

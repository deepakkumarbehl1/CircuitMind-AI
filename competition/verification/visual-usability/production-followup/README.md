# Production visual and wiring verification

## Updated visual usability goal

See the [updated verification report](updated-goal/REPORT.md) and [fresh screenshots](updated-goal/).

## Latest source-pin follow-up

See [source pin agreement](SOURCE_PIN_AGREEMENT.md) for the current 6,104-record
audit, updated category totals, per-record evidence and limitations. The
historical results below describe the earlier checkpoint. Fresh production
captures are in [latest studio](latest-studio/).

This follow-up continues the visual-usability branch after `9ac10bf9`. It
preserves the approved production interface and historical evidence. No
remote publication was performed.

## Changes

The pin map now offers a manufacturer PCB layout view for the exact BME280,
VL53L0X and ADS1115 variants whose displayed terminal positions all match
the pinned board source. The assembled-module artwork remains on the canvas.
The layout is a source-derived top-side projection, not a photograph or
fabrication file. Its pin coordinates are derived from board millimetres.
The ESP32-S3 Reverse TFT Feather retains its assembled view and explicitly
separates its six net-matched, position-unverified port contacts.

The board-layout generator rejects unsafe XML and verifies source hashes.
Generated assets and their registry are served through the production
allowlist. Pin names remain primary in the map and source identifiers remain
in the detailed mapping. See `THIRD_PARTY_NOTICES.md` for attribution.

## Browser evidence

- [Studio](studio/) contains fresh empty, seven-part, XL6009 search/placement,
  selected controller, supported Firmware Studio and grouped findings captures.
- [Artwork](artwork/) contains search and canvas captures for XL6009,
  SSD1306, OLED, LED matrix, MAX7219, ESP32-S3/P4/C3, HC-SR04 and a resistor.
  The [report](artwork/report.json) records thumbnail decoding, selected
  identity, rendered terminals, image loading and request failures.
- [Boards](boards/) contains assembled canvas, pin map and available PCB
  views. [Browser results](boards/browser-results.json) record 52 successful
  mouse connections across four variants, with six additional port positions
  unverified. All repeated grounds are separate source pads.
- The Studio journey exercised Fit All, zoom, wiring, deletion, undo and redo.
  The IDE and release journeys passed across their tested desktop and mobile
  viewports. The release journey used the server handler transport, while
  the visual, artwork and board journeys used real loopback HTTP.
- The [passive wiring report](../registry-followup/passive-wiring/report.json)
  records 84/84 searchable resistor and capacitor records and 191 terminal
  connections. This is browser interaction evidence.

Screenshot inspection showed readable individual names in the expanded
pin map, with some dense overview labels deliberately suppressed. A full
overview cannot show every dense pin at once without overlap. The XL6009
view is provisional. The ESP32-P4 search result is a bare IC; the separate
board illustration remains provisional. Source illustrations are not
manufacturer photographs.

## Browser artwork decode audit

The production registry was enumerated through its browser search interface.
[Decode results](browser-artwork-decode.json) record 6,104 searchable definitions,
5,674 with declared graphics and 430 without declared graphics. Chromium decoded
all 3,553 distinct declared artwork URLs with zero load/decode failures. The
430 include 363 ambiguous-source-artwork and 67 source-review-required records;
these are not verified physical artwork. A successful decode does not establish
that the artwork depicts the correct variant or that its pins are accurate.
The source-agreement audit above provides a separate, narrower check.

Reproduce with `node tools/browser-artwork-decode.cjs` using Playwright and Chrome
(or set `CHROME_PATH` to the Chrome executable). The harness starts and closes
its own loopback server. The latest full regression run passed 422 tests and the
acceptance gate validator passed its 41 focused tests.
## Coincident terminal interaction

The canvas now presents a terminal picker when multiple unlocked terminals
share the nearest physical position. Each choice retains its original ID and
coordinate. Click-to-connect and dragging to a shared terminal both use the
picker. Selecting a terminal does not certify the source pin mapping.

[Browser results](coincident-terminals.json) cover all 109 shared-position
groups in 43 default definitions. Each terminal in each group was wired with
real mouse interaction. The separate passive browser check passed 84/84 records.
The full regression suite passed 422 tests and the gate validator passed its
41 focused tests. Reproduce with `node tools/browser-coincident-terminals.cjs`.
## Latest simulation browser verification

[Fresh captures and results](latest-simulation/) cover four source-derived
board passive models and the HC-SR04 ideal pulse test. Each board was wired
with actual mouse interactions and checked in Simulation Lab. The active
circuitry remains unmodeled, and the test supply is ideal. The pulse test
verified a 5,800 µs echo for 100 cm and persistence after reload. The separate
I²C probe journey also passed with two wired ADS1115 boards, including a
changed address strap. These checks do not establish full circuit simulation.
## Registry scope and unresolved coverage

The existing [registry follow-up](../registry-followup/README.md) contains
the per-category and per-record audit. Its 6,104 default variants comprise
892 complete modules, 118 controllers, 1,448 bare ICs, 100 module packages,
2,369 discrete components and 1,177 other components. The separate 5,552
generic footprint templates are opt-in. The 5,674 default graphics are
distributed across source artwork, source illustrations, shared views,
adapters and generated packages. These counts describe classifications,
not 6,104 manufacturer-certified assemblies. Three optional PCB views do
not add three component variants.

Four variants have manufacturer PCB position evidence, covering 52 header
positions and six port nets with unknown positions. Six profiles have
documented electrical fields. The source replay matched 4,336 Fritzing
records, with 274 unmatched and 228 candidate parse exceptions. Full
manufacturer verification of 10,000 modules remains unachieved.

The exhaustive canvas geometry audit passed 6,061/6,104 records, with 43
requiring explicit selection of coincident terminals. It did not certify
hardware pinouts or load images. Of 95,857 attempted terminals, 95,636
connected; 1,452 locked terminals were excluded. Source and browser checks
are separate from physical certification.

The eight requested collections were reviewed. See the
[library inventory](../../../REQUESTED_LIBRARY_INTEGRATION.md) for pinned
revisions, additions and license decisions. Seeed, GreenShoeGarage,
OgreTransporter, Wokwi and SparkFun contributed records. MatsRobot yielded
no new identities. DFRobot and Soldered/e-radionica remain excluded because
redistribution terms were not sufficiently clear.

Simulation remains partial. The [mixed project](../registry-followup/module-simulation.json)
places five module definitions, but only the explicit resistor and test
supply have numerical models. Real module simulation and complete electrical
verification remain open. This report does not claim all components are
complete modules or simulated.

## Static review and checks

All 176 original findings have dispositions in
[the triage](../../../STATIC_FINDINGS_TRIAGE.json). The 33 HTML signals have
scoped observations and limitations in
[the flow review](../../../STATIC_HTML_FLOW_REVIEW.json). The scanner was
not rerun, and the review is not exhaustive injection fuzzing.

The final `node --test` run passed 399 tests. The acceptance validator
passed 38 gates and 41 focused tests. The IDE, release, artwork, board and
mixed simulation browser journeys passed within their stated scope.
Reproduce with `node tools/browser-final-visual.cjs`,
`node tools/browser-artwork-final.cjs`,
`node tools/browser-board-verification.cjs`,
`node tools/browser-passive-wiring.cjs` and
`node tools/browser-module-simulation.cjs`. Chrome and Playwright are
required. `node tools/render-eagle-layout.cjs` regenerates the pinned
layout adaptations.

Research references include the [Cirkit Designer overview](https://www.cirkitdesigner.com/),
[Cirkit simulation guide](https://www.cirkitdesigner.com/docs/tutorials/simulating-your-circuit/)
and [Wokwi diagram editor](https://docs.wokwi.com/guides/diagram-editor).
Their public documentation describes physical views, pin-to-pin wiring
and selective simulation support. No proprietary project assets were copied.

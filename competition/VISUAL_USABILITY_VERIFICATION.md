# Visual usability and library verification

Work continued from 250899e on codex/visual-usability. No GitHub push was made.

## Static review

STATIC_FINDINGS_TRIAGE.json contains 176 individual classifications. STATIC_HTML_FLOW_REVIEW.json records scoped source observations and explicit limitations for all 33 unresolved HTML signals. Original scan coordinates have drifted. File-level review does not prove each original sink was individually exercised or establish absence of injection defects.

## Library coverage

The registry contains 13,036 source records plus a local XL6009 reference. The default component search exposes 6,092 variants. Another 5,552 entries are footprint templates, excluded from default search and available through the explicit KiCad template checkbox. The total of 11,644 searchable entries includes both groups. Footprint pads have numbers and geometry, and do not establish device pin functions.

The prior Alternate KiCad import drew generic rectangles and used absolute local archive paths. The corrected import projects actual pad and supported outline geometry from the pinned archive, preserves distinct footprint identities and records the source license. Two older KiCad package drawings remain source-addressed generated illustrations. See REQUESTED_LIBRARY_INTEGRATION.md.

Of the 6,092 default entries, 2,719 have source artwork, 2,840 use generated symbol-to-footprint package views, 46 use source illustrations and one uses a provisional XL6009 illustration. Thirty-five use a shared SO08 adapter drawing, four use shared source board artwork, 377 have ambiguous artwork quarantined, and 70 are withheld pending source review. These display labelled fallbacks. Placement eligibility does not establish verified pin identity. The 6,092 count includes bare parts and incompletely documented records.

The additional Digi-Key imports map 2,171 device symbols to assigned footprints, including 100 module footprint candidates. These are generated PCB views, not verified assembled-board artwork. Missing or conflicting mappings were rejected. Module footprint previews retain source pad geometry. Where space permits, the generated view includes a PCB footprint label. The inspector labels all module footprint candidates. They lack a verified assembled-board image.

The pre-repair source-record audit found 860 records with generic terminal labels and 548 with coincident terminal positions in the original source data. These overlapping checks do not validate hardware pinouts. The raw audit includes templates and generated views. Its source-artwork ambiguity flags are separate from the 938 default-search fallbacks. Five source records matched three distinct partial source-backed electrical profile keys. The searchable registry exposes three such profiles. Electrical certification and simulation support are substantially narrower than placement coverage.

## Pinned source replay

Independent replay of the published source projections identified 652 legacy Fritzing records whose stored terminal positions disagreed with their pinned source. The corrected records use the exact source identity, unchanged pin IDs and names, and source SVG coordinates. The [before](verification/visual-usability/fritzing-collection-before-repair.json) and [repair](verification/visual-usability/fritzing-collection-repairs.json) reports preserve the evidence. Thirty-six source records remain unresolved and 34 could not be located in the pinned archives; their artwork and electrical role claims are withheld. The [repaired-part browser journey](verification/visual-usability/repair-browser/report.json) placed and wired six automatically selected categories and reopened each project.

The [core and Adafruit replay](verification/visual-usability/fritzing-source-replay.json) checked 2,314 legacy definitions. The [KiCad replay](verification/visual-usability/kicad-source-replay.json) checked 2,840 mapped definitions against pinned source projections. The [additional Fritzing replay](verification/visual-usability/fritzing-collection-after-repair.json) reports source matches and unresolved records separately. Replay verifies consistency with source projections, including their rounding, and does not certify physical hardware against manufacturer drawings.

The Modules & boards only filter restricts search to classified module and controller records. Classification is based on metadata; it does not certify physical artwork. The browser journey verifies the filter against XL6009.

The runtime audit checks search, unique IDs, terminal bounds, artwork presence and content hashes across both search modes. The per-definition [quality review](verification/visual-usability/registry-quality-review.jsonl) identifies specific pins needing review. Of the default components, 1,511 have number-only pins, 3,240 have unknown roles, 3,252 lack explicit electrical types, 45 have coincident positions, and two CAN-Bus Shield definitions have conflicting terminal counts. These counts overlap. Repeated pads can be legitimate. Geometry checks do not establish manufacturer pinout correctness. Module classification is based on source metadata and does not certify assembled-board artwork.

## Visual and interaction review

The canvas uses source artwork without a background card, displays terminal names with leaders and adapts terminal indicator size to physical spacing. Fit All frames physical artwork. At overview scale, crowded or off-screen labels are suppressed and return when there is space. The inspector lists every mapped terminal. Locate centers its physical attachment point and shows a readable callout, and Wire from pin starts a connection. Hovering or focusing a pin also shows its callout. Dense headers can still have crossing leader lines and small parts require zoom to inspect. Electrical roles without explicit types are marked unverified.

The final visual review caught a Fit All regression that shrank artwork to a tiny cluster. The Studio browser journey checks the physical artwork frame, label clipping, pin-location alignment and conflict warnings. The final local run passed 370 regression tests, 41 focused acceptance checks and eight browser journeys. The runtime registry audit checked 11,644 searchable records with zero structural errors; it also found 549 records with coincident positions, including 45 default component records. These require review against source documentation.

The Studio browser journey uses real loopback HTTP and captures empty Studio, XL6009 search and placement, seven components, controller selection, Firmware Studio and grouped CircuitGuard findings. Separate browser journeys exercise IDE and release flows, representative artwork, opt-in template placement and mouse wiring, scale and supported virtual instruments. IDE and release journeys use the server-handler browser harness. Screenshots and results are in verification/visual-usability. Browser sampling does not verify every physical identity or pin against a datasheet.

## Reproduce

- `node --test`
- `node tools/verify-acceptance-gates.cjs`
- `node tools/browser-ide-acceptance.cjs`
- `node tools/browser-release-acceptance.cjs`
- `node tools/browser-final-visual.cjs`
- `node tools/browser-artwork-final.cjs`
- `node tools/browser-imported-visuals.cjs`
- `node tools/browser-footprint-separation.cjs`
- `node tools/browser-scale-acceptance.cjs`
- `node tools/browser-virtual-lab.cjs`
- `node tools/verify-fritzing-source-replay.cjs <core.zip> <adafruit.zip> <report.json>`
- `node tools/verify-kicad-source-replay.cjs <primary.zip> <partner.zip> <sparkfun.zip> <report.json>`
- `node tools/verify-fritzing-collection-replay.cjs <physical-archive-directory> <report.json>` (read-only audit; use `--apply` only for an intended source repair)
- `node tools/browser-source-repair-acceptance.cjs`
- `node tools/audit-physical-evidence.cjs`
- `node tools/audit-studio-registry.cjs <output.json> <quality-review.jsonl>`

Browser journeys require Playwright and Chrome. The scale journey uses synthetic registry entries up to 25,000 and renders 25, 50 and 100 parts. These are workload tests, not additional real components. Simulation tests cover supported models, including analytical series and parallel resistor cases. Unsupported models remain partial.

## Design comparison and limits

[Wokwi's diagram format](https://docs.wokwi.com/diagram-format) uses named endpoints for physical wires and distinguishes board variants. [Cirkit Designer](https://www.cirkitdesigner.com/docs/) describes a visual component library and wiring guidance. CircuitMind uses its own renderer and source-licensed assets. The XL6009 search distinguishes a provisional module illustration from the bare IC; it does not establish an exact verified board revision. Where a full module is unavailable, the library identifies the bare component or shows a labelled fallback.

The requested approximately 10,000 fully verified physical modules have not been achieved. Full manufacturer pinout verification remains outstanding. A newly identified [Waveshare Fritzing repository](https://github.com/waveshareteam/Fritzing-Parts) declares mixed licensing in its [announcement](https://forum.fritzing.org/t/waveshare-fritzing-parts-official-parts-repository-for-waveshare-development-boards/34818). Direct GitHub API access failed on this computer with a DNS error, so its parts were not imported. The local official KiCad footprint checkout contains tree metadata but lacks the sampled footprint blobs; the existing partial-clone blocker remains.
## Electrical evidence follow-up

The [module evidence follow-up](sessions/module-electrical-evidence-followup.md) adds three exact-variant partial manufacturer-guide profiles. The current runtime audit reports six distinct partial profiles. The browser verifies visible evidence and a mouse-wired I2C default-address review. Hardware certification and the 10,000 verified-module target remain open.
## Shared adapter follow-up

The [adapter review](sessions/shared-adapter-art-followup.md) restores 35 source-matched SO08 adapter views. The [latest runtime audit](verification/visual-usability/package-art/registry.json) separates adapter artwork from exact source artwork. The browser test verifies actual placement and visible disclosure.
The latest browser capture includes the Arduino Nano source board drawing. Four source-matched board variants are marked for revision verification in the [shared artwork follow-up](sessions/shared-adapter-art-followup.md).

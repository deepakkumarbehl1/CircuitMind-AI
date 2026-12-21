# Visual and browser follow-up

This checkpoint preserves the existing production design. The separate [design proposal](../design-proposal/README.md) is awaiting owner approval.

## Verified locally

- The [static triage](../../../STATIC_FINDINGS_TRIAGE.json) contains 176 individual classifications. The [HTML-flow review](../../../STATIC_HTML_FLOW_REVIEW.json) covers all 33 previously unresolved signals with scoped observations and limitations. These are source reviews, not proofs of absence of injection.
- The live Studio journey captured [empty Studio, XL6009 search and placement, seven components, selected controller, firmware, grouped findings and pin maps](studio/). Fit All, zoom, wire, deletion, undo and redo passed. The [artwork journey](artwork/) captures searches and placements for XL6009, OLED, LED matrix, ESP32 variants, HC-SR04 and a resistor. XL6009's illustrated module remains provisional and is distinguished from the bare IC.
- IDE, release and virtual-lab browser journeys passed. See the adjacent JSON reports. Browser journeys use real loopback HTTP or the existing handler-routed harness as recorded in their reports.
- A full production-registry structural audit checked 11,644 searchable entries with zero structural issues. There are 6,092 default component variants and 5,552 opt-in generic footprint templates. The 13,036 source tuples and 13,037 registered records are different measures. Source artwork, generated package views and electrical evidence are separate measures.
- The [canvas audit](registry-category-summary.json) exercised shared SVG placement, hit detection and connection logic for all 11,644 searchable records. It passed 6,049 of 6,092 default components; 43 required the inspector because source terminals coincide. A separate [live mouse and inspector journey](coincident-pins.json) connected all 221 unlocked coincident terminals across those 43 records. The 5,552 generic templates were excluded from this wiring audit. These are software interaction checks, not hardware certification.
- Category results are in the [summary](registry-category-summary.json) and [individual records](registry-wiring.jsonl). Classification uses metadata and name heuristics. Locked terminals are excluded. No duplicate identity groups were found by the summary's name-and-variant comparison.
- The pin map now foregrounds labels such as D11. Source identifiers remain in the inspector and pin-map tooltip. Repeated source-ID suffixes were removed from canvas labels.
- A pinned Fritzing replay reconciled 818 exact-identity artwork records. The [source audit](source-artwork.json) matched 4,336 source records, with 4,333 matching terminal maps; three conflicts were already marked for review. Another 262 imported records could not be matched by this replay. Candidate parse failures in the report are intermediate source lookup diagnostics, not additional component failures.
- Three exact Adafruit variants were compared with pinned manufacturer PCB designs. The [board sources](../board-sources/) preserve attribution and licenses. The [live board journey](boards/) verified displayed names and separate ground connections. Forty-two header positions matched the source geometry under an affine alignment. Six Feather port nets matched, while their physical locations remain unverified. The single-row boards were checked along their header lines. This does not establish the physical accuracy of every other component.
- The catalog reports six matched legacy electrical profiles. Separate module guide evidence is partial. Most components lack manufacturer-level electrical validation or supported simulation models. The [registry report](registry.json) gives the separate artwork and terminal counts. Full 10,000 verified assembled modules has not been achieved.
- The [production-rendered sheet 97](contact-sheet-097.png) shows six labelled artwork fallbacks. It is a visual sample, not exhaustive visual inspection. The [sheet manifest](contact-sheet-097.json) identifies the variants.

## Requested libraries

See [the existing source inventory](../../../REQUESTED_LIBRARY_INTEGRATION.md). Of the eight requested collections, Seeed, GreenShoeGarage, OgreTransporter, Wokwi and SparkFun contributed definitions. MatsRobot was processed and yielded no new identities. DFRobot and e-radionica were reviewed and remain unimported pending clear redistribution terms. Physical views from KiCad remain package projections.

## Reproduction

Run `node --test`, `node tools/verify-acceptance-gates.cjs`, `node tools/browser-final-visual.cjs`, `node tools/browser-artwork-final.cjs`, `node tools/browser-board-verification.cjs`, `node tools/browser-all-coincident-pins.cjs`, `node tools/browser-ide-acceptance.cjs`, `node tools/browser-release-acceptance.cjs` and `node tools/browser-virtual-lab.cjs`. Chrome and the pinned npm dependencies are required.

The exhaustive browser audit is `node tools/browser-registry-wiring-audit.cjs`, followed by `node tools/summarize-registry-wiring.cjs .review/registry-wiring`. The structural audit is `node tools/audit-studio-registry.cjs <summary.json> <quality.jsonl>`. Source replay requires the hash-pinned local archives listed in `tools/audit-source-artwork.cjs`. Board verification uses the included source files and `node --test board-pin-evidence.test.js`.


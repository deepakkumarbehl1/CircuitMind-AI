# Visual usability and library verification

Work continued from 250899e on codex/visual-usability. No GitHub push was made.

## Static review

STATIC_FINDINGS_TRIAGE.json contains 176 individual classifications. STATIC_HTML_FLOW_REVIEW.json records scoped source observations and explicit limitations for all 33 unresolved HTML signals. Original scan coordinates have drifted. File-level review does not prove each original sink was individually exercised or establish absence of injection defects.

## Library coverage

The registry contains 13,036 source records plus a local XL6009 reference. The default component search exposes 6,092 variants. Another 5,552 entries are footprint templates, excluded from default search and available through the explicit KiCad template checkbox. The total of 11,644 searchable entries includes both groups. Footprint pads have numbers and geometry, and do not establish device pin functions.

The prior Alternate KiCad import drew generic rectangles and used absolute local archive paths. The corrected import projects actual pad and supported outline geometry from the pinned archive, preserves distinct footprint identities and records the source license. Two older KiCad package drawings remain source-addressed generated illustrations. See REQUESTED_LIBRARY_INTEGRATION.md.

Of the 6,092 default entries, 2,267 have source artwork, 2,840 use generated symbol-to-footprint package views, 46 use source illustrations and one uses a provisional XL6009 illustration. The remaining 938 have artwork quarantined because different identities share a source graphic. They display a labelled fallback. Placement eligibility does not establish verified pin identity. The 6,092 count includes bare parts and incompletely documented records.

The additional Digi-Key imports map 2,171 device symbols to assigned footprints, including 100 module footprint candidates. These are generated PCB views, not verified assembled-board artwork. Missing or conflicting mappings were rejected. Module footprint previews retain source pad geometry. Where space permits, the generated view includes a PCB footprint label. The inspector labels all module footprint candidates. They lack a verified assembled-board image.

The source-record audit found 860 records with generic terminal labels and 548 with coincident terminal positions in the original source data. These overlapping checks do not validate hardware pinouts. The raw audit includes templates and generated views. Its source-artwork ambiguity flags are separate from the 938 default-search fallbacks. Five source records matched three distinct partial source-backed electrical profile keys. The searchable registry exposes three such profiles. Electrical certification and simulation support are substantially narrower than placement coverage.

The runtime audit checks search, unique IDs, terminal bounds, artwork presence and content hashes across both search modes. It also reports number-only labels, missing explicit electrical pin types and coincident positions. These findings require review. A coincident position can represent a legitimate repeated pad. The module classification is based on source metadata and does not certify complete board artwork. It reports pin-label and profile-kind coverage separately. Geometry checks do not prove that every pin matches manufactured hardware.

## Visual and interaction review

The canvas uses source artwork without a background card, displays terminal names with leaders and adapts terminal indicator size to physical spacing. Fit All frames physical artwork. At overview scale, crowded or off-screen labels are suppressed and return when there is space. The inspector lists every mapped terminal and provides a wire action for each. Dense headers can still have crossing leader lines and small parts require zoom to inspect. Unknown roles remain unknown for footprint templates.

The final visual review caught a Fit All regression that shrank artwork to a tiny cluster. The Studio browser journey now checks the physical artwork frame as well as label clipping. The final local run passed 359 regression tests and 41 acceptance gates. The runtime registry audit checked 11,644 searchable records with zero structural errors; it also found 548 records with coincident positions, including 44 default component records. These require review against source documentation.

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
- `node tools/audit-physical-evidence.cjs`
- `node tools/audit-studio-registry.cjs <output.json>`

Browser journeys require Playwright and Chrome. The scale journey uses synthetic registry entries up to 25,000 and renders 25, 50 and 100 parts. These are workload tests, not additional real components. Simulation tests cover supported models, including analytical series and parallel resistor cases. Unsupported models remain partial.

## Design comparison and limits

[Wokwi's diagram format](https://docs.wokwi.com/diagram-format) uses named endpoints for physical wires and distinguishes board variants. [Cirkit Designer](https://www.cirkitdesigner.com/docs/) describes a visual component library and wiring guidance. CircuitMind uses its own renderer and source-licensed assets. The XL6009 search distinguishes a provisional module illustration from the bare IC; it does not establish an exact verified board revision. Where a full module is unavailable, the library identifies the bare component or shows a labelled fallback.

The requested approximately 10,000 fully verified physical modules have not been achieved. Full manufacturer pinout verification remains outstanding. A newly identified [Waveshare Fritzing repository](https://github.com/waveshareteam/Fritzing-Parts) declares mixed licensing in its [announcement](https://forum.fritzing.org/t/waveshare-fritzing-parts-official-parts-repository-for-waveshare-development-boards/34818). Direct GitHub API access failed on this computer with a DNS error, so its parts were not imported. The local official KiCad footprint checkout contains tree metadata but lacks the sampled footprint blobs; the existing partial-clone blocker remains.

# Visual source repair follow-up

Work on `codex/visual-usability` continued after `92a1150b`. No push was made.

Pinned Fritzing source replay found 652 legacy definitions with inconsistent terminal projections. The repair preserved component identities and pin names while replacing artwork and coordinates from matching source definitions. Thirty-six source issues and 34 unmatched records remain explicitly withheld from artwork and electrical-role claims. Another 416 ambiguous source-artwork definitions retain labelled fallbacks.

The production inspector can locate and wire a terminal from its pin list. Module and board filtering separates classified modules from bare ICs and optional footprint templates. Classification and source projection consistency do not certify manufacturer pinouts.

The registry audit covered 11,644 searchable records, including 5,552 opt-in templates. Default search contains 6,092 records, of which 2,719 use source artwork, 2,840 use generated package views, 46 use source illustrations and one uses a provisional module illustration. Three distinct partial electrical profiles are documented. Unknown pin roles, coincident positions and conflicting identities remain in the per-record review.

Real loopback browser tests checked the module filter, withheld artwork and six diverse repaired parts through placement, mouse wiring and reload. The Studio, IDE, release, scale and virtual-lab journeys and their limits are documented in [the verification report](../VISUAL_USABILITY_VERIFICATION.md). The latest full suite passed 365 tests and the focused acceptance suite passed 41 checks.

The requested 10,000 verified full modules have not been reached. Source licensing, missing source assets and manufacturer-level pin verification remain open. Browser samples do not establish exhaustive physical placement coverage.

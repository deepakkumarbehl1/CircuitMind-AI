# Physical Component Integrity Acceptance

This checkpoint continues from `f816fee` and covers the independent physical
registry and frontend audit. Firmware mapping, simulation and electrical engine
modules were not changed.

## Registry audit

The current source-backed registry reports:

- 4,575 available source definitions and 4,575 imported records.
- 3,182 unique, search-indexed physical variants.
- 3,182 valid terminal mappings and placement-eligible definitions.
- 3,182 valid physical graphics and 2,574 unique artwork hashes.
- 3,909 records with documented metric dimensions; records without dimensions
  retain their source coordinate units explicitly.
- 0 bulk-verified electrical profiles (electrical enrichment remains separate).

The registry now distinguishes `discrete-component`, `bare-ic`, `controller`
and `complete-module` records. Search ranking prefers exact variant/name
matches. The Fritzing XL6009 TO-263 record is classified as a `bare-ic` and is
not presented as a complete boost-converter module; a complete module requires
its own source-backed artwork and terminal definition.

## Corrections

- Archive dimension metadata is read from both legacy tuple slots and the
  current archive property layout. Metric-backed profiles receive one bounded,
  ratio-preserving display scale and their terminal coordinates are transformed
  by the same axis scale. Source-unit profiles remain explicitly marked.
- Placement scans actual rotated bounds instead of fixed two-column slots. Drop
  placement, movement and rotation reject collisions without changing the
  shared component renderer or netlist.
- Static SVG, PNG, JPEG and WebP resources now receive their actual MIME type;
  `nosniff` remains enabled.
- The mobile media query now targets the real `#ideFrame` element.
- Architect's existing architecture map is asserted in the release journey;
  no replacement UI or second implementation was introduced.

## Browser evidence

`node tools/browser-ide-acceptance.cjs` passed with real handler-routed
Chromium: 8 data-selected physical placements, 9 visible parts, zero
screen-space component-bound collisions, 1 wire, zoom/pan, rotation,
undo/redo, save/reload persistence and no page errors.

`node tools/browser-release-acceptance.cjs` passed at 1920×1080, 1366×768,
1024×768, 768×1024 and 390×844. All six workspaces remained navigable with no
horizontal overflow, rail overlap, page errors or failed requests; Architect's
architecture map, component search and physical placement were visible at each
size.

Direct localhost sockets remain an external browser restriction; these checks
use the real server request handler and production DOM/scripts/styles.

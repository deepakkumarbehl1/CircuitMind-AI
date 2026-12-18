# Visual label acceptance evidence — 2026-12-19

## Scope

The active goal required explicit visual acceptance for physical component
names, terminal labels and electrical annotations. Work continued from the
physical-integrity checkpoints without changing firmware, simulation or the
parallel electrical/import engines.

## Implementation

- `canvas.js` now prefers exterior terminal-label slots and hides a label when
  no collision-free exterior slot remains at the current zoom/density.
- Generated names for generic/symbol records use an exterior
  `component-label`; source-backed artwork does not receive a duplicate
  generated name.
- `tools/browser-ide-acceptance.cjs` measures screen-space label-to-label,
  label-to-artwork, label-to-terminal and component-name obstruction counts.
- `tools/browser-release-acceptance.cjs` repeats the visual checks after
  rotation at all five supported viewport sizes and preserves screenshots.

## Evidence

- IDE Chromium journey: 14 visible terminal labels, artwork obstructions 0,
  terminal obstructions 0, component-name obstructions 0; cross-category
  placement, wiring, movement, rotation, reload and screenshots passed.
- Release Chromium journey: 1920×1080, 1366×768, 1024×768, 768×1024 and
  390×844 all reported visible labels with zero artwork/terminal/name
  obstructions, zero page errors and zero failed requests.
- Screenshots remain under `.review/visual/` and were visually inspected for
  desktop and mobile layouts.
- `node tools/verify-acceptance-gates.cjs`: 30 unique gates, 41 checks passed.

## Limitations

Text baked into licensed source artwork is preserved rather than rewritten.
Profiles without validated metric dimensions retain source-unit geometry.
Direct localhost socket navigation remains the previously documented external
browser blocker.

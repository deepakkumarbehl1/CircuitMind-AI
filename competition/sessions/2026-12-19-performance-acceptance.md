# Performance and lazy-library acceptance evidence — 2026-12-19

## Scope

This session completes the measurable performance sub-goal without hiding
long-task or first-load costs. It preserves the visual-label, firmware and
parallel engineering checkpoints.

## Evidence

- `node tools/browser-performance-acceptance.cjs` measured startup, dashboard
  keyboard input, component keyboard search, HC-SR04 search, placement, wiring,
  movement, zoom, all six workspace switches, repeated search, Review scan and
  documentation opening through Chromium and the production server handler.
- Current timings were startup 1321.19 ms; dashboard keyboard 43.18 ms;
  component search 231.39 ms; HC-SR04 search 186.05 ms; placement 612.72 ms;
  wiring 344.25 ms; movement 49.94 ms; zoom 50.15 ms; and workspace switches
  Learn 175.60, Architect 566.35, Build 84.69, Simulate 88.55, Code 109.91
  and Review 117.95 ms.
- `node tools/browser-ide-acceptance.cjs` passed cross-category physical
  placement, terminal wiring, movement, rotation, zoom/pan, undo/redo and
  persistence. After reload it searched and placed XL6009 through the lazy
  registry and searched it again after a second reload; page errors and failed
  requests were both zero.
- Academy/Universe, release-workspace and offline lifecycle browser journeys
  passed through the same handler-routed production resources. Full regression
  result: 297 tests passed, 0 failed.

## Engineering correction

`canvas.js` now resolves connector/component hits from screen coordinates when
an SVG pointer event arrives without a target and clears stale buttonless
gestures before panning. This is shared infrastructure and does not add
component-specific wiring logic.

## Limitations

First Architect normalization and exact placement exceed the aspirational
100 ms budget on this machine; startup varies with Chromium cache/process
state. Direct localhost socket navigation remains the documented external
blocker. No hardware or external-network performance claim is made.

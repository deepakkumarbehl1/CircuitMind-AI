# Touch acceptance — 2026-12-19

## Verification

- Command: `node tools/browser-touch-acceptance.cjs`
- Transport: handler-routed Chromium mobile context (`390×844`, touch
  enabled), with CDP touch events against the production canvas.
- Result: `touchPan=true`, `touchMovement=true`, `touchMultiSelect=true`,
  `selectedGroup=2`, `touchGroupMovement=true`, 3 physical parts placed,
  `touchTerminalsExposed=2`, `touchWiring=true`, 1 wire and 0 page errors.
  The movement assertion uses a real touch drag on the generic `.part-hit`
  target and observes a changed component transform; terminal-aware canvas
  framing was introduced in checkpoint `35725f0`.

## Limitation

Crossing-specific editing remains a separate canvas acceptance item: wires are
still attached only to documented terminals and crossings are not implicitly
connected. Desktop click/drag wiring remains verified by the IDE acceptance.

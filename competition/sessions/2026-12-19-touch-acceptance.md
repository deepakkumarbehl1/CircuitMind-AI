# Touch acceptance — 2026-12-19

## Verification

- Command: `node tools/browser-touch-acceptance.cjs`
- Transport: handler-routed Chromium mobile context (`390×844`, touch
  enabled), with CDP touch events against the production canvas.
- Result: `touchPan=true`, `touchMovement=true`, 3 physical parts placed,
  `touchTerminalsExposed=2`, `touchWiring=true`, 1 wire and 0 page errors.
  The movement assertion uses a real touch drag on the generic `.part-hit`
  target and observes a changed component transform; terminal-aware canvas
  framing was introduced in checkpoint `35725f0`.

## Limitation

Multi-component touch movement and crossing-specific editing remain separate
canvas acceptance items. Desktop click/drag wiring remains verified by the IDE
acceptance.

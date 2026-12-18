# Touch acceptance — 2026-12-19

## Verification

- Command: `node tools/browser-touch-acceptance.cjs`
- Transport: handler-routed Chromium mobile context (`390×844`, touch
  enabled), with CDP touch events against the production canvas.
- Result: `touchPan=true`, 3 physical parts placed, `touchTerminalsExposed=2`,
  `touchWiring=true`, 1 wire and 0 page errors after terminal-aware canvas
  framing in checkpoint `35725f0`.

## Limitation

Touch-specific multi-component movement and crossing-specific editing remain
separate canvas acceptance items. Desktop click/drag wiring remains verified by
the IDE acceptance.

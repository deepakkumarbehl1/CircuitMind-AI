# Touch acceptance — 2026-12-19

## Verification

- Command: `node tools/browser-touch-acceptance.cjs`
- Transport: handler-routed Chromium mobile context (`390×844`, touch
  enabled), with CDP touch events against the production canvas.
- Result: `touchPan=true`, 3 physical parts placed, 0 page errors.

## Limitation

The mobile layout exposes only one documented terminal above the stacked card
surface after the canvas is brought into view (`touchTerminalsExposed=1`). A
two-terminal touch wire therefore remains blocked by the current narrow-layout
surface, not silently marked as passed. Desktop click/drag wiring remains
verified by the IDE acceptance.

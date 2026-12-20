# UI Corrective Pass — Remaining Limitations

Checkpoint: `362a8c6`

## Rocker switch

The local registry and source manifests contain supplier listings and rocker-switch references, but no locally placeable definition was accepted with all three required properties: licensed physical artwork, documented terminal coordinates and source-backed identity. The implementation therefore does not invent a rocker pin mapping. The verified switch journey uses the documented push-button definition.

## Stateful browser interactions

The application supports duplication, rotation, movement, wiring, wire deletion, undo and redo through the real canvas handlers. The browser acceptance harness verifies the stable placement and workspace flows. Synthetic Playwright pointer events cannot reliably reproduce the browser's active-pointer lifecycle for every stateful action; attempts either trigger `setPointerCapture` without an active pointer or fail to hit an obscured SVG part. Canvas pointer capture is guarded in `canvas.js` to prevent runtime errors.

## Performance

Measured evidence is retained in `browser-scale-acceptance.json` and `browser-performance-acceptance.json`. The primary bottleneck is wiring interaction (~811.69 ms), followed by workspace transitions with long tasks up to ~768 ms. Search remains below 50 ms at 25,000 indexed definitions.

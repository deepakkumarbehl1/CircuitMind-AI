# Studio and project journey verification

The production browser journeys passed on the current working tree. No preview HTML or injected project state was used.

## Animated wires

In Circuit Studio, connect terminals normally to see the thin route draw. Open **Edit tools → Animate wires** to enable motion and **Replay wire drawing** to trace existing wires in connection order. The live preview follows the same route as the committed wire. Reduced-motion settings disable animation.

[Animated browser capture](demo/wire-drawing.webp) · [Wired Studio](demo/02-wired-studio.png) · [Replay verification](../wire-replay/README.md) · [Live preview verification](../live-wire-preview/README.md)

## End-to-end demonstration

Run `node tools/browser-competition-demo.cjs` with Chrome and Playwright installed. Set `CHROME_PATH` if Chrome is in a nonstandard location. The script starts and cleans up an isolated loopback server and writes to this demo directory. Set `CIRCUITMIND_EVIDENCE_DIR` to use another directory.

The journey creates a blank project, places the Adafruit BME280 and ESP32-S3 Reverse TFT Feather, adds a virtual supply, wires four connections using the mouse, replays the wires, visits Build and runs the engineering review, runs the BME280 register probe, opens Firmware Studio, exports the project and verifies reload. [Results](demo/report.json) · [Export](demo/project.json) · [Review](demo/04-engineering-review.png) · [Probe](demo/05-register-probe.png) · [Firmware](demo/06-firmware-studio.png)

The probe uses synthetic calibration and raw counts. It does not emulate firmware, timing, noise or physical hardware. Opening Firmware Studio does not establish compilation.

## Other checks

- [IDE journey](ide/browser-ide-acceptance.json) covers placement, mouse wiring, editing, undo/redo, zoom, rotation, lazy loading and reload.
- [Release journey](release/browser-release-acceptance.json) covers seven workspaces at 1920, 1366, 1024, 768 and 390 pixels.
- [Production screenshots and checks](visual/evidence.json) include empty Studio, XL6009 search and placement, seven components, controller inspection, firmware and grouped findings.
- [Registry audit](../current-goal/README.md) separates source agreement, interactive terminal checks, generic templates and manufacturer verification. [Header follow-up](../header-documentation/README.md) verifies P4 header functions while leaving physical positions provisional.
- [Static triage](../../../STATIC_FINDINGS_TRIAGE.json) contains 176 classified records. The [HTML review](../../../STATIC_HTML_FLOW_REVIEW.json) covers the matching 33 signals with scope and limitations.

The full library is not manufacturer-certified. Source-matched artwork and generated illustrations do not establish exact physical board geometry. Electrical and simulation coverage remain partial.

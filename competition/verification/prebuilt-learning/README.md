# Pre-built Studio learning guides

The production Pre-built Studio contains thirteen original guides in `prebuilt-articles.js`: seven existing climate, distance, divider and loopback guides plus six Beginner guides covering breadboards, LED current limiting, push-button inputs, capacitor decoupling, first-sensor reading and safe low-voltage power. Each guide is data-driven and includes a parts list, pin table, wiring steps, starter code where applicable, tests, common mistakes, safety notes, a practice challenge and primary HTTPS documentation links. Beginner diagrams are original inline SVG step animations with play/pause and previous/next controls. Each guide's Open project action calls the existing Pre-built builder and Circuit Studio importer; teaching-model projects are explicitly labelled as educational abstractions.

## Browser evidence

`node tools/browser-prebuilt-learning.cjs` used a real local HTTP server and Chromium with reduced motion. The recorded report in [report.json](report.json) shows 9 Beginner guide cards, source links, a successful Climate logger project open, an animated Breadboard basics guide with working step controls, reduced-motion CSS, all six new Beginner project imports, a 390px responsive viewport with no horizontal overflow, and zero page errors or failed requests. The existing seven-project lifecycle remains covered by `tools/browser-prebuilt-studio.cjs`; teaching-model projects are explicitly labelled and covered by `prebuilt-studio.test.js` and this browser acceptance.

The guides are original educational content. They cite official Adafruit and Espressif documentation and do not redistribute third-party photographs; the project artwork uses the already licensed repository assets and existing attribution records.

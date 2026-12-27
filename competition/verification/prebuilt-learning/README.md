# Pre-built Studio learning guides

The production Pre-built Studio contains seven original guides in `prebuilt-articles.js`: Climate logger, Humidity monitor, DC voltage divider, Dual climate station, Distance monitor, Environmental ranging hub and Analog loopback bench. Each guide is data-driven and includes a parts list, exact pin table, wiring steps, starter code, tests, common mistakes, safety notes and primary HTTPS documentation links. Each guide's Open project action calls the existing exact-variant Pre-built builder and Circuit Studio importer.

## Browser evidence

`node tools/browser-prebuilt-learning.cjs` used a real local HTTP server and Chromium. The recorded report in [report.json](report.json) shows 3 Beginner guide cards, 3 source links, a successful Climate logger project open, a 390px responsive viewport with no horizontal overflow, and zero page errors or failed requests. The full seven-project lifecycle remains covered by `tools/browser-prebuilt-studio.cjs`.

The guides are original educational content. They cite official Adafruit and Espressif documentation and do not redistribute third-party photographs; the project artwork uses the already licensed repository assets and existing attribution records.

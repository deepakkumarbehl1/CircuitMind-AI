# Static runtime and startup acceptance — 2026-12-27

## Scope

This record covers the reproducible runtime defects found in the static-serving and startup audit: missing `/index.html`, blocking browser confirmations, a hard-coded PDF address, missing page metadata/favicon, and render-blocking startup scripts. It does not replace the broader performance record.

## Before/after measurements

Measurements use `node tools/browser-load-metrics.cjs` with handler-routed Chromium at 1366×768. A cold sample is the first navigation in a fresh page; warm is a reload in the same page. The pre-change sample was taken before the server-side `defer` transform.

| Metric | Before | After |
|---|---:|---:|
| Cold DOM/startup ready | 2166.81 ms | 931.87 ms |
| Warm reload/startup ready | 485.91 ms | 405.94 ms |
| Cold HTTP requests | 83 | 83 |
| Warm HTTP requests | 84 | 86 |
| Static startup scripts | 76 | 80 runtime elements (72 initial/deferred; 4 optional loader elements are dynamically added) |

All source startup scripts are now emitted with `defer` in document order. This removes parser-blocking execution without changing dependency order. The scripts remain allowlisted, compressed and ETag-cacheable; optional modules continue to load through the existing bounded lazy loader. The current request count disproves the stale “76 cold-load requests” figure as a current measurement; it is not treated as a defect by itself.

## Functional evidence

- `node --test server.test.js startup.test.js static-assets.test.js`: focused tests passed.
- `node tools/browser-confirm-dialog.cjs`: Cancel, Approve and Escape actions passed in Chromium with no page errors.
- `node tools/browser-startup-smoke.cjs`: normal, optional-unavailable, optional-timeout, invalid-saved-workspace, legacy migration, saved evidence, safety/BOM and correction/undo scenarios passed.
- `node tools/browser-release-acceptance.cjs`: all six workspaces, responsive viewports, dialog focus restoration/tab loop, project journey, Mentor context and export/reload passed with zero page errors and failed requests.
- `npm test -- --test-reporter=dot`: the completed full suite remained green (558 tests in the completed run).

## Fixed defects

- `/index.html` now aliases `/` and the local favicon is allowlisted.
- Description, Open Graph title/description/type and favicon metadata are present.
- `discovery.js` and `editor.js` use the shared accessible dialog rather than native `confirm()`.
- Dialog state resets its return value, so Escape cannot inherit a previous approval.
- PDF file guidance no longer embeds `127.0.0.1:4178`.

## Limitations

Direct localhost socket browser navigation remains an external environment blocker; the reproducible handler-routed browser path is the accepted local evidence. The four optional scripts inserted by the lazy loader are intentionally dynamic and are not counted as initial parser-blocking scripts.

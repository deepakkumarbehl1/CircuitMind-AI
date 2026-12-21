# CircuitMind AI end-to-end quality audit — 2026-12-21

## Execution boundary

- Checkout: `codex/visual-usability`
- Commit: `86bdf9869bc6209ea99c13f11c6d3bfe558c4fc0`
- Start command: `npm start`
- Reported server address: `http://127.0.0.1:4178`
- Browser: Google Chrome at `C:/Program Files/Google Chrome/Application/chrome.exe`; Playwright dependency `1.66.0`.
- Server-handler Chromium journeys exercised the production request handler and real DOM/scripts/styles. A direct browser navigation to the live address timed out in this environment; this is recorded as an environment limitation, not a passing direct-socket test.
- `file://` remains unsuitable for full acceptance because opaque-origin storage and relative/server-backed behavior are not equivalent to the supported local-server path.

## Coverage matrix

| Area | Scenarios exercised | Result | Evidence |
|---|---|---|---|
| Learn/Home | Empty project, navigation, project controls, recent-project state, responsive layouts | Passed | `tools/browser-visual-acceptance.cjs`; `browser-control-inventory.cjs` |
| Architect/Circuit Studio | Library open/close, search, component placement, artwork, terminals, wiring, movement, rotation, deletion, undo/redo, zoom/pan, duplicate/lock/align/distribute/snap, reload | Passed for exercised fixtures | `browser-visual-acceptance`, `browser-ide-acceptance`, `browser-control-inventory` |
| Build Planner | Build route, power/architecture panels and contextual controls | Passed | Visual journey and control inventory |
| Simulate | Instrument drawer/layout, simulation controls, virtual-lab path | Passed for supported fixtures | Visual journey; existing virtual-lab evidence |
| Firmware Studio | Controller selection, single/multi-controller UI and unsupported target messaging | Passed for exercised fixture | Visual journey |
| Engineering Review | Findings view, scan, warning panel, Mentor tools, responsive layout | Passed for exercised fixture | Visual journey; warning and pre-purchase journeys |
| Academy | Route, lesson rendering and evaluation path | Passed | Existing visual journey and regression suite |
| Empty project | New/blank canvas, no controller, empty-state artwork | Passed | Visual journey |
| Normal/populated project | Seven representative physical parts and 40+ terminals | Passed | `browser-ide-acceptance.json`, visual screenshots |
| Incomplete electrical evidence | Unknowns, missing evidence and warning classification | Preserved explicitly | CircuitGuard/Smart Warning evidence; no safety certification claimed |
| Imported/saved project | Save/reload and persistence paths | Passed for covered browser fixtures | IDE and warning journeys |
| Malformed import | Schema rejection and bounded import behavior | Passed in existing regression coverage; not repeated in this audit | `workspace.test.js`, project-recovery evidence |
| Desktop/tablet/mobile | 1366×768, 1920×1080, 1280×720, 1024×768, 768×1024 and 390×844 | Passed for visual/overflow checks | `browser-visual-acceptance.cjs` |
| Rapid clicks/extreme zoom/long-session stress | Not fully covered | Untested | Requires a dedicated bounded stress run |

## Confirmed defects and corrections

1. Duplicate placement identity: `canvas.js` reused catalog IDs for repeated placements. `components.js` now allocates a collision-free suffix against existing loads; `physical-engine.test.js` covers repeated IDs.
2. Stale control inventory: the test expected a removed `Components` button. It now accepts the current `Add component` control and current instrument control labels.
3. Stale warning fixture: it expected an implicit legacy board at node `-1`. The fixture now places an explicit ESP32-S3 controller and targets its actual node/pad mapping while preserving the real CircuitGuard assertion.
4. Stale pre-purchase fixture: it attempted to open the Mentor dock on a route where the inspector is hidden. It now opens the Review engineering-tools group before interacting with Mentor.

## Actual results

- Focused physical-engine tests: 7/7 passed after the instance-identity fix.
- Full regression suite: 341/341 passed.
- Visual journey: passed with seven populated parts, no image failures, no page errors, no failed requests, and no responsive overflow in the tested viewports.
- IDE journey: passed XL6009 search/place/reload, 8 visible placements, 40 terminals, one wire, editing controls and zero page errors.
- Warning journey: passed real `CM-PIN-001` warning creation, locate, resolution, reload reevaluation, mobile visibility, zero page errors and zero failed requests.
- Pre-purchase journey: passed deterministic analysis with 3 components, 3 findings, 1 requirement, 2 inventory gaps, zero page errors and zero failed requests.
- Direct live-browser navigation to `127.0.0.1:4178`: blocked by environment timeout despite `npm start` reporting the address.

## Visual and electrical findings

- XL6009 is represented by a searchable physical definition with six terminals in the IDE journey; no IC/module identity failure was reproduced in the covered path.
- Generic artwork fallbacks remain labelled and placement-eligible when source artwork is unavailable or quarantined. This is honest fallback behavior, not proof of authentic manufacturer artwork.
- Small components and labels remained visible in the audited screenshots; no overlap or terminal obstruction was reported by the IDE journey.
- Firmware fields remain explicit when a controller assignment is unsupported or incomplete; no undefined-value defect was reproduced in the covered controller journey.
- CircuitGuard findings remain conservative: missing evidence and unknown specifications are not silently converted to safe. The populated screenshot’s 26 findings are evidence-review items, not 26 confirmed hazards.

## Remaining limitations

- Direct browser access to the running localhost server remains unverified in this environment; handler-routed browser evidence is not a substitute for that acceptance path.
- Hardware upload/telemetry, live external retrieval, OCR, and unavailable toolchains remain outside this audit.
- Rapid-action stress, malformed-import browser interaction, full keyboard traversal of every drawer, touch terminal wiring, long-session memory and frame-by-frame visual parity remain incomplete.
- The legacy `browser-release-acceptance.cjs` is known to target pre-redesign controls; the current visual/control journeys are the applicable evidence.

No claim of a completely error-free website is made.

# Milestone 0 — local stabilization checked, M1 next

## Functional Studio repair and IDE integration (2026-12-15)

- Production script integration includes the contextual Mentor adapter (`index.html` → `mentor.js` → `mentor-ui.js` → `studio.js`).
- Generic asset-backed components remain visible under failed asset requests through an explicit fallback; the generic canvas adds a transparent body hit target for movement while preserving terminal hit targets.
- Repeated click placement uses a bounded two-column grid beside the controller. Drag placement remains available and uses the actual canvas point.
- The production stylesheet enforces `[hidden]` globally so inactive workspace views cannot push the active Architect canvas out of the viewport.
- Architect opens the searchable component library by default while retaining the collapsible rail; handler-routed browser acceptance asserts the visible filter.
- Registry-wide handler-routed browser evidence: `node tools/browser-registry-smoke.cjs` audited all 3,182 indexed variants through the generic renderer, terminal validator and placement check, then selected eight source/terminal-density samples, placed eight loads with 135 terminals, wired, rotated, removed, undid/redid, reloaded and persisted with 0 failed requests and 0 page errors. Direct loopback remains a separate blocker.
- Offline Chromium evidence: `node tools/browser-offline-smoke.cjs` passed startup, data-selected placement of seven categories, visible rendering, wiring, movement, rotation, removal, undo/redo, and Mentor connection with 0 functional errors and 0 failed requests. `node --test` passed 252/252.
- Production IDE browser evidence: `node tools/browser-ide-acceptance.cjs` passed the Architect canvas with the searchable library visible; data-selected placement of two resistors plus capacitor, HC-SR04, XL6009, battery, DRV8833 and ESP32-S3 variants; nine visible parts exposed 82 terminals; zoom/pan, bounded movement, rotation, wiring, removal, undo/redo and localStorage save/reopen persistence passed with 0 page errors; viewport screenshots were captured at 1366×768 and 1920×1080.
- Direct localhost browser acceptance remains external-blocked and is recorded in `development/EXTERNAL_BLOCKERS.md`; no browser pass is claimed for that path. The actual-process procedure is in `development/MANUAL_BROWSER_ACCEPTANCE.md`.

## Startup repair (2026-12-15)

The HTTP static allowlist omitted the startup entry point and several electrical scripts referenced by the frontend. A separate Chrome reproduction reached `enrichment.js:7` and raised a TypeError because adjacent immediately invoked functions were not separated. The electrical evidence observers also rewrote their own observed subtree, which could starve the frontend event loop once those scripts were served.

The server now serves the required entries under its existing static allowlist and CSP, returning a bounded 404 for missing optional files. Studio initializes before optional enrichment loads, reports optional failures, and lazily loads legacy KiCad data when the library opens. The startup test checks the HTTP script contract. The browser acceptance command is `node tools/verify-acceptance-gates.cjs --browser-startup` with Chrome and Playwright available. The live run on `http://127.0.0.1:53187/` passed normal startup, optional 404, optional timeout, invalid workspace preservation and saved electrical evidence. The full Node suite passed 149 tests. Electrical safety Goal work remains paused.

## Datasheet intelligence — binary PDF workflow (2026-12-15)

The Electrical Intelligence inspector now accepts binary PDF uploads through the existing PDF.js document pipeline. Selectable text is reduced to bounded, page-labelled evidence rows and sent to `/enrich-rows`; the enrichment engine preserves field confidence, source pages, conflicts and explicit unknown/scanned-content status. Enriched profiles are attached to the selected variant, persisted with the project edit path and trigger the normal CircuitGuard reassessment. Uploads retain the existing 25 MB PDF/signature checks; the backend applies bounded JSON and row limits and returns safe errors. `node --test` passes 77 tests. Browser acceptance is reproducible with `tools/browser-datasheet-smoke.cjs` but remains pending where loopback/browser sandbox access is unavailable.
Baseline a0f4306 passed 46 tests. See TEST_REPORT.md for 54 passing tests and browser observations. Firmware, single-owner access and project scan are previews. engine.js remains authoritative for circuit checks, studio.js for interaction, sheets.js for provisional evidence. Recursive checks are limited to modeled dependencies. Six supplied directives and earlier discovery request preserved. 16 local skills detected by Codex. No release signoff.
# Electrical safety audit (f292af9)

The requirement-by-requirement matrix is in `ELECTRICAL_SAFETY_ACCEPTANCE_MATRIX.md`. The audit confirms the regression suite is green but identifies partial/missing ADC, SPI, GPIO capability, component-rating and correction-isolation coverage. These are not claimed complete in this audit.

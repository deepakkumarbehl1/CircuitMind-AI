# December 14, 2026 — first prototype
Understand — Students may have no API budget or GPU. The rover example needs repeatable engineering checks.
Plan — Run rules in the browser and isolate optional local explanations from findings.
Build — Codex created a standalone Git repository, static editor, audit engine, optional Ollama adapter and local server.
Test — node --test passed 6 cases on Node 26.13.0. HTTP smoke check returned 200 for the page and both scripts and 404 for /.git/config.
Review — Initial test failed due to inherited module settings. Added independent package configuration and reran tests.
Document — README includes limitations and startup instructions.
Pending — Browser interaction, live model and hardware verification, formal review, shipping and automation. Capture actual model and effort settings from session records before submission. No score or completion claim.
Dashboard iteration — Adapted the Dashboard V60 reel to circuit data. Verified Overview, Studio findings, Power and missing-key feedback in a browser. Tested OpenRouter routing, quota filtering, rate limits and origin enforcement with mocks. No live provider key used.
Studio iteration — Browser drag of rear sonar from 4 to 6 changed three findings to two. Undo, redo, component insertion and reload verified. Restored original study. Click insertion overlap addressed with an empty-slot search. All 12 Node tests passed including placement and conflict regression.
I2C iteration — Reviewed Adafruit breakout guides. Verified the offline three-sensor preview and insertion, duplicate 0x76 alert and undo in browser. 16 tests passed. Ollama generation and hardware remain untested.
Stage 2 — Indexed 4896 RoboCraze and 6127 QuartzComponents URLs. Robu returned 403. Fixed short-token false positives in ESP32 P4 search. 20 tests passed. Browser confirmed seven P4 links for both spellings and missing-part form prefill. No physical verification.
Stage 3 — Tested ESP32 P4 and TPS7A02 through real network calls. Browser confirmed an offline miss for TPS7A02, TI PDF retrieval, correct save form prefill, and stale result clearing after query changes. 26 automated tests passed, including mock failures and origin enforcement.

Stage 4 iteration — 12,204 product URLs imported from two Evelta public product sitemaps, bringing total indexed links to 23,227. ESP32-P4 returned 5 Evelta links. Browser test retrieved a TPS7A02 PDF through live discovery, scanned 48 pages, returned 520 candidate lines, selected a line and rendered page 1. Not a count of verified specifications. 31 automated tests passed. Local file picker and saved evidence persistence have not been exercised end to end.

Scope review against original 15 features
- Partial: visual builder, two-sensor architect, limited automatic pin allocation, single-rail estimates, limited safety audit, datasheet evidence, signal diagram, JSON export.
- Missing: firmware generator, compiler, serial debugger, owned-stock inventory, BOM, decision history, live hardware dashboard.
- Next integration target: one documented controller and two modules through editing, audit, firmware generation, compile, report and hardware validation. Multiple controllers and cross-circuit checks are still open.

Workspace iteration — Migrated the existing rover locally and confirmed the three original findings and GPIO 4, 4 and 8 assignments. Browser-created a separate Dual-controller example with Main (ESP32-P4) and Sensors (RP2040), reload-tested one UART link and switched between projects. Offline draft used GPIO 2 and 3 after GPIO 1 was reserved. Three example sensors added. Unknown inputs remain open. Node test suite passed 36 tests. This is a logical example without hardware validation.
Symbol iteration — Loaded the 36-page ADXL345 manufacturer PDF. Selected SDA and SCL from page 6. Reviewed two generated sockets, saw two unassigned warnings, tested GPIO 1 versus UART, and undid test changes. Controller extraction and J1 mapping covered by unit tests, not physical verification.
Engineering verification — 46 automated tests passed. Browser verified V4 preview with four findings, rear sonar reassignment from GPIO 4 to GPIO 1, three remaining findings after application and restoration via Undo. This was a model test only. The added fourth finding before the edit is the missing output comparison for the LED chain. Confirmed coverage labels and restored the dual-controller project.

2026-12-14 Asia/Kolkata — 54 tests passed, 16 project skills discovered, Arduino Uno build passed. See competition/CODEX_EVIDENCE_PACK.md and TEST_REPORT.md for scope, ESP timeout and browser evidence.

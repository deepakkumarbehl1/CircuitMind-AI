# Codex evidence
[Owner prompt record](prompts/2026-12-14.md) → [requirements](../development/REQUIREMENTS_REGISTRY.md) → [queue](../development/TASK_QUEUE.md) → [journal](daily-logs/2026-12-14.md) → [tests](../TEST_REPORT.md).
Skills were installed from the pinned GitHub paths using the bundled installer download mode into ignored staging. Activated docs and CSV only, compared retained references to separately downloaded source bytes, retained licenses and notices. No external hooks ran. All 16 passed creator validation and were returned by the local app-server. See [registry](../SKILL_REGISTRY.md). Check git log --oneline for exact local revisions. No public release, telemetry capture or full transcript claimed.
Local commit 716ef56 records the pinned skills, memory protocol and original directives. The registry includes 183 section-level entries after indexing the earlier discovery attachment.

## Session index

The additive session evidence records are indexed in [`sessions/README.md`](sessions/README.md). The 2026-12-15 evidence-only Goal records its available thread metadata, original objective, tool activity, Git-history command, parallel-session limitations and explicit unknowns without overwriting prior evidence or fabricating model, reasoning, transcript or usage data.

## Electrical integration checkpoint (2026-12-15)

Checkpoint `63964c7` was integrated with the current main application without replacing newer physical-library, discovery, firmware, simulation or virtual-instrument work. The bounded power-tree module is loaded before CircuitGuard, served through the existing static allowlist and exposed through Studio coverage. The combined integration suite recorded 80 passing tests and 0 failures across electrical safety, power-tree analysis, startup/static serving, firmware/access, simulation and server compatibility. Browser, hardware and outbound-network limitations remain separately recorded; no unsupported acceptance is claimed.

## AI Engineering Mentor integration checkpoint (2026-12-15)

Checkpoint `4d828ba` was integrated into the latest main application without replacing the parallel six-workspace UI. The stable `MENTOR_API.md` contracts are consumed by `mentor-ui.js`; Studio supplies project topology, CircuitGuard findings, registry data and simulation context, while approved correction proposals route to the existing review workflow. The static `/mentor.js` resource is served by the existing allowlist. `node --test mentor.test.js mentor-ui.test.js server.test.js startup.test.js` passed 20/20. Browser loopback remains separately blocked and no browser pass is claimed.

## Functional Studio and IDE integration checkpoint (2026-12-15)

The served `index.html` now loads `mentor-ui.js` in the production script order. Generic physical artwork remains source-backed; unavailable artwork uses a labelled fallback instead of disappearing, and an invisible body hit target preserves movement while connector contacts stay on top. Click placement uses a bounded grid. `node tools/browser-offline-smoke.cjs` exercised the actual production DOM/scripts/styles with data-selected ESP32-S3, resistor, capacitor, HC-SR04, XL6009, battery and DRV8833 records: seven visible placements, one wire, movement, rotation, removal, undo/redo and contextual Mentor connection passed with no functional errors or failed requests. The opaque-origin storage warning and localhost browser restriction remain explicitly unclaimed limitations. Full regression result: 252/252.

The follow-up `tools/browser-ide-acceptance.cjs` exercised the redesigned Architect canvas in Chromium through the real server request handler. It data-selected two resistors plus capacitor, HC-SR04, XL6009, battery, DRV8833 and ESP32-S3 variants, verified nine visible parts with 82 terminals, bounded movement, 90° rotation, documented terminal wiring, removal, undo/redo, save/reopen persistence and screenshots at 1366×768 and 1920×1080. Evidence: `browser-ide-acceptance.json`; result shell=true, Architect canvas visible, 1 wire, 7 persisted loads and 0 page errors. Direct loopback socket access and registry-wide random browser acceptance remain separately blocked.

The registry-wide follow-up `tools/browser-registry-smoke.cjs` uses the same real server handler and Chromium path for data-selected samples across Fritzing/Adafruit source and minimal/small/medium/dense terminal buckets. Evidence: `browser-registry-acceptance.json` and `.review/visual/registry-1366.png`; result 8 placed loads plus the board, 135 terminals, 1 wire, 90° rotation, undo/redo, reload persistence, 0 failed requests and 0 page errors. Direct localhost socket navigation remains separately blocked.

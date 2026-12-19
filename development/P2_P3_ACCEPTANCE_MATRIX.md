# P2/P3 Acceptance Matrix

This matrix is the canonical completion audit for the professional-environment
goal. It records the current main-checkout evidence without inferring results
from the parallel component/electrical/firmware worktree.

| ID | Requirement | Status | Implementation and evidence | Integration result | Remaining limitation |
|---|---|---|---|---|---|
| P2-01 | Startup, keyboard input, component search, placement, wiring, zoom and six-workspace responsiveness are measured before/after | Verified with measured limitations | `catalog.js`, `studio.js`, `discovery.js`, `mentor-ui.js`; `tools/browser-performance-acceptance.cjs`; `development/PERFORMANCE_ACCEPTANCE.md`; gate `APP-PERFORMANCE-LOCAL` | Latest post-loader handler-routed Chromium run recorded startup 1444.30 ms, component search 382.82 ms, placement 971.69 ms, wiring 331.33 ms, movement 50.12 ms, zoom 50.65 ms and all six workspace timings; 302 Node tests pass with no page errors or failed requests | Architect normalization, exact placement, Review scan and documentation opening exceed the aspirational 100 ms budget; cache/process timing variance is retained rather than hidden |
| P2-02 | Professional canvas editing and large-circuit interaction | Verified | `canvas.js`, `components.js`; `tools/browser-ide-acceptance.cjs`; `tools/browser-touch-acceptance.cjs`; `tools/browser-crossing-acceptance.cjs`; gates `APP-IDE-BROWSER`, `APP-TOUCH-MOBILE`, `APP-CROSSING-LOCAL`, `APP-SCALE-PERFORMANCE-LOCAL` | Placement, wiring, movement, rotation, selection, duplication, alignment, distribution, locking, snap, net highlighting, touch group movement, explicit crossing connect/separate with reload persistence and 10k/25k scale fixtures are verified | Direct localhost socket remains blocked; crossings are only connected after explicit marker activation |
| P2-03 | Shared project workflow across all six workspaces | Verified | `studio.js`, `startup.js`, `tools/browser-release-acceptance.cjs`, `competition/sessions/2026-12-19-shared-workspace-journey.md` | Architect → Build → Review → Simulate → Code → JSON export → reload preserves the same project; malformed import, snapshots, search, dirty-state protection and legacy migration are covered | Cross-device synchronization remains out of scope |
| P2-04 | Beginner Mentor, Academy and Smart Hardware Advisor interfaces | Verified | `academy.js`, `mentor.js`, `mentor-ui.js`, `hardware-advisor.js`, `studio.js`, `tools/browser-prepurchase-acceptance.cjs`; `academy-integration.test.js`, `mentor-ui.test.js`, `hardware-advisor.test.js`; `APP-UX-ACADEMY`, `APP-MENTOR-INTEGRATION`, `APP-PRE-PURCHASE-LOCAL` | Academy/Universe persistence, six Mentor tabs, source-safe purchasing links, contextual workspace guidance, late Academy hydration and circuit-free pre-purchase analysis with proposed hardware, controller, power source, inventory gaps and source/unknown evidence pass with zero page errors/failed requests. Pre-purchase browser result: 3 components, 3 findings, 1 requirement and 2 inventory gaps | Optional cloud tutor providers remain nonessential and local-first; only 3 exact source-backed electrical profiles are available, so unmatched specifications remain unknown |
| P3-01 | Accessibility, keyboard navigation and touch interaction | Verified with limitation | `canvas.js`, `tools/browser-keyboard-acceptance.cjs`, `tools/browser-touch-acceptance.cjs`, `tools/browser-crossing-acceptance.cjs`; gates `APP-KEYBOARD-LOCAL`, `APP-TOUCH-MOBILE`, `APP-CROSSING-LOCAL` | 185 Tab steps reach every visible non-dialog control; touch panning, single movement, two-component Multi-select movement and terminal wiring pass at 390×844; keyboard activation of the crossing marker is covered by the generic canvas handler | Direct localhost socket browser verification remains externally blocked |
| P3-02 | Reliability, error handling, safe project switching and release reproducibility | Verified | `startup.js`, `studio.js`, `academy-integration.test.js`, `server.js`, `tools/browser-startup-smoke.cjs`, `tools/release-snapshot-acceptance.cjs`, `APP-RELEASE-SNAPSHOT-LOCAL` | Optional dependency failures now include bounded/deduplicated early presentation-module loads; the eight-scenario startup smoke passed unavailable/timeout degradation, malformed workspaces, legacy migration, saved evidence and correction undo; dirty-state protection and tracked runtime mapping pass; 55 server resources have no missing/untracked mappings | Fresh-machine `npm ci`, direct socket and external toolchain checks remain release-operator steps |
| P3-03 | Complete user-facing project journeys and evidence records | Verified | `tools/browser-release-acceptance.cjs`, `tools/browser-ide-acceptance.cjs`, `tools/browser-academy-universe.cjs`, `development/ACTIVE_GOAL.md`, competition session records | Browser journeys cover physical search/placement/wiring, CircuitGuard, Mentor, simulation, firmware view, export and reload; evidence is indexed in `competition/EVIDENCE_INDEX.md` | Unsupported simulation states remain explicit and are not safety certification |
| P3-04 | Coordinated integration with the separate engineering worktree | Verified in isolated integration branch; promotion pending | `development/P2_P3_COORDINATED_INTEGRATION.md`, `development/P2_P3_INTEGRATION_REPORT.md`, engineering commits `0493c89..2aa9647` | Seven handoff commits were reviewed and cherry-picked cleanly into `codex/p2p3-integration`; 316 regression tests, 37 gates and integrated browser journeys pass; main and the engineering worktree remain unchanged | Direct localhost, external retrieval/toolchain and hardware limitations remain; promotion to `main` requires explicit user authorization |

## Required verification commands

```text
node --test
node tools/verify-acceptance-gates.cjs
node tools/browser-performance-acceptance.cjs
node tools/browser-ide-acceptance.cjs
node tools/browser-release-acceptance.cjs
node tools/browser-academy-universe.cjs
node tools/browser-offline-smoke.cjs
node tools/browser-touch-acceptance.cjs
```

The matrix deliberately distinguishes `Verified`, `Partial` and `Blocked`.
Passing local tests does not override the crossing-editing or external merge
limitations.

# P2/P3 Professional Environment Checklist

This is the active execution checklist for the comprehensive P2/P3 goal,
continuing from `3ede63c`. It preserves the completed physical-label,
registry-geometry, project-recovery and firmware checkpoints. Statuses are
evidence-based: `Implemented`, `Verified`, `Partial`, `Blocked` or `Not
Started`.

## Phase 1 — Runtime performance and scale

- [x] `Implemented` Lazy registry/supplier loading, paginated search and audit reuse.
- [x] `Verified` Startup, keyboard, search, placement, wiring, zoom and all six workspace timings are recorded in `PERFORMANCE_ACCEPTANCE.md`; the lazy XL6009 search/place path is verified after reload.
- [x] `Accepted with measured limitations` First Architect normalization and exact placement remain above the aspirational 100 ms budget in the current machine run; long tasks and variance are recorded, and this performance sub-goal is not being extended into repetitive optimization loops.
- [x] `Verified` Controlled 10k/25k registry and 25/50/100 placed-component scale fixtures run through the generic catalog and Studio renderer; isolated fixture evidence is recorded in `SCALE_ACCEPTANCE.md`.
- [x] `Verified` Bounded 20-cycle route/search session records Chromium heap support, reported heap delta, residual part/card counts, elapsed time and zero page errors; a multi-hour soak remains outside this local gate.

## Phase 2 — Professional canvas editing

- [x] `Verified` Generic placement, movement, rotation, wiring, zoom, pan, fit, selection zoom, undo/redo and persistence.
- [x] `Verified` Collision-aware placement and explicit label/artwork/terminal obstruction checks.
- [x] `Verified` Shift-click multi-select and independent group duplication are exercised in the IDE journey; duplicate undo restores the original count.
- [x] `Verified` Generic group movement now supports keyboard nudge with collision checks, and alignment controls are exposed and browser-verified; distribution controls are available but remain unverified for a three-component spacing case.
- [x] `Verified` Independent duplication, duplicate undo, component locking and lock-protected pointer movement are exercised in the IDE journey.
- [ ] `Partial` Snap-to-grid state persists and keyboard nudge uses the 16-unit snap grid; real mobile Chromium verifies touch canvas panning, but only one documented terminal is exposed above the 390px card stack, so touch terminal wiring and a pointer-drag snap delta remain partial.
- [x] `Verified` Generic net highlighting is available from the toolbar and shift-click, with Escape clearing the selection; handler-routed Chromium verifies the selected net without changing the netlist.
- [x] `Verified` Mobile Chromium uses the generic Multi-select control to select two physical components and move the group with a real touch drag; the same run verifies single-component movement, terminal wiring and zero page errors. `APP-CROSSING-LOCAL` verifies a generic crossing marker can explicitly connect/separate two wires, persists through reload and updates the shared virtual edge without automatic crossing connections.

## Phase 3 — Unified project/workspace workflow

- [x] `Verified` Shared project state across Learn, Architect, Build, Simulate, Code and Review.
- [x] `Verified` Bounded portable import, independent duplication and local snapshot recovery.
- [ ] `Partial` Malformed JSON rejection, snapshot restore, project search, historical snapshot selection and the beforeunload dirty-state guard are browser-verified; legacy-data switching remains partial.
- [x] `Verified` Architecture-to-Build transfer and shared-state invalidation are exercised in the release journey; the same placed circuit remains present after Build, Review, Simulate, Code, export and reload.
- [x] `Verified` Bounded project search preserves original project indices and is exercised after duplication; the recovery dialog now browser-selects a historical snapshot entry before restoring an independent copy.

## Phase 4 — Beginner and professional guidance

- [x] `Verified` Mentor adapter exposes recommendations, architecture, compatibility, BOM, troubleshooting and corrections.
- [x] `Verified` Academy lessons evaluate shared topology and preserve unknowns.
- [x] `Verified` Context-aware next-step guidance is present and non-empty across all six workspace routes; the release browser acceptance asserts the rendered `workspaceHint` at every tested viewport.
- [x] `Verified` Smart Hardware Advisor purchasing rows expose safe HTTPS source links when evidence provides one and an explicit offline/unavailable-source message otherwise; unit and release-browser checks cover both paths.

## Phase 5 — Accessibility, reliability and release quality

- [x] `Verified` Five viewport release checks, keyboard terminal interaction, accessible labels and separate hit targets.
- [ ] `Partial` Generic dialog focus restoration, Tab wrapping and reduced-motion behavior are browser-verified; full keyboard traversal across every non-dialog drawer and mobile terminal wiring remain partial.
- [ ] `Partial` Malformed/legacy project recovery and optional-service degradation are covered in core paths but need broader browser acceptance.
- [x] `Verified` Static allowlist, MIME, import bounds, local-first storage and security regression checks.
- [x] `Verified` Clean Git-snapshot runtime classification confirms 55 mapped resources, zero missing/untracked application files, the lockfile and `node server.js` start contract; fresh-machine `npm ci` and external source/toolchain blockers remain separate release-operator steps.

## Phase 6 — End-to-end integration and handoff

- [x] `Verified` Representative Academy, physical wiring, CircuitGuard, correction, simulation, firmware and documentation paths exist independently.
- [x] `Verified` One genuine multi-workspace journey covers Architect → Build → Review → Simulate → Code → JSON export → reload; Review and simulation outcomes remain explicit rather than being treated as safety certification.
- [x] `Verified` Coordinated integration was completed in the isolated `codex/p2p3-integration` branch from the reviewed engineering handoff; all seven commits cherry-picked cleanly, with main and the engineering worktree unchanged. Promotion remains an explicit authorization gate.
- [x] `Verified` Final P2/P3 acceptance matrix, controlled integration report, competition evidence index and session record are refreshed; 316 regression tests, 37 gates and the integrated browser journeys pass. Direct localhost, external retrieval/toolchain and hardware limitations remain explicitly recorded.

## Permanent boundaries

- Do not modify the parallel isolated importer, electrical-engine, simulation
  solver or compiler worktree.
- Do not retry unchanged direct-loopback, outbound-network, native-toolchain or
  hardware blockers. Keep them in `EXTERNAL_BLOCKERS.md`.
- Do not claim production readiness while marked `Partial`, `Not Started` or
  externally `Blocked` requirements remain.

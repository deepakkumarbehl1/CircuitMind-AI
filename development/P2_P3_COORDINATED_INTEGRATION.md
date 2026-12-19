# P2/P3 Coordinated Integration Checklist

This checklist records the controlled P2/P3 integration in an isolated
worktree. The `main` checkout and engineering worktree remain untouched.

## Integrated checkpoint

- [x] `main` remains the intended runtime repository and `npm start` serves its
  `server.js`; this branch is `codex/p2p3-integration` in
  `CircuitMind-AI/.worktrees/p2p3-integration`.
- [x] Performance checkpoint `548cbdc`, canvas checkpoint `1019e0f`, Advisor
  checkpoint `bc82aee` and accessibility checkpoint `3664a3a` are ancestors of
  the current branch.
- [x] Firmware acceptance checkpoint `76376ab` remains in history.
- [x] Academy (`academy.js`), Mentor, Architect, Circuit Studio and release
  evidence remain in the active tree.
- [x] Engineering handoff `codex/engineering-corrections` at `2aa9647` was
  reviewed and cherry-picked in order (`0493c89`, `dead283`, `beeda50`,
  `3a7d5e7`, `0dfda35`, `d0beb29`, `2aa9647`) with no conflicts. Main and the
  engineering worktree were not changed.
- [x] The compact Smart Hardware Advisor/pre-purchase form is integrated into
  the existing Mentor dock; it does not create a second workspace.

## Shared contracts to verify before any future merge

- [x] Universal registry definitions continue to enter the existing generic
  renderer and connector engine.
- [x] CircuitGuard receives the shared physical netlist and source-backed
  electrical profiles; unknown fields remain explicit.
- [x] Mentor consumes project, audit, simulation and correction snapshots
  through `MENTOR_API.md` without owning intelligence or layout.
- [x] Firmware Studio continues to use the shared project serializer and GPIO
  allocation contracts.
- [x] Login, import bounds, static allowlist and safe error handling remain on
  the current server path.

## Evidence commands

```text
node --test
node tools/verify-acceptance-gates.cjs
node tools/browser-ide-acceptance.cjs
node tools/browser-release-acceptance.cjs
```

Current integrated evidence: 316 regression tests, 37 unique acceptance gates,
IDE, release, Academy, registry, pre-purchase, offline and touch browser
journeys with zero page errors/failed requests. The registry audit reports
10,126 source definitions, 8,732 unique variants, 8,125 unique artworks and
3 exact source-backed electrical profiles; these counts are intentionally
separate. Direct
localhost socket acceptance remains in `EXTERNAL_BLOCKERS.md` and must be run
only in an environment with loopback browser access.

## Promotion gate

- [x] Review the source diff and run the integrated regression, gate and
  browser journeys; no shared-schema or serializer conflict occurred.
- [x] Record source checkpoints, integrated evidence and limitations in
  `P2_P3_INTEGRATION_REPORT.md` and the competition session index.
- [ ] Promote this branch into `main` only after explicit user authorization.

This branch is verified for controlled integration. Promotion is deliberately
not inferred from the passing tests or performed automatically.

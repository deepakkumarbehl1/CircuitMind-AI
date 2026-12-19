# P2/P3 Coordinated Integration Checklist

This checklist records the handoff boundary between the active `main` checkout
and the separate component/electrical/firmware worktrees. It does not merge or
modify those worktrees.

## Active main checkpoint

- [x] `main` remains the intended runtime repository and `npm start` serves its
  `server.js`.
- [x] Performance checkpoint `548cbdc`, canvas checkpoint `1019e0f`, Advisor
  checkpoint `bc82aee` and accessibility checkpoint `3664a3a` are ancestors of
  the current branch.
- [x] Firmware acceptance checkpoint `76376ab` remains in history.
- [x] Academy (`academy.js`), Mentor, Architect, Circuit Studio and release
  evidence remain in the active tree.
- [x] No parallel worktree changes were staged by this goal.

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

Current local evidence: 301 regression tests, 36 unique acceptance gates, IDE,
release, Academy, offline, touch and explicit-crossing browser journeys with
zero page errors/failed requests. Direct
localhost socket acceptance remains in `EXTERNAL_BLOCKERS.md` and must be run
only in an environment with loopback browser access.

## Deferred merge gate

- [ ] Obtain the parallel worktree checkpoint and author from its owning
  session.
- [ ] Review its diff for changes to `registry.js`, `electrical-*`,
  `power-tree.js`, `firmware.js`, `simulation.js`, `index.html`, `studio.js`
  and security-sensitive server code.
- [ ] Resolve shared-schema and serializer conflicts without replacing the
  current generic renderer, Mentor contracts or firmware acceptance.
- [ ] Run the evidence commands above plus the owning worktree's focused tests.
- [ ] Append the source checkpoint, merged commit, tests and unresolved
  limitations to `CODEX_EVIDENCE_PACK.md` before claiming integration.

Until the external checkpoint and review are available, this boundary remains
pending rather than inferred from conversation history.

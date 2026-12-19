# P2/P3 Controlled Integration Report

## Scope and boundary

The engineering handoff was integrated into the isolated branch
`codex/p2p3-integration` at `CircuitMind-AI/.worktrees/p2p3-integration`.
The runtime base was main checkpoint `3980550`. The engineering source was
`codex/engineering-corrections` at `2aa9647` in
`C:\Users\darsh\.codex\worktrees\engineering-corrections`.
No changes were made to `main` or the engineering worktree, and this report
does not authorize promotion.

## Source commits and integration result

The seven handoff commits were cherry-picked in order and without conflicts:

`0493c89`, `dead283`, `beeda50`, `3a7d5e7`, `0dfda35`, `d0beb29`, `2aa9647`.

The corresponding integration commits are `66d9241`, `aa0f710`, `c1e57be`,
`80aa169`, `8b7b696`, `81eec58`, and `2d5bdc9`.

## User-facing integration

The existing Mentor dock now includes a compact Smart Hardware Advisor
pre-purchase form. `mentor-ui.js` exposes stable `analyzePurchase()` and
report-rendering interfaces. It resolves exact registry candidates where
possible, attaches only exact source-backed profiles, preserves unknowns,
and renders findings, requirements, inventory gaps and source evidence in the
existing Mentor tabs. `studio.js` supplies the shared registry and electrical
profiles. No separate UI workspace or deterministic-engine rewrite was added.

## Verification evidence

- `node --test`: **316 passed, 0 failed**.
- `node tools/verify-acceptance-gates.cjs`: **37 valid gates; 41 focused
  checks passed**.
- Startup smoke: **8/8** scenarios passed, including optional failure/timeout,
  malformed workspace, migration, saved electrical evidence and correction
  undo.
- Release journey: all six workspaces, Mentor, export/reload and five viewport
  checks passed with zero page errors/failed requests.
- IDE journey: 9 visible parts, 84 terminals, 2 wires, rotation, undo/redo,
  reload and lazy XL6009 search/place passed.
- Registry journey: 8 data-selected Fritzing/Adafruit records across small,
  dense, minimal and medium terminal counts; 8 placed, 134 terminals, wiring,
  rotation, undo/redo and reload passed with zero page errors/failed requests.
- Touch journey: pan, movement, multi-select movement, terminal wiring and
  persistence passed.
- Academy/Universe: six cards and independent project persistence passed.
- Pre-purchase browser journey: **3 components, 3 findings, 1 requirement,
  2 inventory gaps**, visible results and Shopping-list integration, zero page
  errors/failed requests.
- Performance journey: startup **1973.70 ms**, keyboard input **64.97 ms**,
  component search **308.93 ms**, exact placement **1318.31 ms**, wiring
  **461.19 ms**, movement **45.56 ms**, zoom **50.59 ms**; all six workspace
  switches were measured. Long-task data is retained in
  `browser-performance-acceptance.json`.

## Actual registry counts

`node tools/registry-audit.cjs --json` reports:

| Measure | Count |
|---|---:|
| Source/imported definitions | 10,126 |
| Unique component variants | 8,732 |
| Unique physical artwork | 8,125 |
| Search-indexed definitions | 10,126 |
| Valid physical graphics | 10,126 |
| Valid terminal mappings | 10,126 |
| Placement-eligible definitions | 10,126 |
| Preserved duplicate records | 1,394 |
| Exact source-backed electrical profiles | 3 |

Physical validity is not treated as electrical completeness. The three exact
profiles remain the only profiles used as source-backed electrical evidence;
other fields remain explicitly unknown.

## Limitations

Direct localhost browser sockets remain blocked by the documented environment
restriction; the server-handler Chromium path is the reproducible local
acceptance path. Live manufacturer retrieval, OCR/scanned datasheets, physical
hardware, external toolchains and additional supplier archives remain in
`EXTERNAL_BLOCKERS.md`. First Architect normalization and exact placement are
above the aspirational 100 ms budget in the measured run; no repetitive
optimization loop is claimed. Promotion to `main` requires explicit user
authorization.

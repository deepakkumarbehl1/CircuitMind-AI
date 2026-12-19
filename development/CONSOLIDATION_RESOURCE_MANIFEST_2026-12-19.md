# CircuitMind AI consolidation resource manifest

This manifest records the controlled consolidation audit for `codex/p2p3-integration`.
The canonical application is the repository checkout, not a Codex worktree, archive,
cache, or parent Sigma project. No external resource was deleted or copied blindly.

## Canonical checkpoint

| Item | Result |
| --- | --- |
| Canonical repository | `C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI` |
| Integration worktree | `.worktrees/p2p3-integration` |
| Branch | `codex/p2p3-integration` |
| Baseline | `bc34eff` |
| Current local additions | Architect module and this manifest; commit only after verification |
| Main branch | `3980550`, preserved and not modified |
| Publication | Not performed; GitHub push and main promotion require explicit authorization |

## External resource inventory

| Original location | Classification | Already represented? | Migration decision | Verification |
| --- | --- | --- | --- | --- |
| `C:\Users\darsh\.codex\worktrees\*` | H — Git/Codex infrastructure | Feature commits are reachable from the integration history or are intentionally parallel | Keep worktrees outside the distributable repository; do not copy `.git` metadata | `git worktree list` inspected; no runtime code reads these paths |
| `C:\Users\darsh\Downloads\CircuitMind-AI-Component-Library-Expansion\CircuitMind-AI` | D/G — snapshot/development archive | Historical commit `f0bf14e` and its predecessors are ancestors of `bc34eff`; most snapshot files are untracked and stale | Preserve externally; do not import the 415 MB snapshot wholesale | 8,583 files / 415,269,994 bytes; snapshot HEAD `f0bf14e`; 72 worktree status entries |
| `D:\CircuitMind-review-archive` | D — source/regeneration archive | Current registry and provenance are already generated in-repository; archive remains a source option | Preserve externally and document lawful regeneration; do not duplicate the 0.816 GiB archive | 17,155 files / 876,661,692 bytes; core 11,992 files; Adafruit 1,103 files |
| Parent Sigma project (`...atelier-study...` except `CircuitMind-AI`) | G/H — separate project | No | Keep separate; it is not a runtime or build dependency | Parent has a different package/start command and is not referenced by the application |
| Arduino IDE/toolchains and local data directories | E/D — installable toolchain / local evidence | Only optional firmware compilation uses them | Keep external; use documented environment variables and bounded compiler checks | No toolchain is bundled or required for normal `npm start` |

## Snapshot reconciliation

The C component-library snapshot contains a mixture of uncommitted source files,
generated artwork and historical documentation. Selected file comparison against the
integration worktree found:

- `ENGINEERING_KNOWLEDGE_GRAPH.md` is byte-identical and already tracked.
- `coreLibrary.js`, `kicad.js`, `power-tree.js` and `KICAD-LICENSE.md` exist in both
  trees but differ; the integration versions are retained because they are the current
  branch implementations and pass the full regression suite.
- `additionalLibrary.js`, `expandedLibrary.js`, `packageLibrary.js`, `local-parts.js`,
  `engineering-profiles.js`, `engineering-audit.js`, `engineering-ui.js`,
  `physical-corrections.js`, `remote-physical.js`, `tools/compile-kicad-packages.cjs`,
  `ASSET_CREDITS.md` and `ELECTRICAL_PROFILE_ENRICHMENT.md` are snapshot-only paths.
  They were not copied because their snapshot status is uncommitted and the active
  branch already contains the corresponding current engines, manifests or generated
  registry output under different names. A future selective migration must compare a
  specific requirement and license before changing the active implementation.
- Snapshot-only `assets/parts/` artwork was not copied wholesale. The active registry
  uses content-addressed, safe assets and the registry audit is the source of truth for
  user-accessible physical definitions.

Historical commits `4b72c06`, `f9b52e9`, `fd43252`, `f44fea2` and `f0bf14e` are all
ancestors of the integration checkpoint, so their committed contributions are not
stranded exclusively in the snapshot.

## D-drive archive details

The archive is retained as an optional regeneration source, not a runtime dependency.
Its measured contents are 10,913 SVG, 4,530 FZP, 1,072 FZPZ, 338 JSON, 71 test,
59 PNG and other source/support files. The core and Adafruit trees retain their source
licenses; imported records must continue to carry source and attribution metadata.
The archive is intentionally not included in GitHub or the source ZIP. If regeneration
is required on another computer, copy only the licensed source trees and run the
documented importer with a pinned revision.

## Runtime/build/test classification

- **Runtime:** tracked HTML, CSS, JavaScript, registry data, safe artwork, local
  discovery fixtures and documentation/export logic. `npm start` serves only these
  repository-relative resources.
- **Build:** Node.js and the installable packages declared in `package.json` and
  `package-lock.json`; firmware toolchains are optional external tools.
- **Test:** `node --test`, Playwright and the tracked acceptance harnesses. Browser
  binaries are not bundled.
- **Library regeneration:** Fritzing/KiCad/Adafruit source archives and import tools;
  not needed to run the committed registry.
- **Development/optional:** Codex worktrees, `.review`, `.build`, `.arduino`,
  `node_modules`, local caches and generated downloads. None are mandatory runtime
  inputs and none belong in a distribution archive.

## External-path audit

Absolute Windows paths found by the audit occur only in historical evidence, blocker
records and manual acceptance instructions. No startup script, registry loader, asset
route or package script uses a personal C/D path. These evidence paths are retained for
authenticity but are not portability dependencies. No symbolic links or junctions were
found at the integration worktree root.

## Current registry evidence

The integrated registry audit reports 10,126 source definitions and searchable,
placement-eligible physical definitions, 8,732 unique variants, 8,125 unique artworks,
23,285 + 25,314 + 10 + 116,095 documented terminals by the reported source groups,
and 3 source-backed electrical profiles. Supplier listings, physical definitions and
electrical profiles remain separate counts; no supplier count is presented as an
interactive-component count.

## Architect consolidation

The isolated Architect contribution is integrated through `architect.js`, the static
allowlist, `studio.js` and the shared `architectureDesigner` host. It uses the existing
registry and `chooseHardware` placement seam, persists `project.architecture`, requires
explicit approval for physical transfer, and exposes a Mentor context snapshot. The
five-module regression suite is included in the normal `node --test` run.

## Distribution decision

The source ZIP must be produced from the final committed integration checkpoint with
`git archive`; this excludes worktrees, caches, credentials, local toolchains and the
external C/D archives. The ZIP path, entry count, byte size and SHA-256 must be recorded
in the final handoff after the checkpoint is committed. Main promotion and GitHub push
remain explicit manual actions.

## Verification evidence for this checkpoint

- `npm test`: **331 passed, 0 failed** on the integration worktree.
- Clean archive export `cm-portability-c7771fc`: `npm ci` installed 11 packages; the
  committed server returned HTTP 200 and served both `architect.js` and `startup.js`.
- Clean-export regression: **331 passed, 0 failed**.
- Clean-export browser journeys: startup (normal, timeout, optional failure and saved
  workspace recovery), release six-workspace journey, Smart Warning, Academy/Universe,
  Virtual Lab, pre-purchase, registry integrity and the Architect module/physical
  transfer journey all passed with zero page errors. The registry browser journey
  selected eight components across Fritzing and Adafruit categories and verified
  placement, terminals, wiring, rotation, undo/redo and reload.
- The legacy `browser-wiring-smoke.cjs` assumes an older visible search control and
  reports a selector timeout when run against the current consolidated shell; this is
  a harness limitation, not a failed production path. The current `browser-ide-acceptance`
  and registry journeys cover the same user-facing search, placement and wiring paths.
- Final registry audit: 10,126 source definitions, 8,732 unique variants, 8,125 unique
  physical artworks, 10,126 placement-eligible definitions and 3 source-backed
  electrical profiles. These remain separate counts by design.

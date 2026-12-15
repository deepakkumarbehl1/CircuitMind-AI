# Repository and worktree audit — 2026-12-15

## Intended application root

The CircuitMind application repository is:

`C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI`

Its current checkpoint is `5aac8e5 Refresh final audit checkpoint` (following the browser acceptance and registry-audit checkpoints). `package.json` names `circuitmind-ai` and `npm start` runs the repository-local `server.js`; the server resolves static resources from its own `__dirname`, so it does not serve the parent directory. The current static-serving regression checks pass 10/10.

The parent directory `C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm` is a separate Sigma project, has no Git repository at that level, uses package name `sigma`, and its `npm start` is `node server.ts`. It is not an alternate CircuitMind root.

## Orphaned or duplicate files

- The parent Sigma project contains `tools/browser-offline-smoke.cjs`, created by an earlier wrong-working-directory operation. It references the parent `../index.html` and therefore tests Sigma, not CircuitMind. It was not deleted or moved.
- The parent Sigma root also contains stale CircuitMind-named copies such as `datasheet-engine.js`, `engineering-review.js`, `kicad-footprint.js` and several CircuitMind regression tests. They are not loaded by Sigma's Vite entry point or the CircuitMind server and remain preserved as out-of-repository artifacts; they were not deleted or moved during this audit.
- The CircuitMind copy is `CircuitMind-AI/tools/browser-offline-smoke.cjs`, committed in `7daf30a`, and injects the actual CircuitMind DOM, stylesheet and production scripts for the loopback-independent acceptance path.
- The parent and main project were not merged, and no files were blindly copied between them.

## Active Git worktrees

`git worktree list --verbose` reported:

| Path | Revision / branch | Finding |
|---|---|---|
| `CircuitMind-AI` | `5aac8e5` / `main` | Intended active repository; current scoped checkpoint |
| `.codex/worktrees/circuitmind-electrical` | `63964c7` detached | Historical electrical checkpoint; separate worktree |
| `.codex/worktrees/circuitmind-mentor` | `4d0e458` detached | Historical Mentor checkpoint; separate worktree |
| `.codex/worktrees/circuitmind-visual-redesign/CircuitMind-AI` | `7d1a5d2` / `codex/circuitmind-visual-redesign` | Parallel UI source; not the active root |
| `.codex/worktrees/smart-hardware-advisor/CircuitMind-AI` | `396176e` / `codex/smart-hardware-advisor` | Parallel advisor source; not the active root |
| `mentor-checkout` | `4d828ba` detached | Readable historical checkout; not the active root |

Some `.codex/worktrees` paths returned filesystem permission errors when inspected directly. Their registered revisions remain preserved; no worktree was removed or rewritten.

## Integration and preservation result

- The production `index.html` now loads `mentor-ui.js` after `mentor.js` and before `studio.js`.
- The generic Studio lifecycle, physical rendering and bounded movement fixes are integrated into the active root and committed. The offline Chromium journey, handler-routed IDE acceptance and handler-routed registry-wide browser audit passed against that root; direct localhost/browser acceptance remains blocked by the recorded loopback permission blocker.
- The active root has no modified tracked files. The following untracked, user-owned artifacts remain in place and were deliberately not reset, moved or deleted: `KICAD-LICENSE.md`, `assets/components/xl6009-ane.svg`, `browser-wiring-smoke.json`, `kicad.js`, `specifications/ARCHITECTURAL_CORRECTION.md`, `symbol-data.js`, and `tools/convert-symbols.js`. The runtime serves the applicable untracked KiCad/XL6009/symbol files from this root, but they are not part of the committed history until the user explicitly stages them.
- All previously completed feature commits are ancestors of `main`; no implementation is stranded only in the historical visual, advisor, electrical or Mentor worktrees. Direct inspection of the `.codex/worktrees` paths remains permission-restricted, so their registered revisions were preserved rather than modified.

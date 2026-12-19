# UI transformation follow-up evidence

## Scope

This follow-up continued the isolated `codex/ui-transformation` branch after
checkpoint `5d60429`. The parallel Evidence Pack worktree was not modified.

## New evidence

- `node tools/browser-visual-acceptance.cjs` passed through the existing
  server-handler transport after adding the required 1280×720 viewport. The run
  captured empty, library-open, populated, selected-controller, Review,
  instrument, light/dark/nature, compact-desktop, tablet and mobile states.
- The visual run observed 17 loaded card images with zero failures and no
  horizontal overflow at 1366×768, 1280×720, 1024×768 or 390×844.
- The tracked source archive was generated from `HEAD` with `git archive` as
  `CircuitMind-AI-ui-transformation-5d60429.zip`. It is 107,046,777 bytes with
  17,037 tracked entries and no `.git`, `.review` or `node_modules` content.
- `node --test` remains 335 passing and `node tools/verify-acceptance-gates.cjs`
  remains 38 valid gates with 41 focused checks passing.

## Limitations preserved

- A fresh performance-harness replay after the on-demand drawer change timed
  out at a DOM milestone; the earlier successful before/after measurements in
  `development/PERFORMANCE_ACCEPTANCE.md` remain canonical and the retry is
  not claimed as a pass.
- The existing mobile touch harness still does not reliably select the first
  tiny component after its pan/drag sequence. No unsupported browser pass or
  fabricated touch-wiring result is recorded; direct localhost restrictions
  remain in `development/EXTERNAL_BLOCKERS.md`.

## Checkpoint

`e3ae89e` — Document portable UI source artifact.

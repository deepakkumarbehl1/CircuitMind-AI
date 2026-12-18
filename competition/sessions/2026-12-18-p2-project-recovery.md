# P2/P3 project recovery evidence — 2026-12-18

## Scope

Continued from `fe45c9f` without modifying the parallel firmware, importer or
electrical-engine worktree. Implemented local-first project duplication,
bounded portable JSON import and recoverable local snapshots in the existing
Studio shell.

## Changed files

- `index.html` — project controls, bounded file input and recovery dialog.
- `studio.js` — workspace-shape validation, 5 MiB import/export bounds,
  independent duplication, eight-entry snapshot ring and safe restore.
- `glass.css` — operable top-level dialog display rule.
- `tools/browser-release-acceptance.cjs` — actual DOM acceptance for duplicate,
  import and recovery.
- Canonical development records and acceptance gate register.

## Verification

- Focused Node tests: 16 passed (`workspace.test.js`, `startup.test.js`,
  `server.test.js`).
- Handler-routed Chromium release journey: all five required viewport sizes,
  six workspaces, physical placement/wiring, terminal interaction, Mentor tabs,
  duplicate, bounded JSON import and snapshot recovery passed.
- Browser result: 0 page errors and 0 failed requests.
- Direct localhost socket navigation remains the previously recorded external
  blocker and is not claimed as passed.

## Limitations

Snapshots are intentionally browser-local. Cross-device synchronization,
merge conflict resolution and cloud project storage are not implemented here.
No competition submission or external publication was performed.

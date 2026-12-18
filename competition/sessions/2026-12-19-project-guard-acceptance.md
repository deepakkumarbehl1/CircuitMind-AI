# Project guard acceptance — 2026-12-19

## Scope

Project persistence now exposes a shared dirty-state contract. Ordinary edits
continue to autosave; project/circuit/import boundaries call the same bounded
save routine; and a genuine unsaved mutation triggers the browser's
`beforeunload` protection instead of being silently discarded.

## Verification

- Command: `node tools/browser-release-acceptance.cjs`
- Result: passed (exit code 0).
- Browser assertion: `CircuitMindStudio.isDirty()` became true after an
  unsaved project mutation, a cancelable `beforeunload` event was prevented,
  and restoring the original value returned the workspace to clean state.
- Existing release journey remained passing: duplicate, bounded import,
  malformed-import rejection, local snapshot recovery, six workspaces,
  Mentor tabs and shared Architect → Build → Review → Simulate → Code →
  export → reload journey.
- The recovery dialog exposed at least two entries and selected snapshot
  option `1` before restoring the independent copy.
- Page errors: 0; failed requests: 0.

## Boundaries

Legacy-data switching remains a partial checklist item. Browser acceptance uses
the established handler-routed transport because direct localhost sockets
remain blocked.

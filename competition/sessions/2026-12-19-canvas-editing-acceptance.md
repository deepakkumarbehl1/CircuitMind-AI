# Canvas editing acceptance evidence — 2026-12-19

## Scope

This session verifies the shared, generic Studio editing controls added during
the P2/P3 professional-environment goal. No component-specific renderer or
wiring path was introduced.

## Evidence

- The handler-routed Chromium IDE journey selected two physical components with
  shift-click (`multiSelected=2`).
- `Duplicate` created independent copies for the selected group and `Undo`
  restored the original load count (`duplicated=10`, `duplicateUndo=true`).
- `Lock` prevented a real pointer drag from changing the selected component's
  stored position (`lockedPositionPreserved=true`).
- Snap state toggled and persisted in local storage (`snapPersistence=true`).
- Keyboard arrow-key nudging moved the selected group on the 16-unit snap grid,
  and `Align top` placed the two selected components on one documented row
  (`groupNudge=true`, `alignment=true`). Collision checks rejected unsafe
  arrangements instead of overlapping physical bounds.
- A stale click-to-connect selection is cleared when a non-terminal canvas
  action begins; pointer-up now prefers the actual terminal target before
  screen hit-testing. The wiring journey completed with one persisted wire.
- Existing physical wiring, movement, rotation, zoom/pan, reload and lazy XL6009
  search/place checks remained green; the journey reported 0 page errors and 0
  failed requests.

## Deliberate limitation

Pointer-drag group movement and touch-specific movement remain unverified.
`Distribute X/Y` controls are present but a three-component spacing acceptance
has not yet been run.

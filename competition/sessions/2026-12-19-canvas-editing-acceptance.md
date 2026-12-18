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
- Existing physical wiring, movement, rotation, zoom/pan, reload and lazy XL6009
  search/place checks remained green; the journey reported 0 page errors and 0
  failed requests.

## Deliberate limitation

A group-drag attempt did not produce a genuine position delta because the
browser target was outside the SVG hit region. It was removed from the evidence
rather than treated as a pass. Generic group-placement code remains in place,
but group movement, alignment/distribution and touch-specific movement remain
partial until a reliable screen-space acceptance is available.

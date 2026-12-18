# Shared workspace journey acceptance — 2026-12-19

## Scope

This acceptance covers the previously missing genuine cross-workspace journey
for the P2/P3 professional environment.

## Evidence

Through the production server handler and Chromium at 1920×1080, one circuit
with three physical parts was carried through:

`Architect → Build → Review → Simulate → Code → JSON export → reload`

- Build reused the Architect canvas and retained all three parts.
- Review returned `1 circuits reviewed · 5 dependency checks`.
- Simulate changed from Idle to an explicit unsupported-reference status:
  `No explicit reference node. Connect a modeled ground terminal.`
- Code rendered the shared sketch editor.
- Export produced a `.json` download.
- Reload restored the same physical-part count.
- Mentor tabs, all six workspace layout checks, five viewport checks, zero page
  errors and zero failed requests remained green.

## Limitation

The simulation result is intentionally not certified as a valid measurement;
the fixture lacks a modeled ground reference and the application reports that
condition explicitly.

## Project management extension

The same release run duplicated the active project, filtered the project
picker with `copy`, cleared the filter, imported a bounded JSON fixture and
recovered a local snapshot as an independent project. The filtered option kept
its original project index, so project selection remained correct while the
list was narrowed. A malformed JSON upload was rejected with no project-count
change, confirming the import failure path leaves the active workspace intact.

The same release run used reduced-motion media, verified the splash animation
was disabled, and confirmed the Appearance dialog focused a usable control and
restored prior focus when closed.

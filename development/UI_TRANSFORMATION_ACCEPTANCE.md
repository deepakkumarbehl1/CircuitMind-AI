# CircuitMind UI transformation acceptance

This record covers the isolated `codex/ui-transformation` worktree, based on
checkpoint `8229b79`. It does not replace the existing P2/P3 or competition
records and does not claim promotion to `main`.

## Implemented and verified

| Requirement | Implementation | Evidence | Status |
|---|---|---|---|
| Controllers and ordinary components share a lifecycle | `components.js` (`peripheral`, `isController`, `migrateCircuit`, `syncControllerMetadata`), `canvas.js` (`chooseHardware`), `studio.js` (`removeSelectedComponents`) | `controller-lifecycle.test.js`; `node tools/browser-controller-lifecycle.cjs` | Verified |
| Board placement stays in the current circuit | `canvas.js` `chooseHardware` creates a controller load instead of pushing a new circuit | Controller browser workflow placed two exact board variants in one blank circuit | Verified |
| Blank project requires no controller/GPIO questionnaire | `engine.js` `initialWorkspace` and `makeCircuit`; `studio.js` project dialog hides controller fields for blank projects | `workspace.test.js`; controller browser workflow created an empty project and placed passives/controllers afterward | Verified |
| Legacy saved circuits remain readable | `components.js` `migrateCircuit` materializes a controller and remaps legacy `i:-1` wires | `controller-lifecycle.test.js` migration case; broad IDE reload acceptance | Verified |
| Safe deletion, wire cleanup and undo/redo | `components.js` `detach`; `studio.js` `removeSelectedComponents`; Delete/Backspace guard ignores text fields | Controller browser workflow deleted one of two controllers, preserved the other, undid and redid; broad IDE workflow covers multi-select/undo | Verified |
| Exact controller pins and independent allocations | Board definitions remain source-backed; controller loads keep `definition`, `ports`, `instanceId`, physical pads and provenance | Controller browser workflow used ESP32-S3-N8 and ESP32-C3 variants and asserted two controller loads | Verified |
| Canvas visibility and physical hit targets | `canvas.js` fit/render skips only the obsolete legacy placeholder, includes pad bounds, prioritizes terminal hits over nearby wire paths | `tools/browser-ide-acceptance.cjs`, screenshots in `.review/visual/ide-1366.png` and `ide-1920.png` | Verified |
| Original canvas-first interface | `ui-redesign.css`, `studio.js` shell/navigation/context actions, `index.html` stylesheet link | Handler-routed Chromium shell and inspected production screenshots in `.review/visual/visual-*.png` | Verified |
| Light/dark/nature theme options | `studio.js` AppearanceManager adds Soft Ivory and Nature Green while preserving existing presets | Broad IDE appearance assertions and persisted theme settings | Verified |
| Compact instruments | `studio.js` adds movable, minimizable, restorable and closable controls; `ui-redesign.css` bounds the floating drawer without removing simulation controls | `node tools/browser-instrument-acceptance.cjs` verified drag, minimize, restore, close/reopen and transient analysis state preservation | Verified |
| No broken component thumbnails | `studio.js` `library()` only requests server-safe artwork URLs and uses an inline SVG fallback for unknown/provenance-only paths | `node tools/browser-visual-acceptance.cjs` loaded 17 visible cards; 0 incomplete images; no non-optional HTTP asset failures | Verified |
| Boards remain inside the viewport | `ui-redesign.css` constrains the SVG to the map height while preserving its viewBox; `canvas.js` fit includes physical pad hit bounds | Visual acceptance measured SVG 1,224×590 inside a 1,226×592 canvas; inspected populated board screenshot shows the full board and terminals | Verified |
| Optional drawers do not consume Studio by default | `studio.js` `go()` closes library and collapses inspector on route changes; `ui-redesign.css` uses an icon rail and contextual drawers | Visual acceptance recorded empty Studio with `data-library=closed`, hidden inspector and 0 horizontal overflow; Components explicitly opens the library | Verified |
| Subtle canvas grid and clean empty state | `AppearanceManager` defaults to dotted grid; `refreshWorkspace()` marks an intentionally empty circuit; CSS renders a concise “Start with a component” state | Visual acceptance captured empty Studio with dot grid, no warning rail and no controller requirement | Verified |
| Header actions remain available without persistent congestion | `constructIdeShell()` adds a compact Project menu and accessible navigation toggle; secondary project actions remain the original DOM controls | Visual screenshots show one-line header at 1366px and mobile wrapping without horizontal overflow; control inventory covers menu actions | Verified |

## Commands and observed results

```text
node --test
335 passing, 0 failing
node tools/browser-ide-acceptance.cjs
passed: 1366×768 and 1920×1080; 8 searchable placements; 40 rendered terminals;
2 wires; movement, rotation, undo/redo, zoom/pan and reload persistence; 0 page errors
node tools/browser-controller-lifecycle.cjs
passed: blank project, two controller variants in one circuit, safe deletion,
undo/redo and reload persistence
node tools/browser-instrument-acceptance.cjs
passed: movable/minimizable/restorable/closable instrument drawer with preserved
transient analysis selection and deterministic reopen behavior
node tools/browser-visual-acceptance.cjs
passed: empty, library-open, populated, selected-controller, review, instrument,
light/dark/nature, 1366×768, 1280×720, tablet and mobile screenshots; 17 card
images loaded with 0 failures; no desktop/tablet/mobile horizontal overflow;
populated SVG stayed inside the canvas viewport
node tools/browser-control-inventory.cjs
observed visible control inventory across Learn, Architect, Build, Simulate,
Code and Review: 55 / 129 / 60 / 56 / 42 / 55 controls respectively
```

The browser journeys use the existing server-handler transport because direct
localhost socket navigation remains documented as an external blocker. No
direct-socket browser pass is claimed here.

## Performance and scale evidence

The measured interaction record is maintained in
[`PERFORMANCE_ACCEPTANCE.md`](PERFORMANCE_ACCEPTANCE.md) and
`browser-performance-acceptance.json`. It includes startup, keyboard input,
component search, exact placement, physical wiring, movement, zoom and all six
workspace switches, with page-error and failed-request capture. The recorded
before/after comparison against checkpoint `76376ab` remains explicit about
cache/process variance and interactions that exceed the aspirational 100 ms
budget; no threshold is used to hide those costs.

The generic scale record in [`SCALE_ACCEPTANCE.md`](SCALE_ACCEPTANCE.md) and
`browser-scale-acceptance.json` verifies indexed search at isolated 10,000 and
25,000-row registries and generic rendering of 25, 50 and 100 placed physical
loads. It records 20 route/search cycles, residual DOM counts and reported heap
delta. Synthetic rows are isolated fixtures and are not counted as production
library records.

## Portable source artifact

`git archive --format=zip --output=CircuitMind-AI-ui-transformation-b2c5a13.zip
HEAD` produced the clean source package from this checkpoint. The archive is
107,048,333 bytes and contains 17,038 tracked entries, including `package.json`,
`package-lock.json`, `server.js`, source-backed assets, tests and development
records. It contains no `.git` directory, `.review` captures or `node_modules`.
The archive is a source distribution: run `npm ci` and `npm start` on the target
machine rather than relying on files outside the repository.

## Remaining UI goal items

- `development/UI_CONTROL_INVENTORY.md` records the complete route-level
  inventory and behavior matrix for the visible controls. Dedicated product
  functions remain grouped under the existing task routes rather than being
  split into additional top-level URLs.
- The latest measured run retains visible bottlenecks in first Architect load,
  exact placement, Review scan and documentation opening. These are recorded
  limitations rather than reasons for an unbounded optimization loop.
- A fresh replay of the performance harness after the drawer became on-demand
  timed out while waiting for a DOM milestone in the handler-routed browser;
  the previously successful before/after run remains the canonical timing
  evidence, and this retry is not claimed as a pass.
- Direct localhost socket/browser verification remains blocked as recorded in
  `development/EXTERNAL_BLOCKERS.md`.

## Screenshot review conclusion

The earlier screenshot that showed a permanent dark grid, a full-width library,
and a permanently visible engineering rail was the pre-rectification baseline
of this branch. The current production screenshots are the `visual-*` files in
`.review/visual/`: the Studio now uses the original ivory/coral/turquoise
direction, a compact green icon rail, a canvas-first surface, on-demand
library/inspector drawers, and a floating instrument chip. Remaining visual
differences from the approved reference are intentional: the reference's
illustrative wiring and component claims were not copied, and the current
renderer retains source-backed terminal labels and engineering controls.

The supplied `CircuitMind-AI-Design-Preview.mp4` is a 30.5-second, 1440×810
visual reference. Its representative frames show a labelled green rail, a
minimal project header, a floating canvas tool strip, a subtle dotted grid and
right-side contextual controller/warning cards. The current branch now matches
those structural decisions (canvas-first shell, dotted grid, contextual cards,
compact instruments and responsive rail) while intentionally retaining the
existing source-backed component renderer and engineering language. It does
not copy the video's illustrative wiring or treat its sample circuit as
verified engineering data. Remaining differences are the compatibility
project menu/header controls and the existing detailed electrical inspector,
which are still available through the Project menu and Engineering Review.

# CircuitMind visible control inventory

This is the production-browser inventory for the `codex/ui-transformation`
worktree. It was collected by `tools/browser-control-inventory.cjs` at
1366×768 through the handler-routed Chromium acceptance transport. It records
controls that are actually visible after each route is selected, including
dynamic library cards and floating instruments.

## Observed route totals

| Route | User-facing destination | Visible controls observed |
|---|---|---:|
| Learn | Home / Projects / Academy / Circuit Universe | 55 |
| Architect | Circuit Studio / component drawer / wiring tools | 129 |
| Build | Build Planner / rail and architecture tools | 60 |
| Simulate | Simulation Lab / floating instruments | 56 |
| Code | Firmware Studio | 42 |
| Review | Engineering Review / findings and BOM | 55 |

Counts include shared header/navigation controls and the currently rendered
dynamic records. They are not supplier or component counts.

## Shared controls

| Control | Intended purpose and implementation | Preconditions and success | Failure / persistence / accessibility | Regression |
|---|---|---|---|---|
| Navigation toggle (`#navigationToggle`) | Expands or collapses the vertical workspace rail; `main[data-nav]` controls layout. | Always available; changes between icon rail and labelled rail without reload. | State is session-local; button has an accessible expand/collapse label and remains a 44px-class target on touch. | `browser-visual-acceptance.cjs`, screenshot review |
| Six route buttons (`Learn`, `Architect`, `Build`, `Simulate`, `Code`, `Review`) | Select task-focused route through `go()` and preserve the shared project. | Any route can be selected; hidden views are not destroyed. | Invalid hashes resolve to Learn; aria labels remain stable for automation and keyboard users. | `browser-ide-acceptance.cjs`, startup smoke |
| `#projectSearch`, `#projectPick` | Find and select the active saved project. | Existing projects or an empty default project. | Empty search does not mutate topology; active project persists through refresh. | IDE reload acceptance |
| `#newProject` | Opens the project creation workflow. | None; blank circuit is valid. | Invalid names are rejected by existing validation; controller/GPIO fields are optional. | `controller-lifecycle.test.js`, browser lifecycle |
| Project menu | Contains duplicate, import, recovery, export, documentation, inspector and panel-width actions without congesting the header. | Open the `Project` summary. | Actions retain their original IDs and behavior; menu is keyboard-navigable. | Visual acceptance and existing export/recovery tests |
| `#themeToggle` | Opens appearance settings. | None. | Theme changes are tokenized and persisted; contrast feedback remains visible. | IDE appearance acceptance |
| `Components`, `Focus canvas`, `Tools` context buttons | Opens the component drawer, focuses the canvas, or restores the floating instrument drawer. | Studio shell present. | Drawer actions do not alter topology; focus action scrolls to the map. | Visual and instrument acceptance |

## Circuit Studio controls

| Control group | Implementation and observed behavior | Edge cases and persistence | Regression |
|---|---|---|---|
| Circuit tabs / `＋ Circuit` / Settings | Selects a shared circuit, creates a new circuit, and opens project settings. | Multiple controllers and no-controller circuits remain valid; current circuit is saved. | Existing project migration and broad IDE reload coverage. |
| Component search/filter/vendor/missing-part | `library()` queries the indexed physical registry, filters source and opens the unknown-part form. | Empty results keep the canvas usable; unknown parts remain provisional rather than fabricated. | 8 physical searches, lazy reload search, visual image audit. |
| Dynamic physical cards | Place exact variants through `chooseHardware()` using the generic renderer; thumbnails use safe URLs or inline fallback. | Cards with provenance-only paths never request a Windows path; failed artwork cannot show a broken glyph. | `browser-ide-acceptance.cjs`, `browser-visual-acceptance.cjs` (17 images, 0 failures). |
| Undo / redo | Restores topology and view-related edits through the existing history stack. | Undo/redo after deletion, placement and reload preserve unrelated components. | Controller lifecycle and broad IDE acceptance. |
| Multi-select / lock / alignment / distribution / duplicate | Applies generic component operations to stable physical loads. | Locked loads cannot be deleted or moved; selection is cleared after deletion. | Broad IDE acceptance reports multi-selection, duplicate undo, nudge, alignment, distribution and lock. |
| Zoom / fit / selection / reset / pan | Updates the SVG viewBox and keeps terminal hit testing in physical coordinates. | Fit includes pad interaction bounds; SVG is constrained to the map height so boards are not clipped. | Visual acceptance measures populated SVG 1,224×590 inside the 1,226×592 map. |
| Terminal click/drag wiring and wire selection | Creates/removes shared netlist edges; terminal hits take precedence over nearby wires. | Invalid or stale nodes are rejected; wire clicks disconnect only the selected edge. | Existing wiring, junction and browser IDE acceptance. |
| Rotate / disconnect / remove | Edits the selected physical component and cleans associated edges. | Delete/Backspace are ignored while typing; controller deletion cannot remove an unrelated load. | Controller lifecycle browser test and focused Node tests. |
| CircuitGuard scan / warnings / correction preview | Runs deterministic validation and exposes findings/corrections in the inspector or Review. | Empty circuits are shown as intentionally empty; unknown values stay unresolved. | Startup smoke, correction tests, existing warning acceptance. |

## Other task controls

| Destination | Controls audited | Behavior and limitation |
|---|---|---|
| Home / Academy | Lesson select, hint, evaluate, Circuit Universe search/category/difficulty, project tiles | Shared project state is used; lesson evaluation remains advisory and does not certify safety. |
| Build Planner | Rail details, architecture map, circuit links, edit-load route actions | Uses the same circuit and warning state; advanced power-tree limitations remain documented. |
| Simulation Lab | Analysis selector, start/pause/resume/stop/reset, instrument type/mode/probes/branch/range/read | Unsupported models remain explicitly unresolved; no readings are fabricated. |
| Firmware Studio | Regenerate, download, export, compile, compile-all, serial monitor, sketch editor, Review wiring | Buttons remain disabled where no supported target exists; generated code remains source-backed. |
| Engineering Review | Scan Entire Project, warning disclosure, findings, evidence/coverage, BOM, correction preview | Detailed findings are available without permanently occupying Studio; critical risks remain visible. |
| Appearance dialog | Theme preset, swatches, advanced colors, grid pattern/spacing/opacity/thickness/visibility, system/reset | Changes apply without reload and persist in `cmAppearance`; focus is trapped in the dialog. |
| Recovery/import/export/documentation dialogs | Snapshot restore, portable JSON import/export, BOM/wiring/SVG/report export, PDF datasheet upload | Validation rejects malformed data; local browser persistence and source evidence are preserved. |

## Accessibility and responsive observations

- Visible controls have stable labels or IDs, and dialog focus management is
  installed at startup.
- The icon rail has an explicit expansion control; mobile keeps labelled
  navigation as a horizontal touch rail.
- The visual acceptance recorded no horizontal overflow at 1366×768,
  1024×768 or 390×844.
- The empty Studio has no permanently visible inspector or warning stack and
  presents a single “Start with a component” invitation.
- Detailed engineering content remains available by selecting Review or
  explicitly opening the contextual inspector; it is not discarded.

## Known limitations

- The application still uses the existing logical route names internally for
  compatibility. AI Architect, Hardware Advisor, Mentor and Academy are
  integrated feature surfaces rather than separate browser URLs.
- Direct localhost socket navigation remains an external environment blocker;
  browser evidence uses the reproducible handler-routed transport.
- A complete 25/50/100-component frame-rate profile and tablet touch journey
  remain separate acceptance work; this inventory does not claim those metrics.

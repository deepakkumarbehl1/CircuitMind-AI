# Visual usability verification

The baseline 6e619b5 used fixed fit dimensions and row placement. The revised canvas uses the actual viewport and collision-aware placement. Firmware target display now handles empty projects and documented controller targets. Missing evidence is grouped in the inspector.

Browser screenshots are in the local .review/usability-before and .review/visual directories. The same desktop fixture and theme were used for the before and after captures. Visual acceptance covers representative interactions and viewport sizes. The scale fixture checks physical bounds at 1, 2, 5, 10, 25, 50 and 100 parts. Readability at 100 parts remains limited by screen space.

The full regression run passed 340 tests. The IDE browser journey passed. The release journey was updated for the project menu and responsive layout and its final retry is recorded separately. The original 176-item security scan was unavailable in the attachment directory, so individual classification remains outstanding.
The screenshots are preserved in competition/visual-usability. The IDE harness now opens the edit disclosure and uses exposed pointer targets for selection. The release harness follows the dedicated workspace routes and opens Project controls on Home. The prior release failures involved hidden controls and a mobile-only hidden preview.
The final release acceptance run exited successfully after navigating back to Home following project duplication and import. Earlier failures remain recorded in the local review logs. The successful run covered seven routes at five viewport sizes, project import/recovery and Mentor interactions.
## Root causes and changes

- Canvas fitting used fixed dimensions and automatic placement spread parts across eight columns. Fit now measures the canvas and rotated terminal bounds, reserves toolbar space and responds to resizing. Placement uses collision checks and a compact layout. Manual zoom anchors to the SVG screen transform.
- Firmware read the legacy board label even for empty circuits. The editor now resolves documented targets and shows explicit empty, unsupported and multiple-controller states. Ambiguous ownership blocks compilation.
- Repeated unknown findings consumed the inspector. The inspector groups missing evidence into expandable sections while retaining critical findings and individual details.
- Label positioning applied text offsets inconsistently. The canvas now plans labels outside physical bounds and limits their size. Firmware editor layers share a grid, and serial controls are collapsed. Small-screen simulation controls use a bounded drawer.
- Browser tests assumed controls were permanently visible and that a blank project contained a controller. The harnesses now follow actual disclosures and navigation. Project mutations navigate to Studio, so the release journey returns to Home before reopening project controls.

## Verification

`node --test` passed 340 tests. The IDE, visual and release browser acceptance scripts passed using Chrome and the production request handler. The visual run covered five viewport sizes and bounds for 1, 2, 5, 10, 25, 50 and 100 components. These checks do not establish label readability at every zoom or every component combination. The saved before/after images are in [visual-usability](../visual-usability/).

The security baseline and its tests remain in place. The original 176-item scan was unavailable, so individual classifications remain unverified. The existing security audit records the confirmed interpolation fix and defensive controls. No GitHub push was made.

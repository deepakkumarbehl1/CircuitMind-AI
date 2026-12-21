# Visual usability verification

The baseline 6e619b5 used fixed fit dimensions and row placement. The revised canvas uses the actual viewport and collision-aware placement. Firmware target display now handles empty projects and documented controller targets. Missing evidence is grouped in the inspector.

Browser screenshots are in the local .review/usability-before and .review/visual directories. The same desktop fixture and theme were used for the before and after captures. Visual acceptance covers representative interactions and viewport sizes. The scale fixture checks physical bounds at 1, 2, 5, 10, 25, 50 and 100 parts. Readability at 100 parts remains limited by screen space.

The full regression run passed 340 tests. The IDE browser journey passed. The release journey was updated for the project menu and responsive layout and its final retry is recorded separately. The original 176-item security scan was unavailable in the attachment directory, so individual classification remains outstanding.
The screenshots are preserved in competition/visual-usability. The IDE harness now opens the edit disclosure and uses exposed pointer targets for selection. The release harness follows the dedicated workspace routes and opens Project controls on Home. The prior release failures involved hidden controls and a mobile-only hidden preview.
The final release acceptance run exited successfully after navigating back to Home following project duplication and import. Earlier failures remain recorded in the local review logs. The successful run covered seven routes at five viewport sizes, project import/recovery and Mentor interactions.

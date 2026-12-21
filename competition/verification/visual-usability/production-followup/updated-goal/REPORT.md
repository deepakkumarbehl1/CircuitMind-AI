# Updated visual usability verification

## Results

The production website was tested over loopback HTTP. The release journey also
ran through the production server request handler at 1920, 1366, 1024, 768 and
390 pixels. The IDE journey passed at 1366 and 1920 pixels. Fit All, zoom,
wiring, rotation, deletion, undo, redo, export and reload were exercised.
The full suite passed 422 tests and the acceptance validator passed 41 focused
tests. See [browser results](./) and [visual journey evidence](evidence.json).

Fresh captures include the empty canvas, XL6009 search and placement, seven
components, selected controller, Firmware Studio and grouped CircuitGuard
findings. The screenshots were visually inspected. The XL6009 reference is
an explicitly provisional illustration. Dense pin names are available in the
full pin map and through Locate when the overview cannot display them safely.
The latest layout prevents callouts from crossing other component bodies and
uses local callouts when a label rail is too distant.

The [Espressif layout browser run](../espressif-layout/report.json) covers
three S3 DevKitC-1 v1.1 variants, C3 DevKitM-1 and C6 DevKitC-1 v1.2.
The board images are cropped manufacturer illustrations with source links and
attribution. All 194 header positions were rendered; 189 unlocked terminals
were connected by actual mouse clicks. Five reserved or NC terminals were
excluded. Header coordinates are measured from the published illustrations,
and are not independently measured PCB coordinates. The source images and
rebuild instructions are in `third_party/espressif-board-layouts`.
All five tested variants retained their artwork and last connection after
reload. Fresh production captures are in
[visual-journey](../espressif-layout/visual-journey/). The latest full run
passed 425 regression tests and 41 focused acceptance tests.

Resolved wires retain a thin base line and show a moving highlight. Browser
checks confirmed the animation advances, the setting turns it off and persists,
and reduced-motion preferences disable it. The highlight indicates connection
flow visually and does not measure electrical current. Run
`node tools/browser-resistor-wiring.cjs` to repeat the pointer and motion checks.

The [passive and transistor pointer run](../passive-transistor-pointer.json)
also placed and wired all 33 resistor, 67 capacitor and 42 transistor records
selected by the registry category heuristics. All 503 unlocked terminals
connected through actual mouse clicks. This checks interaction with the
documented canvas coordinates, including multiple terminals on a component.
It does not certify that each source coordinate matches a manufactured part.
Run `node tools/browser-passive-transistor-pointer.cjs` to repeat it.

## Static review

[Individual classifications](../../../../STATIC_FINDINGS_TRIAGE.json) cover
176 original findings. [HTML review](../../../../STATIC_HTML_FLOW_REVIEW.json)
contains 33 scoped source observations and explicit limitations. These are
file-level reviews with original scan coordinates, which may have drifted.
They do not establish exhaustive injection safety. The scanner was not rerun.

## Library and verification limits

The default registry has 6,104 searchable definitions. Source replay matched
5,579 identities, artwork hashes and terminal signatures, including 2,739
Fritzing and 2,840 KiCad mappings. The remaining 525 lack indexed agreement.
[Source recovery](../../../../sessions/fritzing-cross-folder-source-recovery.md)
records the category breakdown. Source agreement does not certify hardware.
Chromium decoded all 3,553 distinct declared artwork URLs covering 5,674
records. The other 430 have no declared artwork. KiCad generic footprint
templates remain separate and opt-in.

[Requested libraries](../../../../REQUESTED_LIBRARY_INTEGRATION.md) records all
eight requested collections and the extra reviewed KiCad sources. Five of
the eight contributed records, MatsRobot added no new identities, and DFRobot
and e-radionica were withheld pending clear redistribution terms. Wokwi and
KiCad projections are not manufacturer-certified assembled-board photographs.
Four variants have manufacturer PCB position evidence, with six additional
net-only contacts unverified. Full manufacturer verification of 10,000
modules has not been achieved.

All 109 coincident terminal groups across 43 definitions passed real mouse
selection and wiring checks. The separate passive test passed 84 records.
[Simulation results](../latest-simulation/) cover partial source-derived board
passives and an ideal HC-SR04 pulse. Active circuitry and complete module
simulation remain unverified. [Fresh artwork browser evidence](artwork/) covers
XL6009, OLED, LED matrix, ESP32 and HC-SR04. The source and browser checks
cannot establish every physical pin position or electrical rating.

No GitHub push was performed. Historical evidence was preserved.

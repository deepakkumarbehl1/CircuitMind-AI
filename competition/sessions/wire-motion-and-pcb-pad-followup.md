# Wire motion and PCB pad follow-up

Newly connected wires trace their routed paths over 1.5 seconds. The Studio toolbar's Replay wires button draws existing routes in connection order. Edit tools contains the persistent motion toggle. Reduced-motion settings are respected.

Repeated pin names now include their physical numbers in canvas labels, including GND. This does not establish that every label fits at every zoom level. The inspector and full pin map remain available.

The PCB pin map now derives all displayed pad centers from the pinned board files. The Reverse TFT Feather has 34 mapped PCB pads, including six whose assembled connector positions remain unverified. Solder-pad centers can differ from mating contacts. The PCB view does not certify the assembled artwork.

`node --test` passed 477 tests. `node tools/verify-acceptance-gates.cjs` passed 67 gates and 41 focused checks. Production Chrome pointer tests passed for wire drawing, sequential replay and motion-off behavior, plus Feather wiring, pin-map inspection and reload. Browser evidence is in `competition/verification/visual-usability/feather-pcb-pads/` and the wire-motion evidence folders.

The runtime audit counted 6,104 searchable records, 43 partial source-backed electrical profiles and zero fully verified profiles. Four PCB views are available. Full manufacturer verification remains open.

# CD4011BE and TL431AIDBZR manufacturer review

The [TI CD4011B datasheet](https://www.ti.com/lit/ds/symlink/cd4011b.pdf) documents the PDIP pin assignment, supply limits, input stress limits and temperature-dependent package dissipation. CircuitGuard checks declared dissipation against the derating curve. No thermal resistance is inferred from that curve.

The [TI TL431 datasheet](https://www.ti.com/lit/ds/symlink/tl431.pdf) documents the DBZ pinout, I-grade operating range, cathode limits and package thermal metrics. Its generated package projection matches nominal terminal centers. Assembly suitability and actual circuit cooling remain unverified.

Both exact device profiles now satisfy the manufacturer-device review checklist. This does not certify a complete assembled board. The [CD4011BE](../verification/visual-usability/cd4011be-review/report.json) and [TL431AIDBZR](../verification/visual-usability/tl431a-review/report.json) Chrome journeys verified inspector review and reload. Focused electrical tests passed. `node tools/verify-manufacturer-profiles.cjs TL431AIDBZR` verifies the targeted package projection.

The resulting coverage is 35 reviewed device profiles, 66 partial profiles and 6,003 unverified records out of 6,104 searchable records. Fully verified assembled-board profiles remain at zero. Full library manufacturer verification remains open.

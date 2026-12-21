# Manufacturer example land patterns

The [TI LM358](https://www.ti.com/lit/ds/symlink/lm358.pdf#page=55), [NE555](https://www.ti.com/lit/ds/symlink/ne555.pdf#page=29) and [LM324](https://www.ti.com/lit/ds/symlink/lm324.pdf#page=50) drawings provide example land patterns. The exact LM358DR and NE555DR assets have 1.27 mm pitch, 4.9 mm row spacing and 0.6 × 2 mm pads. The TI example has 5.4 mm row spacing and 0.6 × 1.55 mm pads. LM324ADR has 1.27 mm pitch and 5.4 mm row spacing, with 0.55 × 1.5 mm pads versus the TI example's 0.6 × 1.55 mm.

The comparison is visible in Circuit Studio's Electrical intelligence inspector with the manufacturer link. Different dimensions do not establish that the alternate layout is invalid. Assembly suitability and the actual PCB remain unverified.

Run `node tools/verify-package-land-patterns.cjs` to replay the measurements from the hashed production SVGs. Run `node tools/browser-land-pattern-evidence.cjs` for the [browser report](report.json) and [capture](inspector.png). Run `node tools/audit-electrical-coverage.cjs` for separate comparison counts.

The audit reports three comparisons and zero exact matches to the example. The full regression run passed 481 tests. These comparisons do not establish complete manufacturer verification.

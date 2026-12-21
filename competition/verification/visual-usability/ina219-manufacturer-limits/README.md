# INA219 manufacturer limits

The [Adafruit breakout guide](https://learn.adafruit.com/adafruit-ina219-current-sensor-breakout/pinouts)
specifies 2.7–5.5 V for the board supply. [TI's INA219 product documentation](https://www.ti.com/product/INA219)
specifies 3–5.5 V for the IC and a 0–26 V sense bus. The [TI datasheet](https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4)
lists the absolute sense input and differential limits. The narrower IC supply
range is used for the supply check. Absolute limits are stress limits.

CircuitGuard evaluates actual wired sense and return potentials. It accepts
alternate connector IDs for each documented role and reports unknown when
references or connected values disagree. It does not infer shunt current,
thermal capacity, or board revision from the IC voltage limits.

The [browser report](report.json) and [capture](ina219-limits.png) cover
mouse wiring, source links, an absolute-limit correction, preservation of an
independent supply finding, and reload. Run
`node tools/browser-ina219-limits.cjs` with Chrome and Playwright installed.
`node --test module-electrical-evidence.test.js` also covers boundary values,
alternate connectors and conflicting references.

This remains a partial profile. The particular IC grade and package can vary
on the [Adafruit product](https://www.adafruit.com/product/904).

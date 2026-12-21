# PCA9685 and TCA9548A module checks

The [PCA9685 breakout guide](https://learn.adafruit.com/16-channel-pwm-servo-driver/pinouts)
distinguishes logic VCC from the optional servo supply. The Studio checks the
documented logic rail and flags a shared logic/load rail for review. The servo
voltage depends on the connected servo. The typical range is guidance only.

The [TCA9548A breakout guide](https://learn.adafruit.com/adafruit-tca9548a-1-to-8-i2c-multiplexer-breakout/pinouts)
documents the upstream bus and address straps. The probe resolves wired straps
only when their connection to a supply or ground is established. Downstream
channel switching is not simulated.

The [browser report](report.json) and [capture](probe.png) verify mouse wiring,
a default address conflict, a changed address and persistence. Run
`node tools/browser-tca9548a-probe.cjs` with Chrome and Playwright installed.
`node --test module-electrical-evidence.test.js` covers the source-backed checks.
These are partial profiles, not complete electrical or revision certification.

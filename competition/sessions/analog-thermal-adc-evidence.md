# Analog, thermal and ADC module evidence

The exact ADXL326, ADXL335 and ADXL377 breakout drawings now expose source-linked pin roles and Analog Devices typical sensitivity, bias and IC supply ranges. The [Adafruit guide](https://learn.adafruit.com/adafruit-analog-accelerometer-breakouts?view=all) documents the board connections. The [ADXL326](https://www.analog.com/media/en/technical-documentation/data-sheets/ADXL326.pdf#page=3), [ADXL335](https://www.analog.com/media/en/technical-documentation/data-sheets/ADXL335.pdf#page=3) and [ADXL377](https://www.analog.com/media/en/technical-documentation/data-sheets/ADXL377.pdf#page=3) datasheets provide IC values. Typical sensitivities are not guaranteed calibration values.

The [AMG8833 guide](https://learn.adafruit.com/adafruit-amg8833-8x8-thermal-camera-sensor/pinouts) documents the connected header, VIN and I²C roles. The [ADS1015 board guide](https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts) and [TI datasheet](https://www.ti.com/lit/ds/symlink/ads1015.pdf#page=4) supply distinct board and IC limits. CircuitGuard checks the wired ADC input against its actual supply.

[Browser evidence](../verification/visual-usability/analog-thermal-adc/report.json) records five placements and reload. [ADS1015 conversion evidence](../verification/visual-usability/production-followup/ads1015-probe/report.json) records mouse wiring, ideal conversion, saturation and reload. Reproduce with `CIRCUITMIND_ADC_MODEL=ADS1015 node tools/browser-adc-probe.cjs` in a POSIX shell or set the environment variable in PowerShell.

The full Node run passed 511 tests. The acceptance validator passed its 90-record schema check and 41 focused tests.

The registry audit counted 6,104 searchable records, 63 partial profiles, 33 verified device profiles, zero verified board profiles and 6,008 unverified records. Complete board current, thermal limits, physical revisions and manufacturing verification remain open. The ADC simulation excludes settling, noise and bus timing.

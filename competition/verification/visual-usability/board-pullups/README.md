# Source-backed onboard I²C pull-ups

The [pinned PCB files](../board-sources/) document separate 10 kΩ pull-ups on the BME280, VL53L0X and ADS1115 breakout variants. The extraction follows the actual resistor nets to the documented signal and supply terminals. The ADS1115 rail passes through a documented ferrite. The source rail name `5.0V` on the BME280 board denotes its VIN net and does not establish the actual applied voltage.

`node tools/build-board-pullups.cjs` checks the generated records against the pinned board files. Use `--write` to regenerate. `node --test tools/build-board-pullups.test.cjs module-electrical-evidence.test.js` tests extraction, identity binding and dependency decisions. `node tools/browser-sensor-die-limits.cjs` verifies the source link in the production inspector. Set `CIRCUITMIND_EVIDENCE_DIR` to capture the browser report.

The Feather uses a resistor network, which this two-terminal extractor deliberately leaves unclassified. Pull-up presence does not establish bus voltage, total parallel resistance, rise time or power sequencing. Those remain circuit-level checks.

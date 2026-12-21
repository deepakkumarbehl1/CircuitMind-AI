# Manufacturer PCB power paths

Three exact library variants now expose power paths traced from pinned manufacturer PCB files: Adafruit BME280, VL53L0X and ADS1115. The first two contain MIC5225 regulators. The ADS1115 supply and return pass through separate ferrite beads. The generator checks the file hash, component values, pad nets and external terminal mappings before producing the runtime data.

The Studio inspector lists the documented PCB connections. CircuitGuard flags externally shorted rails on these exact boards, using the shared physical netlist. This does not establish board current, dropout under load, thermal margins or complete electrical safety.

Run `node tools/build-board-power-paths.cjs`, `node --test board-power-paths.test.js` and `node tools/browser-board-power-paths.cjs`. The [browser report](browser-report.json) and [screenshot](review.png) record a physical BME280 rail short and project reload. The [coverage report](coverage.json) records 39 partial profiles, 6,065 unverified and zero fully verified among 6,104 searchable records. Three have documented board power paths. Manufacturer sources and license notices are in [board-sources](../board-sources/).

# Source-backed board simulation expansion

The shared board-passive compiler now discovers every reviewed board map in the board-sources directory. It verifies the PCB hash, revision, source and production registry pin geometry before emitting a model. Simulation rejects altered artwork, dimensions or terminal coordinates.

| Board | Eligible passive branches | Excluded RC elements |
| --- | ---: | ---: |
| ADS1115 | 1 | 5 |
| BME280 | 5 | 2 |
| ESP32-S3 Reverse TFT Feather | 12 | 11 |
| VL53L0X | 6 | 3 |

The compiler includes only explicit two-terminal resistor and capacitor values whose two nets are exposed by the reviewed mapping. Resistor networks, internal-only connections and ambiguous values are excluded. Net-only port mappings retain their position-unverified status.

Real browser mouse wiring and production Simulation Lab runs verified all four boards. The Feather reset pull-up R1 measured 0.33 mA with an ideal 3.3 V test supply and reset tied to ground. The BME280 and VL53L0X checks measured 0.5 mA at 5 V; ADS1115 C2 had zero DC current. These are partial passive models, not active-device or firmware simulations.

[Browser report](../verification/visual-usability/production-followup/board-passives/report.json). Reproduce with `node tools/build-board-passives.cjs`, `node --test board-passives.test.js` and `node tools/browser-board-passives.cjs`.

The full regression suite passed 416 tests. The acceptance validator passed 41 gates and 41 focused checks. The IDE and release browser journeys both exited successfully. Their transports differ, as documented in the existing browser evidence.

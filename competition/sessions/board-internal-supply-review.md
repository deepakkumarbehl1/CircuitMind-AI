# Internal supply review

The pinned Adafruit BME280 and VL53L0X PCB sources connect the sensor supply and return pads to the MIC5225 output and ground. The import builder now checks those connections before emitting internal supply constraints. Bosch specifies 1.71–3.6 V for VDD and 1.2–3.6 V for VDDIO. The board connects both, so the intersection applies. ST specifies 2.6–3.5 V for AVDD and connects AVDDVCSEL to the main supply. I/O mode limits remain separate.

CircuitGuard compares declared output voltage against these ranges when output and return share a reference. Otherwise it can flag an incompatible nominal set point as a design review. A nominal set point does not establish actual voltage, tolerance, current or thermal safety. Neither board is promoted to fully verified.

The pinned-source replay and `node --test regulator-evidence.test.js board-power-paths.test.js` passed four tests, including out-of-range output, boundary and reference isolation checks. [Chrome acceptance](../verification/visual-usability/board-internal-supply/report.json) verified physical wiring, the new finding and persistence without page errors.

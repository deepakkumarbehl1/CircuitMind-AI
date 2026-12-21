# BME280 register probe

The production Simulation Lab can read an ideal Adafruit BME280 breakout placed and wired in Circuit Studio. Connect VIN and GND to a supported DC supply and connect SDI/SDA and SCK/SCL to separate host bus pins. Leave CS disconnected for I²C. Open **Simulation Lab → BME280 register probe**, choose the instance and select **Read registers**. Ground SDO/ADR to select address 0x76 instead of the default 0x77.

The probe checks the documented breakout identity, bus address, connections and solved supply voltage. It reads the chip ID, calibration registers and a forced measurement using simulated raw counts. The conversion follows the Bosch compensation equations. Raw settings are saved with the component and restored on reload.

## Sources and limits

- [Bosch BME280 datasheet](https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf), register map and compensation formulas.
- [Adafruit breakout pinout](https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts), board connections and address selection.
- Calibration coefficients are synthetic teaching fixtures, not measured factory trim. Raw counts are user inputs. This is an ideal register subset, not firmware emulation or a timing, noise, pull-up, current or environmental model.

## Verification

Run `node --test bme280-probe.test.js` and `node tools/browser-bme280-probe.cjs` from the repository root. The browser test uses the installed Chrome and Playwright, starts an isolated local server and performs real pointer wiring, changes the reading and verifies restoration after reload.

[Browser report](report.json), [wired canvas](wired.png), [probe view](conversion.png), [reading](reading.png), and [full regression output](node-test.log) preserve the observed results. The full suite passed 437 tests.

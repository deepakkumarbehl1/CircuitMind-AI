# Shared I²C firmware journey

The production browser placed and wired the documented Adafruit BME280 and SHT31-D breakouts to the same ESP32-S3 Reverse TFT Feather bus. Firmware Studio generated both drivers, and the downloaded sketch matched server generation from the exported project. The ideal BME280 probe ran and the project reopened with four parts and eight wires.

The [SHT31-D pinout](https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts) documents address 0x44 by default and 0x45 with ADDR tied to VIN. Tests cover both straps, ambiguous connections and a wired reset. A wired reset requires review before generation.

[Browser report](report.json) · [Sketch](CircuitMind.ino) · [Project](project.json) · [Firmware screenshot](06-firmware-studio.png)

Run `node tools/browser-competition-demo.cjs` with `CIRCUITMIND_DEMO_SHT31=1` and a separate `CIRCUITMIND_EVIDENCE_DIR` to reproduce. On PowerShell use `$env:CIRCUITMIND_DEMO_SHT31='1'`. The SHT31-D is included in generated firmware. Its sensor behavior is not simulated by the BME280 probe. Compilation and physical operation remain unverified.

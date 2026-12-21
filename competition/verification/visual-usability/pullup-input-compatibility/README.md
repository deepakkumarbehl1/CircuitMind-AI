# Pull-up input compatibility

The exact Reverse TFT Feather profile binds documented GPIO aliases to the ESP32-S3 RTC power domain where the chip pin table supports it. The [Espressif datasheet](https://documentation.espressif.com/esp32-s3_datasheet_en.pdf#page=65) gives the digital input high ceiling as VDD + 0.3 V under its stated DC test conditions. The [pin overview](https://documentation.espressif.com/esp32-s3_datasheet_en.pdf#page=16) identifies the relevant power domain. The board source connects the module supply to the 3.3 V net. Other GPIO domains remain unverified.

The [pinned BME280 PCB](../board-pullups/README.md) documents its two external pull-ups. CircuitGuard follows the actual wired signal and common return, reads declared rail voltages, and estimates the released bus high using the documented resistor conductances. It reviews a value above the input guidance. Missing, conflicting, unpowered or unshared reference evidence remains unknown. A shared physical input net produces one finding per controller.

The estimate excludes unmodeled pull-ups, active drivers, leakage, rise time and power sequencing. It does not certify a circuit as safe or establish actual operating voltages. The DC table specifies 3.3 V and 25 °C. Other supply voltages remain unknown and temperature is not modeled. Full board verification remains incomplete.

Run `node --test module-electrical-evidence.test.js` and `node tools/browser-pullup-compatibility.cjs`. The [browser report](report.json) records actual mouse wiring, a visible review at 5 V, resolution at 3.3 V and persistence.

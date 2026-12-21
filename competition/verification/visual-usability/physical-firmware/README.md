# Firmware from physical wiring

The production Firmware Studio now generates a BME280 sketch from the documented Adafruit breakout and ESP32-S3 Reverse TFT Feather physical connections. The bridge resolves the actual nets and the exact board target. Missing, shorted, conflicting or unverified mappings block generation. Existing circuit data is unchanged.

The board binding uses the exact source artwork and pin signature. The [Adafruit pinout](https://learn.adafruit.com/esp32-s3-reverse-tft-feather/pinouts), [Espressif Arduino variant](https://github.com/espressif/arduino-esp32/blob/master/variants/adafruit_feather_esp32s3_reversetft/pins_arduino.h) and [Adafruit board definition](https://github.com/adafruit/ci-arduino/blob/master/all_platforms.py) document the board and build target. The BME280 pin and address evidence comes from the [Adafruit guide](https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts).

[Browser result](report.json) · [Firmware screenshot](06-firmware-studio.png) · [Generated sketch](CircuitMind.ino) · [Project export](project.json) · [Compile result](compile-result.json)

The Chrome journey verifies the sketch, downloads it, exports the project and compares the browser sketch to server generation from the exported project. Run `node --test physical-firmware.test.js firmware.test.js` and `node tools/browser-competition-demo.cjs`.

Local compilation was attempted. Windows refused to launch the Xtensa compiler with an illegal system DLL relocation. No compiled binary or physical upload was verified. Other board and driver variants still need documented bindings. Firmware generation does not establish electrical safety.

The full regression suite passed 442 tests. All 52 acceptance gates validated. The [IDE](browser-ide-acceptance.json) and [release](browser-release-acceptance.json) browser journeys passed, including the five release viewport sizes. [Regression log](node-test.log) · [Gate log](gates.log) · [Focused log](focused.log)

## Evidence boundary

The repository's [central index](../../../EVIDENCE_INDEX.md), [session records](../../../sessions/README.md), Git history and [model usage record](../../../MODEL_USAGE.md) preserve contributions from both development threads. Original and integration commits remain distinguishable through Git history. Complete raw transcripts, unexposed model settings and per-tool timestamps were unavailable, so no new values are asserted here.

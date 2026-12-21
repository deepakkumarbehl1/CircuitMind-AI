# Reverse TFT Feather source review

The exact imported Adafruit ESP32-S3 Reverse TFT Feather variant is bound to its source artwork and pin signature. The [pinout guide](https://learn.adafruit.com/esp32-s3-reverse-tft-feather/pinouts) supplies board functions. The [Arduino variant header](https://github.com/espressif/arduino-esp32/blob/master/variants/adafruit_feather_esp32s3_reversetft/pins_arduino.h) supplies the mapped GPIO aliases. The header link follows the upstream branch and is not revision-pinned. [Power guidance](https://learn.adafruit.com/esp32-s3-reverse-tft-feather/power-management) describes the regulator's peak rating and thermal limitation.

The pinned PCB evidence identifies 30 header positions and six port nets whose physical locations remain unverified. D5, D6 and D9–D13 remain unavailable for automatic GPIO allocation. The onboard display and STEMMA QT share resources. Full board electrical, thermal and simulation verification remains incomplete.

`node --test module-electrical-evidence.test.js` verifies identity binding, aliases and shared nets. `node tools/browser-reverse-feather.cjs` exercises placement, physical mouse wiring, inspector evidence and reload in Chrome. Set `CIRCUITMIND_EVIDENCE_DIR` to write the screenshot and report here. The full regression suite passed 460 tests and the acceptance validator passed 55 gates at this checkpoint.

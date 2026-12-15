# Firmware toolchain matrix

This record separates installed evidence from dependencies that still require manual installation. Versions are recorded only when observed locally; no unavailable package version is inferred.

| Controller family | CircuitMind FQBN | Board package | Observed version | Status |
|---|---|---|---|---|
| Arduino Uno | `arduino:avr:uno` | `arduino:avr` Arduino AVR Boards | `1.8.8` locally present | Application subprocess currently fails at `avr-g++.exe` with Windows native DLL relocation; prior human/manual Uno compilation is preserved separately |
| ESP32-S3 | `esp32:esp32:esp32s3` | `esp32:esp32` Espressif ESP32 | Not observed | Manual install and real compile pending |
| ESP32-P4 | `esp32:esp32:esp32p4` | `esp32:esp32` Espressif ESP32 | Not observed | Manual install and real compile pending |
| RP2040 | `rp2040:rp2040:rpipico` | `rp2040:rp2040` Earle Philhower Raspberry Pi Pico/RP2040 | Not observed | Manual install and real compile pending |
| RP2350 | `rp2040:rp2040:rpipico2` | `rp2040:rp2040` Earle Philhower Raspberry Pi Pico/RP2040 | Not observed | Manual install and real compile pending |

## One-line PowerShell installation commands

Set `$cli` and `ARDUINO_DIRECTORIES_DATA` first, then run only the package required by the selected controller:

```powershell
& $cli core install arduino:avr
& $cli core install esp32:esp32
& $cli core install rp2040:rp2040
```

Generated BME280/SHT31 projects require these Library Manager identities:

```powershell
& $cli lib install "Adafruit BME280 Library" "Adafruit SHT31 Library" "Adafruit BusIO" "Adafruit Unified Sensor"
```

CircuitMind's generated dependency labels are `Arduino`, `Wire (board core)`, `Adafruit BME280 Library`, `Adafruit SHT31 Library`, `Adafruit BusIO` and `Adafruit Unified Sensor` as topology requires. No physical hardware verification is implied by compilation.

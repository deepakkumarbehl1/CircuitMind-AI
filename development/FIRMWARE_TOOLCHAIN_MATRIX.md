# Firmware toolchain matrix

This record separates installed evidence from dependencies that still require manual installation. Versions are recorded only when observed locally; no unavailable package version is inferred.

| Controller family | CircuitMind FQBN | Board package | Observed version | Status |
|---|---|---|---|---|
| Arduino Uno | `arduino:avr:uno` | `arduino:avr` Arduino AVR Boards | `1.8.8` locally present | Application subprocess currently fails at `avr-g++.exe` with Windows native DLL relocation; prior human/manual Uno compilation is preserved separately |
| ESP32-S3 | `esp32:esp32:esp32s3` | `esp32:esp32` Espressif ESP32 | `4.0.0` installed and externally observed | External generated BME280 compile reached the native compiler but failed on missing `bits/c++config.h` |
| ESP32-P4 | `esp32:esp32:esp32p4` | `esp32:esp32` Espressif ESP32 | `4.0.0` installed and externally observed | External generated BME280 compile failed on the same missing native C++ sysroot header |
| RP2040 | `rp2040:rp2040:rpipico` | `rp2040:rp2040` Earle Philhower Raspberry Pi Pico/RP2040 | `6.5.0` installed and externally observed | External generated BME280 compile reached the native compiler but failed on missing `bits/os_defines.h` |
| RP2350 | `rp2040:rp2040:rpipico2` | `rp2040:rp2040` Earle Philhower Raspberry Pi Pico/RP2350 | `6.5.0` installed and externally observed | External generated BME280 compile failed on the same missing native C++ sysroot header |

## One-line PowerShell installation commands

Set `$cli` and `ARDUINO_DIRECTORIES_DATA` first, then run only the package required by the selected controller:

```powershell
& $cli core install arduino:avr@1.8.8
& $cli core install esp32:esp32@4.0.0 --additional-urls https://espressif.github.io/arduino-esp32/package_esp32_index.json
& $cli core install rp2040:rp2040@6.5.0 --additional-urls https://github.com/earlephilhower/arduino-pico/releases/download/global/package_rp2040_index.json
```

## Final compiler acceptance boundary (2026-12-16)

The application compiler now uses bounded configurable deadlines from 1 second through 15 minutes (default 15 minutes), emits target/elapsed/progress events, accepts cancellation, classifies timeout/cancel/compiler/environment outcomes, and reuses only successful cache entries with exact target/source/dependency/toolchain identity. The acceptance harness supports `CIRCUITMIND_ACCEPT_TARGETS`, `CIRCUITMIND_DEADLINE_MS`, `CIRCUITMIND_CACHE_TTL_MS` and `CIRCUITMIND_PROGRESS=1`.

Required human intervention: repair the previously observed external `bits/c++config.h` / `bits/os_defines.h` native sysroot defects, then run only the outstanding representative targets.

Single-line PowerShell acceptance command:

```powershell
$env:ARDUINO_DIRECTORIES_DATA='R:\'; $env:CIRCUITMIND_ACCEPT_TARGETS='ESP32-S3,ESP32-P4,RP2040,RP2350'; $env:CIRCUITMIND_DEADLINE_MS='900000'; $env:CIRCUITMIND_PROGRESS='1'; node tools/firmware-compiler-acceptance.cjs
```

Generated BME280/SHT31 projects require these Library Manager identities:

```powershell
& $cli lib install "Adafruit BME280 Library" "Adafruit SHT31 Library" "Adafruit BusIO" "Adafruit Unified Sensor"
```

CircuitMind's generated dependency labels are `Arduino`, `Wire (board core)`, `Adafruit BME280 Library`, `Adafruit SHT31 Library`, `Adafruit BusIO` and `Adafruit Unified Sensor` as topology requires. No physical hardware verification is implied by compilation.

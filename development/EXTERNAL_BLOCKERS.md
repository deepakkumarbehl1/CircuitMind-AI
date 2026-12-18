# External verification blockers

These blockers are preserved from prior Goals and are not retried by workflow tasks.

| ID | Blocker | Reproduction / evidence | Required change | Status |
|---|---|---|---|---|
| BLK-HTTPS | Outbound HTTPS or repository access is unavailable in some sandboxes | Prior importer and datasheet records document failed external retrieval | Network permission or supplied local archive | Blocked |
| BLK-BROWSER | Browser loopback/initialization is unavailable in some sandboxes | Browser smoke records mark acceptance pending and provide local harnesses | Browser permission or user-run local harness | Blocked |
| BLK-VISUAL-IDE-2026-12-15 | Direct browser verification of the redesigned isolated build timed out at `http://127.0.0.1:4178`; the existing smoke harness also cannot load because `playwright` is not installed in the worktree | `node tools/browser-startup-smoke.cjs` → `Cannot find module 'playwright'`; in-app browser navigation → `ERR_CONNECTION_TIMED_OUT` | Run the preserved local server and placement/wiring flow in a browser with loopback access and Playwright/Chrome available; visually accept the IDE shell and verify a physical component appears, retains artwork/terminals, and wires | Pending acceptance |
| BLK-REGISTRY-BROWSER-2026-12-15 | Direct browser/Node HTTP navigation from the CircuitMind root cannot connect to loopback (`127.0.0.1`, Node/PowerShell `EACCES`) | The original isolated-port harness and a one-time child `node server.js` probe produced `Error: connect EACCES 127.0.0.1:<ephemeral-port>`; the handler-routed `node tools/browser-registry-smoke.cjs` now passes the registry interaction audit and writes `browser-registry-acceptance.json` | Permit direct browser/HTTP loopback access when validating the actual running process; follow `development/MANUAL_BROWSER_ACCEPTANCE.md` | Direct-socket path remains blocked; no further retry planned. Handler-routed registry and IDE browser evidence are verified separately and do not erase this direct-socket limitation |
| BLK-HW | No attached physical hardware is available for upload/telemetry verification | Compilation is now externally verified, but no board connection or upload result was supplied | Connected target and explicit upload authorization | Hardware verification only |
| BLK-CODEX-NATIVE-LOADER-2026-12-15 | The restricted Codex execution environment reports Windows `Illegal System DLL Relocation` from native compiler executables | Codex-side generated ESP32-S3 (`xtensa-esp32s3-elf-g++.exe`) and RP2040 (`arm-none-eabi-g++.exe`) attempts reached installed packages but failed at native executable loading. The pasted external consolidated report separately reached all installed toolchains and exposed missing C++ sysroot headers for ESP32/RP builds | No repository change; retain as environment-specific and do not conflate it with the external header failures | External limitation |
| BLK-FIRMWARE-NATIVE-HEADERS-2026-12-16 | External ESP32/RP acceptance reaches the installed compilers but cannot find native C++ sysroot headers | `esp32:esp32 4.0.0` reports missing `bits/c++config.h`; `rp2040:rp2040 6.5.0` reports missing `bits/os_defines.h`; AVR succeeds in the same pasted consolidated report | Repair the corresponding installed native toolchain outside Codex, then rerun only the affected representative targets | Pending external toolchain repair |
| BLK-SOURCE-COLLECTION-2026-12-15 | Optional SparkFun, Seeed Studio, Arduino and complete KiCad collections are not present as local archives and their revisions could not be verified in this environment | `tools/sources.js` records each authoritative repository with `revision:null`; registry audit counts only the three available source files | Supply archives under `.review/physical/` from the exact repositories [SparkFun](https://github.com/sparkfun/Fritzing-Library/archive/refs/heads/master.zip), [Seeed Studio](https://github.com/Seeed-Studio/Fritzing-Library/archive/refs/heads/master.zip), [Arduino](https://github.com/arduino/Arduino/archive/refs/heads/master.zip), [KiCad footprints](https://github.com/KiCad/kicad-footprints/archive/refs/heads/master.zip), and [KiCad symbols](https://github.com/KiCad/kicad-symbols/archive/refs/heads/master.zip), or permit one verified fetch; then run the existing resumable import adapters | Blocked |

Local implementation and deterministic tests remain independently actionable. Do not convert these blockers into passing evidence.

## Firmware acceptance supersession (2026-12-18)

The human-supplied `Desktop\firmware-final-acceptance.json` report, using the Windows SUBST short-path workaround and extended deadline, records successful standalone ESP32-S3 and ESP32-P4 compilation and successful Arduino Uno/ESP32-S3 multi-controller compilation. Therefore the missing-native-header and four-minute-timeout classifications are superseded for those covered results. They remain historical for audit traceability and are not evidence of a current failure. The report contains no elapsed-time measurements and does not select standalone Uno, RP2040 or RP2350; those targets retain their prior evidence status.

## Firmware dependency intervention (2026-12-15) — resolved by human setup

The owner manually installed and verified Arduino AVR Boards `1.8.8` and supplied successful execution of the application acceptance harness using the corrected data directory `C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI.arduino-data`:

```powershell
$cli = 'C:\Users\darsh\AppData\Local\Programs\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe'
$env:ARDUINO_DIRECTORIES_DATA = 'C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI.arduino-data'
& $cli config init --overwrite
& $cli core update-index
& $cli core install arduino:avr
& $cli core list
& $cli lib list
```

Official sources: [Arduino CLI installation](https://arduino.github.io/arduino-cli/latest/installation/), [Arduino AVR Boards](https://github.com/arduino/ArduinoCore-avr), and [Arduino Library Manager](https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-installing-a-library/). This installation blocker is resolved. Do not infer physical hardware verification from compilation.

### Current local compiler result (2026-12-15)

The human-run application acceptance reported `successfulGeneratedCompile.ok=true`, `intentionalCompilerError.ok=false`, `approvedCorrection.changed=true` and `approvedCorrection.ok=true`. It reported 1592 bytes of flash used out of 32256 and 192 bytes of SRAM used out of 2048, leaving 1856 bytes. The Codex environment's earlier `avr-g++.exe` `Illegal System DLL Relocation` remains a separate environment limitation; it is not evidence that the installed Windows toolchain is broken and must not trigger another retry here.

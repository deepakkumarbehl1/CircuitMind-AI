# External verification blockers

These blockers are preserved from prior Goals and are not retried by workflow tasks.

| ID | Blocker | Reproduction / evidence | Required change | Status |
|---|---|---|---|---|
| BLK-HTTPS | Outbound HTTPS or repository access is unavailable in some sandboxes | Prior importer and datasheet records document failed external retrieval | Network permission or supplied local archive | Blocked |
| BLK-BROWSER | Browser loopback/initialization is unavailable in some sandboxes | Browser smoke records mark acceptance pending and provide local harnesses | Browser permission or user-run local harness | Blocked |
| BLK-VISUAL-IDE-2026-12-15 | Direct browser verification of the redesigned isolated build timed out at `http://127.0.0.1:4178`; the existing smoke harness also cannot load because `playwright` is not installed in the worktree | `node tools/browser-startup-smoke.cjs` → `Cannot find module 'playwright'`; in-app browser navigation → `ERR_CONNECTION_TIMED_OUT` | Run the preserved local server and placement/wiring flow in a browser with loopback access and Playwright/Chrome available; visually accept the IDE shell and verify a physical component appears, retains artwork/terminals, and wires | Pending acceptance |
| BLK-REGISTRY-BROWSER-2026-12-15 | Direct browser/Node HTTP navigation from the CircuitMind root cannot connect to loopback (`127.0.0.1`, Node/PowerShell `EACCES`) | The original isolated-port harness and a one-time child `node server.js` probe produced `Error: connect EACCES 127.0.0.1:<ephemeral-port>`; the handler-routed `node tools/browser-registry-smoke.cjs` now passes the registry interaction audit and writes `browser-registry-acceptance.json` | Permit direct browser/HTTP loopback access when validating the actual running process; follow `development/MANUAL_BROWSER_ACCEPTANCE.md` | Direct-socket path remains blocked; no further retry planned. Handler-routed registry and IDE browser evidence are verified separately and do not erase this direct-socket limitation |
| BLK-HW | No attached hardware/compiler target is available | Existing status records mark hardware and compiler checks unverified | Connected target and toolchain | Blocked |
| BLK-SOURCE-COLLECTION-2026-12-15 | Optional SparkFun, Seeed Studio, Arduino and complete KiCad collections are not present as local archives and their revisions could not be verified in this environment | `tools/sources.js` records each authoritative repository with `revision:null`; registry audit counts only the three available source files | Supply archives under `.review/physical/` from the exact repositories [SparkFun](https://github.com/sparkfun/Fritzing-Library/archive/refs/heads/master.zip), [Seeed Studio](https://github.com/Seeed-Studio/Fritzing-Library/archive/refs/heads/master.zip), [Arduino](https://github.com/arduino/Arduino/archive/refs/heads/master.zip), [KiCad footprints](https://github.com/KiCad/kicad-footprints/archive/refs/heads/master.zip), and [KiCad symbols](https://github.com/KiCad/kicad-symbols/archive/refs/heads/master.zip), or permit one verified fetch; then run the existing resumable import adapters | Blocked |

Local implementation and deterministic tests remain independently actionable. Do not convert these blockers into passing evidence.

## Firmware dependency intervention (2026-12-15)

The installed Arduino CLI executable is available at `C:\Users\darsh\AppData\Local\Programs\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe`; `.arduino-data\package_index.json` is missing, so no real compilation result is claimed. The user can perform the one-time installation from an authorized Windows PowerShell:

```powershell
$cli = 'C:\Users\darsh\AppData\Local\Programs\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe'
$env:ARDUINO_DIRECTORIES_DATA = 'C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI\.arduino-data'
& $cli config init --overwrite
& $cli core update-index
& $cli core install arduino:avr
& $cli core list
& $cli lib list
```

Official sources: [Arduino CLI installation](https://arduino.github.io/arduino-cli/latest/installation/), [Arduino AVR Boards](https://github.com/arduino/ArduinoCore-avr), and [Arduino Library Manager](https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-installing-a-library/). Verification requires `arduino:avr:uno` to appear in `core list`, after which the existing `node --test firmware.test.js access.test.js server.test.js` and the Code workspace compile action can be used. Do not record a successful build until Arduino CLI returns exit code 0 for the generated sketch.

### Current local compiler result (2026-12-15)

The package index and Arduino AVR platform are now present locally, and the existing compiler performed one real `arduino:avr:uno` build attempt against a generated sketch. It reached toolchain initialization but exited nonzero because `avr-g++.exe` reported Windows `Illegal System DLL Relocation`; this is a genuine failed compilation, not fixture evidence. No network or installer retry was performed. Required resolution is a repaired/reinstalled compatible AVR toolchain on Windows, followed by one fresh exit-code-0 build and preservation of its compiler log.

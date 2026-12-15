# External verification blockers

These blockers are preserved from prior Goals and are not retried by workflow tasks.

| ID | Blocker | Reproduction / evidence | Required change | Status |
|---|---|---|---|---|
| BLK-HTTPS | Outbound HTTPS or repository access is unavailable in some sandboxes | Prior importer and datasheet records document failed external retrieval | Network permission or supplied local archive | Blocked |
| BLK-BROWSER | Browser loopback/initialization is unavailable in some sandboxes | Browser smoke records mark acceptance pending and provide local harnesses | Browser permission or user-run local harness | Blocked |
| BLK-REGISTRY-BROWSER-2026-12-15 | Bounded isolated registry smoke could not connect from the browser runner to the automatically allocated local port (`127.0.0.1:62834`, Node `EACCES`; existing `4178` is occupied by an unrelated stale listener) | `node tools/browser-registry-smoke.cjs` starts the server on port 0, then fails before navigation with `Error: connect EACCES 127.0.0.1:62834` | Permit the browser runner to reach an ephemeral loopback port or run the preserved harness locally outside the restricted browser sandbox | Blocked |
| BLK-HW | No attached hardware/compiler target is available | Existing status records mark hardware and compiler checks unverified | Connected target and toolchain | Blocked |
| BLK-SOURCE-COLLECTION-2026-12-15 | Optional SparkFun, Seeed Studio, Arduino and complete KiCad collections are not present as local archives and their revisions could not be verified in this environment | `tools/sources.js` records each authoritative repository with `revision:null`; registry audit counts only the three available source files | Supply archives under `.review/physical/` from the exact repositories [SparkFun](https://github.com/sparkfun/Fritzing-Library/archive/refs/heads/master.zip), [Seeed Studio](https://github.com/Seeed-Studio/Fritzing-Library/archive/refs/heads/master.zip), [Arduino](https://github.com/arduino/Arduino/archive/refs/heads/master.zip), [KiCad footprints](https://github.com/KiCad/kicad-footprints/archive/refs/heads/master.zip), and [KiCad symbols](https://github.com/KiCad/kicad-symbols/archive/refs/heads/master.zip), or permit one verified fetch; then run the existing resumable import adapters | Blocked |

Local implementation and deterministic tests remain independently actionable. Do not convert these blockers into passing evidence.

# External verification blockers

These blockers are preserved from prior Goals and are not retried by workflow tasks.

| ID | Blocker | Reproduction / evidence | Required change | Status |
|---|---|---|---|---|
| BLK-HTTPS | Outbound HTTPS or repository access is unavailable in some sandboxes | Prior importer and datasheet records document failed external retrieval | Network permission or supplied local archive | Blocked |
| BLK-BROWSER | Browser loopback/initialization is unavailable in some sandboxes | Browser smoke records mark acceptance pending and provide local harnesses | Browser permission or user-run local harness | Blocked |
| BLK-HW | No attached hardware/compiler target is available | Existing status records mark hardware and compiler checks unverified | Connected target and toolchain | Blocked |

Local implementation and deterministic tests remain independently actionable. Do not convert these blockers into passing evidence.

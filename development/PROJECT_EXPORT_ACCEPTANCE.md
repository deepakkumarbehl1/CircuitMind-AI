# Project documentation and export acceptance — 2026-12-16

## Implementation checkpoint

Branch `codex/project-export`, based on committed `main` at `8d8ec05`. The blocked firmware milestone and its records were not changed.

`documentation.js` derives a versioned report model from the live project serializer: circuits/controllers, component inventory with quantities and source labels, declared GPIOs, system links, terminal-to-terminal wiring rows, buses, power values, unresolved risks, firmware status and simulation status. Unknown and unconnected values remain explicit; the report never certifies construction readiness.

Studio now exposes one compact `Documentation & exports` dialog. It provides a live preview and downloads/opens:

- printable engineering report (browser print to PDF);
- BOM CSV;
- wiring CSV;
- architecture SVG;
- portable project JSON containing the project and derived documentation.

The existing Code workspace firmware project export/compiler path remains authoritative and is not duplicated.

## Verification evidence

| Check | Evidence | Result |
|---|---|---|
| Documentation model and formats | `node --test documentation.test.js server.test.js startup.test.js` | 12/12 passed |
| Full repository regression | `NODE_PATH=...\CircuitMind-AI\node_modules node --test` | 276/276 passed; the worktree used the already-installed main dependency directory, no install/network action |
| Live Studio dialog | Chromium through `http://127.0.0.1:4178/` | Dialog visible; live preview showed 3 circuits, 6 component records, 1 system connection and 3 unresolved ground-return risks |
| Actual artifact | Browser download via BOM CSV control | `C:\Users\darsh\Downloads\circuitmind-bom.csv`, readable CSV with controller and BME280/SHT31-D rows |
| Portable round trip | Browser portable JSON download, file-input import, active-project inspection | `C:\Users\darsh\Downloads\circuitmind-project-portable.json` imported as a new third project; all three original circuits were present and selected project state was preserved |
| Engineering PDF | Browser report control followed by byte inspection | `C:\Users\darsh\Downloads\circuitmind-engineering-report.pdf`; `%PDF-1.4`, 2,333 bytes, one `/Type /Page` object |

The direct browser acceptance route remains subject to the repository's existing environment restrictions; this run used the available local server browser surface. No firmware compilation, network retrieval or hardware verification was repeated.

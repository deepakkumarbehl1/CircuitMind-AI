# Onsemi BJT profile batch

Date: 2026-12-14  
Checkpoint: working tree from `7206a0a4` plus this batch  
Scope: five exact onsemi TO-92 variants verified together through the shared manufacturer-review and browser workflows.

## Profiles

| Device | Exact variant | Datasheet | Package geometry | Limits |
| --- | --- | --- | --- | --- |
| 2N3904BU | `digikey-kicad:ON Semiconductor:2N3904BU:digikey-footprints:TO-92-3` | [2N3904](https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf) | 3 terminals, 1.27 mm pitch | VCEO 40 V, IC 200 mA, θJA 357 °C/W |
| 2N3904TA | `digikey-kicad:ON Semiconductor:2N3904TA:digikey-footprints:TO-92-3_Formed_Leads` | [2N3904](https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf) | 3 terminals, 2.6 mm pitch | VCEO 40 V, IC 200 mA, θJA 357 °C/W |
| 2N3904TF | `digikey-kicad:ON Semiconductor:2N3904TF:digikey-footprints:TO-92-3_Formed_Leads` | [2N3904](https://www.onsemi.com/download/data-sheet/pdf/2n3904-d.pdf) | 3 terminals, 2.6 mm pitch | VCEO 40 V, IC 200 mA, θJA 357 °C/W |
| BC33725TA | `digikey-kicad:ON Semiconductor:BC33725TA:digikey-footprints:TO-92-3_Formed_Leads` | [BC337](https://www.onsemi.com/download/data-sheet/pdf/bc337-d.pdf) | 3 terminals, 2.6 mm pitch | VCEO 45 V, IC 800 mA, θJA 357 °C/W |
| BC33740TA | `digikey-kicad:ON Semiconductor:BC33740TA:digikey-footprints:TO-92-3_Formed_Leads` | [BC337](https://www.onsemi.com/download/data-sheet/pdf/bc337-d.pdf) | 3 terminals, 2.6 mm pitch | VCEO 45 V, IC 800 mA, θJA 357 °C/W |

These are datasheet limits and package reference metrics, not a claim that an arbitrary circuit is safe. CircuitGuard still requires the actual load, base network, duty cycle, ambient and board cooling to be known.

## Verification evidence

- `node --test --test-concurrency=1 device-electrical-evidence.test.js`: 14/14 passed, including one grouped test covering all five variants, exact pin roles, voltage/current limits and variant-drift rejection.
- `node tools/verify-manufacturer-profiles.cjs 2N3904BU 2N3904TA 2N3904TF BC33725TA BC33740TA`: 5/5 package audits passed; generated artwork terminal geometry matched the registry projection.
- `CIRCUITMIND_EVIDENCE_DIR=.review/bjt-batch node tools/browser-onsemi-regulator.cjs 2N3904BU 2N3904TA 2N3904TF BC33725TA BC33740TA`: 50/50 inspector checks passed, persisted after reload, zero page errors.
- `node tools/audit-electrical-coverage.cjs`: 6,104 searchable records, 1,214 source-backed variants, 85 fully verified profiles (77 devices and 8 boards), 1,129 partial and 4,890 unverified records.
- `node --test --test-concurrency=1`: 588/588 tests passed, zero failures (`.review/bjt-batch/full-suite.log`). Acceptance-gate validation reports 122 unique valid gates.

The five profiles use the existing generic renderer, terminal mapper, electrical bridge and CircuitGuard; no component-specific canvas implementation was added.

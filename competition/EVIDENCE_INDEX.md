# Competition Evidence Index

[Diodes Incorporated 1N4007-T profile batch](sessions/diodes-1n4007-profile-batch.md) records the exact rectifier datasheet review, physical package check, CircuitGuard test and Studio persistence.

[Texas Instruments LM741CN/NOPB profile batch](sessions/ti-lm741-profile-batch.md) records the exact PDIP-8 operational amplifier review, CircuitGuard rail reassessment and Studio persistence.

[Main runtime and external audit follow-up](verification/main-runtime-audit/README.md) records startup measurements, dependency and cache fixes, browser journeys and remaining coverage limits.

[Analog, thermal and ADC modules](sessions/analog-thermal-adc-evidence.md) records five source-bound variants and the ADS1015 wired simulation journey.

[Breakout input rails](sessions/breakout-input-rails-evidence.md) records the exact board supply checks, Chrome correction journey and separate device/board verification counts.

This is the central additive index for the final Evidence Pack. Detailed records remain in their original locations; this index prevents accidental overwrites and records unavailable metadata explicitly.

[Development workflow audit](../development/DEVELOPMENT_WORKFLOW_AUDIT_2026-12-22.md) records the confirmed runtime fixes, stale/unproven audit claims, focused tests and remaining packaging/browser limitations.

[Canonical current electrical coverage](../development/ELECTRICAL_PROFILE_COVERAGE_CURRENT.md) separates the live 1,211/59/1,152/4,893 profile counts from preserved historical session snapshots.

[Judge walkthrough](verification/visual-usability/judge-walkthrough/README.md) records the faulty-circuit finding, physical correction and supported firmware generation. [Release ZIP reproduction](../development/RELEASE_ZIP_REPRODUCTION_2026-12-28.md) records the archive hash, clean install commands and socket limitation.

## Current repository and records

| Canonical master pack | [`CODEX_EVIDENCE_PACK.md`](CODEX_EVIDENCE_PACK.md) | Authoritative consolidated pack; reconciliation from preliminary checkpoint `789cba5` is included here |
| Latest UI/library descendants | Git checkpoints `cb81b7d`, `5ec049e`, `8bcdb49`, `36702e4`, integrated release `c355447` | Artwork quarantine, triage report, production-renderer contact sheets, count reconciliation and unified Evidence Pack integration |
| Evidence validator | [`../tools/validate-evidence.cjs`](../tools/validate-evidence.cjs) | Deterministic checks; `node tools/validate-evidence.cjs --mode development` passes. Release/submission remain fail-closed while unresolved requirements remain. |

| Evidence | Location | State |
|---|---|---|
| Logic and analog manufacturer evidence | [Session](sessions/logic-regulator-manufacturer-evidence.md) | Exact package evidence and wired input checks |
| Wire motion and PCB pad follow-up | [Session](sessions/wire-motion-and-pcb-pad-followup.md) | Chrome pointer replay, repeated ground labels and source-derived PCB pad views; assembled positions remain partly unverified |
| Competition pack and implementation checkpoints | [`CODEX_EVIDENCE_PACK.md`](CODEX_EVIDENCE_PACK.md) | Preserved; update at milestone boundaries |
| Original prompts and directives | [`prompts/`](prompts/) | Available records are preserved; later chat prompts remain available only through the conversation where no exported record exists |
| Session records | [`sessions/`](sessions/) | Additive; current evidence-only record and prior session records retained |
| P2/P3 project recovery session | [`sessions/2026-12-18-p2-project-recovery.md`](sessions/2026-12-18-p2-project-recovery.md) | Browser and focused-test evidence for duplicate, bounded import and local snapshot recovery; direct localhost limitation preserved |
| Visual label acceptance session | [`sessions/2026-12-19-label-visibility.md`](sessions/2026-12-19-label-visibility.md) | Screen-space artwork, terminal and component-name obstruction evidence across five viewport sizes |
| Performance and lazy-library acceptance session | [`sessions/2026-12-19-performance-acceptance.md`](sessions/2026-12-19-performance-acceptance.md) | Measured startup/input/search/placement/wiring/zoom/workspace timings; lazy XL6009 search/place/reload; Academy, Mentor, release and offline checks |
| Canvas editing acceptance session | [`sessions/2026-12-19-canvas-editing-acceptance.md`](sessions/2026-12-19-canvas-editing-acceptance.md) | Shift-click multi-select, independent duplication/undo, lock-protected movement and snap persistence; group drag remains explicitly partial |
| Shared workspace journey acceptance | [`sessions/2026-12-19-shared-workspace-journey.md`](sessions/2026-12-19-shared-workspace-journey.md) | Architect → Build → Review → Simulate → Code → export → reload with shared physical state, project search and explicit unsupported simulation status |
| Workspace guidance acceptance | [`sessions/2026-12-19-workspace-guidance-acceptance.md`](sessions/2026-12-19-workspace-guidance-acceptance.md) | Release-browser assertion that all six workspace routes expose non-empty contextual next-step guidance at desktop and mobile viewports |
| Net highlighting acceptance | [`sessions/2026-12-19-net-highlighting-acceptance.md`](sessions/2026-12-19-net-highlighting-acceptance.md) | Generic wire-net focus via toolbar and shift-click, Escape clearing, with existing physical wiring and lazy-library journey preserved |
| Project guard acceptance | [`sessions/2026-12-19-project-guard-acceptance.md`](sessions/2026-12-19-project-guard-acceptance.md) | Dirty-state API and beforeunload protection verified in the release journey; autosave and safe project boundaries preserved |
| Touch acceptance | [`sessions/2026-12-19-touch-acceptance.md`](sessions/2026-12-19-touch-acceptance.md) | Mobile Chromium verifies canvas panning, single-component movement, generic two-component Multi-select movement, two exposed terminals and terminal wiring; crossings remain explicitly non-connected |
| P2/P3 acceptance matrix | [`../development/P2_P3_ACCEPTANCE_MATRIX.md`](../development/P2_P3_ACCEPTANCE_MATRIX.md) | Requirement-by-requirement main-checkout audit with source functions, gates, browser evidence and explicit partial/blocked limitations |
| Explicit crossing acceptance | [`../development/CROSSING_ACCEPTANCE.md`](../development/CROSSING_ACCEPTANCE.md) | Generic diagonal wire crossing is separately rendered, explicitly connected/disconnected, persisted through reload and exposed as a shared virtual net edge |
| P2/P3 coordinated integration boundary | [`../development/P2_P3_COORDINATED_INTEGRATION.md`](../development/P2_P3_COORDINATED_INTEGRATION.md) | Active-main contracts, preserved checkpoints, evidence commands and explicit parallel-worktree merge gate |
| P2/P3 engineering integration | [`sessions/2026-12-19-p2p3-engineering-integration.md`](sessions/2026-12-19-p2p3-engineering-integration.md) | Seven engineering handoff commits integrated in an isolated branch; 316 tests, 37 gates, registry counts and pre-purchase browser evidence; promotion remains authorization-gated |
| Smart Hardware Warning integration | [`sessions/2026-12-19-warning-system-integration.md`](sessions/2026-12-19-warning-system-integration.md) | Independent warning-system commits integrated on `codex/p2p3-integration`; real physical HC-SR04→ESP32 wiring produced a CircuitGuard warning, Locate/resolution/reload/mobile/pre-purchase Mentor evidence passed; direct sockets and hardware remain blocked |
| Portability and distribution audit | [`../development/PORTABILITY_DISTRIBUTION_AUDIT_2026-12-19.md`](../development/PORTABILITY_DISTRIBUTION_AUDIT_2026-12-19.md) | Clean `git archive` export installed from the lockfile, passed 316 tests, server startup, six-workspace browser acceptance and pre-purchase acceptance; external/optional dependencies and release exclusions classified |
| Daily activity logs | [`daily-logs/`](daily-logs/) | Partial; missing dates are not reconstructed |
| Human contributions and manual setup | [`HUMAN_CONTRIBUTIONS.md`](HUMAN_CONTRIBUTIONS.md), [`MODEL_USAGE.md`](MODEL_USAGE.md) | Preserved; unavailable model/reasoning/session metadata is identified there |
| Blockers and resolutions | [`../development/EXTERNAL_BLOCKERS.md`](../development/EXTERNAL_BLOCKERS.md) | Preserved with reproduction and required input |
| Technical acceptance evidence | [`../development/ACCEPTANCE_GATES.md`](../development/ACCEPTANCE_GATES.md), [`../development/ACCEPTANCE_GATES.json`](../development/ACCEPTANCE_GATES.json) | Canonical gate register |
| Firmware toolchain matrix | [`../development/FIRMWARE_TOOLCHAIN_MATRIX.md`](../development/FIRMWARE_TOOLCHAIN_MATRIX.md) | Exact CircuitMind FQBNs, observed package state, dependencies and manual commands |
| Electrical evidence | [`../development/ELECTRICAL_SAFETY_ACCEPTANCE_MATRIX.md`](../development/ELECTRICAL_SAFETY_ACCEPTANCE_MATRIX.md) | Canonical safety/calculation limitations and results |
| Browser screenshots/reports | [`../.review/visual/`](../.review/visual/), root `browser-*-acceptance.json` files | Preserve generated reports and screenshots; direct-socket limitations remain explicit |
| Independent security/accessibility audit | [`sessions/2026-12-20-security-accessibility-audit.md`](sessions/2026-12-20-security-accessibility-audit.md) | Architecture HTML interpolation fixed with escaping/DOM construction; focused security, server, startup, accessibility and physical-asset checks passed |
| UI transformation checkpoint | [`../development/UI_TRANSFORMATION_ACCEPTANCE.md`](../development/UI_TRANSFORMATION_ACCEPTANCE.md), `controller-lifecycle.test.js`, `tools/browser-controller-lifecycle.cjs`, `tools/browser-ide-acceptance.cjs` | Controller-centric lifecycle, blank projects, original canvas-first shell, themes, physical hit handling and handler-routed browser evidence on `codex/ui-transformation`; compact instrument and full performance/control inventory remain partial |
| UI transformation follow-up | [`sessions/2026-12-19-ui-transformation-followup.md`](sessions/2026-12-19-ui-transformation-followup.md) | 1280×720 visual capture, clean tracked-source ZIP audit, current regression/gate counts and explicit mobile/performance replay limitations |
| Approved-video UI comparison | [`sessions/2026-12-19-ui-video-comparison.md`](sessions/2026-12-19-ui-video-comparison.md) | Dedicated Academy and Review, canvas-first Studio, six side-by-side reference comparisons, handler-routed browser screenshots and explicit remaining visual/release-gate limitations on `codex/ui-transformation` |
| Architecture and decisions | [`../development/ACTIVE_GOAL.md`](../development/ACTIVE_GOAL.md), [`../development/DECISION_LOG.md`](../development/DECISION_LOG.md) | Canonical implementation history |
| Git checkpoints | Repository Git history | Use `git log --oneline --decorate --all` and checkpoint records; do not rewrite history |

## Thread consolidation

| Thread | Available evidence | Unavailable or unresolved |
|---|---|---|
| Current thread / Goal `01a278da-39e1-78e3-a108-2d76b11c9492` | Prompts in the conversation, commits through the current repository HEAD, acceptance reports, screenshots, tests, blockers and this index | Raw platform transcript export, model/reasoning configuration and independent per-message telemetry are not available as repository files |
| Parallel Codex development thread | Its implementation checkpoints are referenced in `CODEX_EVIDENCE_PACK.md`, `ACTIVE_GOAL.md`, Git history and acceptance records; integration commits remain preserved | Parallel thread identifier, raw transcript, exact session metadata and any records not written to the repository are unavailable; do not infer or duplicate them |

The previous assistant response and the current thread’s prior prompts are part of the conversation evidence. Where a raw transcript cannot be exported, this index preserves the reference and states that limitation rather than recreating text or claiming complete metadata.

## Incremental preservation rules

- Append one record per genuinely new session or milestone; link existing records instead of copying them.
- Before integrating a worktree, record its branch/checkpoint, affected files, tests, screenshots, authoring thread and unresolved conflicts.
- Preserve failed verification attempts and environmental blockers alongside successful retries/resolutions.
- Keep human-supplied archives, manual dependency/browser installation and manual acceptance steps attributed to the human contribution record.
- Before final submission, generate one consolidated pack from this index, measure its size, remain under 10 MB, and list every omitted/unavailable item.
## Visual usability follow-up

[Verification and root causes](sessions/2026-12-20-visual-usability.md) records the work on `codex/visual-usability` after security checkpoint `6e619b5`. [Screenshots](visual-usability/) preserve the desktop before/after comparison. Browser release results are in [the acceptance report](../browser-release-acceptance.json).
[Source mapping repair and verification](sessions/visual-source-repair-followup.md) records the latest browser and registry evidence.
[Module electrical evidence follow-up](sessions/module-electrical-evidence-followup.md) records source-backed partial profiles and real browser verification.
[Shared adapter artwork follow-up](sessions/shared-adapter-art-followup.md) records source matching and browser evidence.
[Internal topology follow-up](sessions/internal-topology-followup.md) records source-declared bus integration and real canvas verification.

[Visual and wiring follow-up](verification/visual-usability/wiring-followup/README.md) records the exhaustive geometry audit, real browser journeys, full pin-map verification, source coverage and remaining electrical limitations.

[Visual and source verification follow-up](verification/visual-usability/source-and-browser-followup/README.md) records the latest browser, registry and manufacturer-board checks. [Design proposal](verification/visual-usability/design-proposal/README.md) awaits owner approval.

[Final visual review](verification/visual-usability/final-review/README.md) records fresh Studio, artwork, board, release and simulation evidence, the reference-selection correction, and remaining verification limits. The design proposal remains preview-only.

[ADS1115 board follow-up](verification/visual-usability/ads1115-followup/README.md) records the additional manufacturer PCB comparison and real mouse verification of all 52 matched header terminals across four boards.

[Physical library and search polish](sessions/physical-library-and-search-polish.md) records the reviewed Adafruit additions, actual browser interactions, UI corrections and remaining limits.

## Approved production design and physical topology follow-up

[Production design, screenshots and verification](verification/visual-usability/approved-production/README.md) records the approved UI integration, registry audit, source-declared internal connection repair and browser journeys. Manufacturer-level verification remains incomplete.

[Registry and production follow-up](verification/visual-usability/registry-followup/README.md) records the pinned source-label corrections, dense-header zoom behavior, complete canvas geometry audit, passive mouse wiring and current limitations.

[Source-backed signal simulation](sessions/source-backed-signal-simulation.md) records the partial board models, pulse-echo browser journey and limitations.

[Cross-folder Fritzing source recovery](sessions/fritzing-cross-folder-source-recovery.md) records the updated source agreement audit and browser results.

[Board simulation expansion](sessions/board-simulation-expansion.md) documents four source-backed partial board models and browser measurements.

[Production verification follow-up](verification/visual-usability/goal-verification/README.md) records fresh Studio and release journeys, registry-wide geometry checks, real passive wiring, label fixes and supported ideal simulation tests.

[Supply-rail follow-up](verification/visual-usability/rail-evidence/README.md) records the additional A4988 and 24LC32 profiles, actual Studio wiring, CircuitGuard findings and verification limits.

[Shared source illustrations](verification/visual-usability/shared-illustrations/README.md) and [wire reveal](verification/visual-usability/wire-animation/README.md) document production rendering, real-pointer checks and limitations.

[Current Studio verification](verification/visual-usability/current-goal/README.md) records the browser journeys, per-record audit, screenshots, simulation scope and limitations.

[BME280 register probe](verification/visual-usability/bme280-probe/README.md) records the production Studio browser journey, source references and model limitations.

[Sequential wire replay](verification/visual-usability/wire-replay/README.md) records actual pointer wiring and animation verification.

[Live wire preview](verification/visual-usability/live-wire-preview/README.md) records click and drag path agreement with the committed wire.

[Header documentation](verification/visual-usability/header-documentation/README.md) records source-matched functions and unclipped Studio labels.

[Final Studio journey](verification/visual-usability/final-end-to-end/README.md) records fresh production browser captures, animated wire replay, an exported project and the complete supported probe journey.

[Physical firmware](verification/visual-usability/physical-firmware/README.md) records actual sketch generation from wired pins and the local compiler limitation.

[Shared I²C firmware](verification/visual-usability/physical-firmware/dual-sensor/README.md) records the second documented sensor, physical wiring and generated sketch.

[Updated production Studio verification](verification/visual-usability/updated-goal-250899e/README.md) records fresh screenshots, mouse wiring, the hover fix, regression results and manufacturer-verification limits.

[ADS1115 manufacturer limits](verification/visual-usability/ads1115-manufacturer-limits/README.md) records source-backed ADC bounds and Studio verification.

[Visible wire replay](verification/visual-usability/visible-wire-replay/README.md) records the toolbar control and sequential pointer-wiring verification.

[C3 header functions](verification/visual-usability/c3-header-functions/README.md) records the manufacturer comparison and its geometry limitations.

[Expanded header functions](verification/visual-usability/expanded-header-functions/README.md) records C6 and S3 comparisons and source-image center measurements.

[INA219 manufacturer limits](verification/visual-usability/ina219-manufacturer-limits/README.md) records separate supply and sense checks in Studio.

[PCA9685 and TCA9548A checks](verification/visual-usability/tca9548a-pca9685-limits/README.md) records source-backed rail and address checks.

[RTC and DAC checks](verification/visual-usability/rtc-dac-limits/README.md) records backup supply and address strap limits.

[Bosch and ST sensor limits](verification/visual-usability/bosch-st-sensor-limits/README.md) records regulated-rail checks and current evidence coverage.

[Reverse TFT Feather](verification/visual-usability/reverse-feather/README.md) records source-bound GPIO aliases and production browser verification.

[Board pull-ups](verification/visual-usability/board-pullups/README.md) records pinned resistor-net extraction and Studio evidence.

[Production visual follow-up](verification/visual-usability/final-visual-203b137/README.md) records fresh screenshots, five module journeys, IDE and release checks, and the tablet toolbar correction. [VL53L0X signal guidance](verification/visual-usability/vl53-shutdown-guidance/README.md) records the source-backed input review and browser test.

[Pull-up compatibility](verification/visual-usability/pullup-input-compatibility/README.md) records the ESP32-S3 input guidance, physical wiring, rail correction and browser evidence.

[Controller module rails](verification/visual-usability/controller-module-rails/README.md) records source-bound C3, C6 and S3 reference-board supply checks and browser evidence.

[ATmega328P package pinouts](verification/visual-usability/atmega328p-pinout/README.md) records exact package matches, physical wiring and source-backed supply checks.

[Manufacturer PCB power paths](verification/visual-usability/board-power-paths/README.md) records three traced boards and the Studio rail-short check.

[Semiconductor source evidence](verification/visual-usability/semiconductor-evidence/README.md) records exact package pinouts, electrical checks and browser evidence.

[Regulator evidence](verification/visual-usability/regulator-evidence/README.md) records source-bound breakout regulator checks and browser verification.

[Board signal paths](verification/visual-usability/board-signal-paths/README.md) records PCB signal and capacitor tracing with browser evidence.

[ST analog and terminal review](sessions/st-analog-terminal-review.md) records source coverage, per-terminal evidence, browser journeys and remaining verification gaps.

[Temperature, security and optical modules](sessions/temperature-security-spectral-evidence.md) records exact guide bindings, address checks and browser evidence.

[CD4011BE and TL431AIDBZR manufacturer review](sessions/cd4011-tl431-manufacturer-review.md) records the source and browser evidence.

[AVR clock guidance](sessions/avr-clock-guidance.md) records focused electrical and browser evidence.


## Final release reconciliation

[Release integration audit](RELEASE_INTEGRATION_AUDIT.md) records branch and worktree preservation, security checks and the final browser demonstration. [Visual and manufacturer report](FINAL_VISUAL_AND_MANUFACTURER_CHECK.md) records 534 passing tests, fresh screenshots, scoped source checks and remaining limitations. [Demo artifacts](verification/final-release-demo/report.json) include the project, generated sketch, wire animation and correction evidence.

## Configurable origins and Pre-built Studio integration

[Pre-built Studio verification](verification/prebuilt-studio/README.md) records the integrated Academy-adjacent workspace, seven editable projects, source-bound artwork, browser journeys and explicit unsupported capabilities. The origin portability tests cover `127.0.0.1`, `localhost`, a custom deployment host and hostile-origin rejection. Startup smoke tests cover optional resource failure and timeout while keeping core Studio available.

[Pre-built Studio learning guides](verification/prebuilt-learning/README.md) records fifteen original project guides, including eight new Beginner tutorials with parts, pin tables, wiring steps, starter code where applicable, practice challenges, animated step diagrams and HTTPS source links. Browser acceptance verified eleven Beginner cards, the Climate logger project opening, all eight new project imports, animation controls, reduced-motion rendering and mobile responsive layout.

## Electrical profile coverage

[Electrical profile coverage](verification/electrical-profile-coverage-2026-12-27/README.md) records 1,211 distinct source-backed profiles, 59 fully reviewed manufacturer-device profiles and 1,152 explicitly partial profiles. Source-backed means at least one field has a traceable HTTPS datasheet reference; partial profiles retain unknown fields and are never labelled fully verified. Duplicate exact variants are excluded from the count. The latest addition is a reusable exposed-pad QFP review covering five exact Trinamic TMC2130/TMC2208/TMC5160 variants.

[Runtime and application audit](sessions/2026-12-28-runtime-and-app-audit.md) records the current Node import, static-cache, syntax, isolated-startup and Pre-built Studio checks, plus the post-fix 567/567 full regression result. It also records the absent root `LICENSE` status and the non-fabricated model-usage boundary.

[`MODEL_USAGE.md`](../MODEL_USAGE.md) is the repository-level entry point for the canonical model-usage evidence.

[Static runtime and startup fixes](sessions/2026-12-27-static-runtime-fixes.md) records the `/index.html` route, metadata/favicon, accessible confirmation actions, dynamic PDF address, deferred startup scripts, cold/warm measurements and current request counts. The detailed acceptance record is [`../development/STATIC_RUNTIME_ACCEPTANCE.md`](../development/STATIC_RUNTIME_ACCEPTANCE.md).

[Hosting/runtime audit](sessions/2026-12-27-hosting-runtime-audit.md) records query-string routing, JSON charset handling, anti-framing headers, fail-closed proxy trust, startup instructions and authentication checks for document/enrichment endpoints. The detailed record is [`../development/HOSTING_RUNTIME_AUDIT_2026-12-27.md`](../development/HOSTING_RUNTIME_AUDIT_2026-12-27.md).

[Node/runtime and Pre-built Studio audit](sessions/2026-12-27-node-runtime-prebuilt-audit.md) records the guarded Node imports, compressed-buffer cache accounting fix, root-license status, model-evidence boundary, focused regression results and current Pre-built Studio/article browser screenshots.

[Pre-built Studio guided learning](sessions/2026-12-28-prebuilt-guided-learning.md) records the scoped teal/sage/navy beginner redesign, reduced-motion-safe card animation, five-phase guided project mode, local progress persistence, knowledge checks, “What went wrong?” guidance and browser evidence across dark, nature and mobile views.

[Release snapshot and Pre-built Studio follow-up](sessions/2026-12-28-release-and-prebuilt-followup.md) records the corrected tracked-artwork route, release-snapshot audit, focused regression and fresh browser learning-flow results.

[Electrical profile follow-up audit](sessions/2026-12-28-electrical-profile-followup.md) records the current registry-wide counts and why no additional partial profile could be safely promoted.

[TI and Microchip regulator profile batch](sessions/ti-microchip-regulator-profile-batch.md) records two additional exact manufacturer-device reviews, physical package checks, CircuitGuard rail behavior and Studio persistence. Its 69 verified-profile count is an incremental runtime snapshot; earlier counts remain dated evidence.

[ST LD1117V33 regulator batch](sessions/st-ld1117-profile-batch.md) records the next exact order-code review, TO-220 terminal proof, characterized rail limits and combined three-profile browser persistence. Its 70 verified-profile count supersedes the earlier runtime snapshot without replacing historical evidence.

[TI TLV62569 and ULN2003AN profile batch](sessions/ti-tlv62569-uln2003-profile-batch.md) records exact SOT23-5 and PDIP-16 package geometry, TI datasheet limits, CircuitGuard assertions and browser save/reload evidence. It raises the live audit to 74 verified profiles (66 devices, 8 boards).

[Discrete transistor profile batch](sessions/discrete-transistor-profile-batch.md) records exact Central Semiconductor 2N2222A TO-18 and onsemi BC547BTA TO-92 evidence, including the reusable asymmetric three-lead geometry validator, CircuitGuard profile limits and browser persistence. It raises the live audit to 76 verified profiles (68 devices, 8 boards).

[MOSFET profile batch](sessions/mosfet-profile-batch.md) records exact onsemi 2N7000 and FQP30N06L package geometry, gate/drain/source mappings, VDS/current/thermal limits, documented gate-drive conditions and browser persistence. It raises the live audit to 78 verified profiles (70 devices, 8 boards).

[LM7805CT profile batch](sessions/lm7805ct-profile-batch.md) records the exact onsemi TO-220 regulator pinout, 7–20 V input context, 5 V output, dropout/current guidance, thermal reference and browser persistence. It raises the live audit to 79 verified profiles (71 devices, 8 boards).

[Combined electrical profile batch replay](sessions/electrical-profile-batch-2026-12-14.md) records nine profiles replayed together, including the new NCP1117ST33T3G SOT-223 tabbed regulator. Nine package audits and 90 browser checks passed with persistence and zero errors; live coverage is 80 verified profiles (72 devices, 8 boards).

[Onsemi BJT profile batch](sessions/bjt-profile-batch.md) records five exact 2N3904/BC337 variants, package audits, browser persistence and source-backed current/voltage/thermal fields. It raises the live audit to 85 verified profiles (77 devices, 8 boards).

[Builder draft to Circuit Studio handoff](sessions/builder-draft-handoff-2026-12-31.md) records the isolated draft's 96-test and 780-plan browser evidence, the main site's exact-variant JSON receiver, actual BME280 placement/save/reload verification, the corrected static-server allowlist issue, retained unknown groups and budget, and the limits around wiring, category-wide matching and live microphone input.

# Codex evidence

## Executive summary and evidence map

CircuitMind AI is an offline-first physical circuit workspace. The user-facing workflow is evidenced by the [production Studio verification](verification/visual-usability/current-goal/README.md), [Pre-built Studio journey](verification/prebuilt-studio/README.md), [virtual laboratory record](sessions/board-simulation-expansion.md), [firmware acceptance records](verification/visual-usability/physical-firmware/README.md), and [release integration audit](RELEASE_INTEGRATION_AUDIT.md). Deterministic CircuitGuard, power and dependency checks are source-backed in the [electrical acceptance matrix](../development/ELECTRICAL_SAFETY_ACCEPTANCE_MATRIX.md); Mentor and purchasing features are advisory and approval-gated. Browser, hardware, outbound-network and manufacturer-verification limits remain explicit in the linked records. The [Evidence Index](EVIDENCE_INDEX.md) is the navigation record; this pack is the consolidated narrative, not a second competing source of truth.

**Current-count clarification:** the fresh live electrical coverage audit is summarized in [ELECTRICAL_PROFILE_COVERAGE_CURRENT.md](../development/ELECTRICAL_PROFILE_COVERAGE_CURRENT.md): 6,104 searchable records, 1,296 source-backed variants, 205 fully verified manufacturer-device profiles, 8 fully verified boards, 1,083 partial profiles and 4,808 unverified records. The full audit snapshot is retained at [main deep audit electrical coverage](verification/main-deep-audit-2027-01-02/electrical-coverage/coverage.json). Older counts in dated evidence entries remain historical snapshots and are not overwritten.

The grouped [onsemi BJT batch](sessions/bjt-profile-batch.md) adds five exact 2N3904/BC337 variants with 5 package audits, 50 browser inspector/save/reload checks and zero page errors. Their voltage/current/thermal fields are source-backed, while actual base drive, duty cycle, SOA and thermal rise remain topology-dependent.

The second grouped [onsemi BJT batch](sessions/bjt-profile-batch-2.md) adds four more exact variants. Four package audits and 40 browser inspector/save/reload checks passed with zero page errors; live coverage is now 89 verified profiles (81 devices, 8 boards).

The combined post-batch regression run passed 589/589 tests with zero failures; acceptance-gate validation reports 123 unique valid gates.

The third grouped [onsemi BJT batch](sessions/bjt-profile-batch-3.md) adds four exact variants and passes 4/4 package audits plus 40/40 browser checks with persistence and zero page errors; live coverage is now 93 verified profiles (85 devices, 8 boards).

The post-batch full regression run passed 590/590 tests with zero failures; acceptance-gate validation reports 124 unique valid gates.

The fourth grouped [onsemi NPN batch](sessions/bjt-profile-batch-4.md) adds four exact variants and passes 4/4 package audits plus 40/40 browser checks with persistence and zero page errors; live coverage is now 97 verified profiles (89 devices, 8 boards).

The grouped [onsemi PNP batch](sessions/bjt-profile-batch-pnp.md) adds four polarity-aware exact variants and passes 4/4 package audits plus 40/40 browser checks with persistence and zero page errors; live coverage is now 101 verified profiles (93 devices, 8 boards).

The grouped [Central/MCC PNP batch](sessions/bjt-profile-batch-pnp-external.md) adds exact 2N2907A, 2N3906 and 2N4403-AP variants with source-specific package geometry and polarity-aware limits; all three package audits and browser persistence checks passed. Live coverage is now 104 verified profiles (96 devices, 8 boards).

The grouped [onsemi PNP TO-92/SOT-23 batch](sessions/bjt-profile-batch-pnp-sot23.md) adds exact BC32725TA, BC557BTA and MMBT3906 variants with source-backed pin functions, polarity-aware emitter/collector limits and measured package geometry. All three package audits and browser persistence checks passed. Live coverage is now 107 verified profiles (99 devices, 8 boards).

The [five-board terminal-mapping batch](sessions/board-terminal-mapping-batch-5.md) replays the pinned AHT20, DS3231 STEMMA QT, ESP32-S3 Reverse TFT Feather, INA219 and PCF8523 PCB sources. Source tests passed 5/5 and the browser placed, inspected, saved and reloaded all five exact variants. Header positions are source-matched; port-net contacts remain explicitly location-unverified and therefore do not inflate the fully verified electrical-profile count.

The 2026-12-22 workflow audit confirmed and corrected bracketed IPv6 host parsing and added a bounded `/health` liveness response with focused server tests. Cache ordering, scrypt bounds, cookie policy, rate limits and Arduino CLI detection were inspected and retained because existing tests and implementation evidence support them. The repository root now carries the owner-selected Apache License 2.0 while third-party component licenses remain separately attributed.

## Judge-facing lifecycle evidence

| Lifecycle stage | Codex capability used | Model / reasoning | Evidence and rationale | GitHub commit link |
|---|---|---|---|---|
| Define | Requirements synthesis and deterministic scope control | Not captured | [master requirements and acceptance records](../development/REQUIREMENTS_REGISTRY.md) preserve the product scope | Not published |
| Discover | Component registry search and source-backed variant matching | Not captured | [registry and source verification](verification/visual-usability/registry-followup/README.md) records searchable physical variants and limits | Not published |
| Architect | Interactive canvas placement, pin loading and topology editing | Not captured | [current Studio verification](verification/visual-usability/current-goal/README.md) records placement, wiring, movement and persistence | Not published |
| Build | Hardware advice, BOM and project assembly | Not captured | [Pre-built Studio verification](verification/prebuilt-studio/README.md) records editable projects and source references | Not published |
| Verify | Deterministic CircuitGuard findings and correction/reassessment | Not captured | [judge walkthrough](verification/visual-usability/judge-walkthrough/README.md) shows the faulty signal, visible `CM-PIN-001` finding and physical correction | Not published |
| Simulate | Bounded virtual instruments and supported numerical models | Not captured | [simulation session](sessions/board-simulation-expansion.md) records supported probes and explicit limitations | Not published |
| Generate | Firmware preflight and supported sketch generation | Not captured | [judge walkthrough report](verification/visual-usability/judge-walkthrough/report.json) records generated ESP32-S3 firmware; compilation/hardware flashing remain separate | Not published |
| Export and learn | Project export, Academy guidance and reload | Not captured | [Pre-built learning evidence](verification/prebuilt-learning/README.md) and [release integration audit](RELEASE_INTEGRATION_AUDIT.md) record the user-facing workflow | Not published |

Model identity and reasoning effort were not captured consistently in historical records; the table does not infer them. No commit link is presented as a GitHub link because the remote was unreachable and no public commit URL was verified.

The reproducible release archive procedure and clean-checkout result are recorded in [`development/RELEASE_ZIP_REPRODUCTION_2026-12-28.md`](../development/RELEASE_ZIP_REPRODUCTION_2026-12-28.md). The ZIP is explicitly an older `e95de30` artifact; it is not presented as the latest main branch.

## Main runtime and external audit follow-up

Starting from `be8696fb`, the production-only dependency failure was reproduced and `fflate` moved into runtime dependencies. Physical library data now loads on demand; static responses support gzip and ETag revalidation while private API responses remain uncached. Three local Chrome cold/warm samples gave median dashboard times of 3,151 / 1,677 ms before and 974 / 467 ms after. The full suite passed 537 tests, and Studio, release, purchasing and demo journeys passed. The historical audit's 968 source rows matched identity and terminal counts; ten priority artwork cases were browser checked. This does not certify all artwork or electrical specifications. The [audit record](verification/main-runtime-audit/README.md) contains measured results, reproduction details and the clean-checkout disk limitation.
[Central evidence index](EVIDENCE_INDEX.md) is the authoritative map for additive session, thread, technical and human-contribution records. It includes this current thread and the parallel-thread metadata boundary without inventing unavailable transcript or session data.

## Independent security, accessibility and code-quality audit (2026-12-20)

At checkpoint `e95de30`, the architecture renderer audit found a confirmed DOM-XSS class in imported/local project values. Architecture node names, IDs, statuses, edge protocols, findings and registry candidates were interpolated into markup. The shared renderer now escapes text and attribute contexts, constructs candidate controls with DOM APIs, and coerces SVG transform coordinates to numeric values. The Studio architecture map now escapes project/circuit names. `architect.test.js` adds harmless injection regression coverage while preserving ordinary persistence and exact-variant transfer behavior. The focused set passed 27/27; the full regression suite now passes 339/339. Handler-routed visual acceptance and artwork triage passed; two older IDE/release harnesses remain stale-locator failures and are explicitly not claimed. Detailed classifications, security controls, accessibility review and results are in [`sessions/2026-12-20-security-accessibility-audit.md`](sessions/2026-12-20-security-accessibility-audit.md).

[Owner prompt record](prompts/2026-12-14.md) → [requirements](../development/REQUIREMENTS_REGISTRY.md) → [queue](../development/TASK_QUEUE.md) → [journal](daily-logs/2026-12-14.md) → [tests](../TEST_REPORT.md).
Skills were installed from the pinned GitHub paths using the bundled installer download mode into ignored staging. Activated docs and CSV only, compared retained references to separately downloaded source bytes, retained licenses and notices. No external hooks ran. All 16 passed creator validation and were returned by the local app-server. See [registry](../SKILL_REGISTRY.md). Check git log --oneline for exact local revisions. No public release, telemetry capture or full transcript claimed.
Local commit 716ef56 records the pinned skills, memory protocol and original directives. The registry includes 183 section-level entries after indexing the earlier discovery attachment.

## Session index

The additive session evidence records are indexed in [`sessions/README.md`](sessions/README.md). The 2026-12-15 evidence-only Goal records its available thread metadata, original objective, tool activity, Git-history command, parallel-session limitations and explicit unknowns without overwriting prior evidence or fabricating model, reasoning, transcript or usage data.

## Academy and Circuit Universe integration checkpoint (2026-12-15)

Checkpoint `0155986` was restored onto current main as a targeted integration. The newer P0 warning, canvas, firmware, compiler and editor changes remain intact. `academy.js` now exposes ten evidence-aware lesson domains and mounts the searchable Universe browser; `circuit-universe.js` supplies six original editable templates; opening a template appends an independent copy through the existing workspace serializer. `academy-universe.test.js`, `academy-integration.test.js` and `tools/browser-academy-universe.cjs` are retained. Studio now passes live CircuitGuard, Mentor and Smart Hardware Advisor snapshots into Academy evaluation. Browser evidence `browser-academy-universe.json` records six cards, I²C filtering, two-project persistence, zero page errors and zero failed requests. The shared Architect layout was not overwritten; future P0/P1 work remains the next queue priority.

## Virtual laboratory checkpoint (2026-12-15)

The isolated `codex/virtual-lab` worktree started from committed main `15ba104` and preserved the active firmware implementation. The bounded simulation engine now supports probe-safe multimeter modes, calculated oscilloscope statistics and visualization, generator parameter overrides, linear current-limited supply behavior and explicit unsupported diagnostics. Handler-routed Chromium evidence in `browser-virtual-lab.json` verified 5 V polarity-aware measurement, energized resistance lockout, 1 mA current limiting to 1 V, a 5 Hz waveform with 2 Vpp/0.707 Vrms/50% duty cycle, runtime-state persistence, zero page errors and zero failed requests. Focused tests and the manual limitations are recorded in `development/VIRTUAL_LAB_ACCEPTANCE.md`; no hardware measurement or unsupported nonlinear simulation is claimed.

## Virtual laboratory main integration (2026-12-16)

Commit `d2b7bd3` integrates the virtual laboratory onto the newer main branch while preserving the newer firmware acceptance records and Academy/Architect/Mentor/Advisor functionality. Main verification passed 273 regression tests, 24 acceptance-gate definitions with 41 checks, and handler-routed Chromium laboratory/release acceptance with no page errors or failed requests. A Simulate workspace screenshot is captured at `.review/visual/virtual-lab-1366.png`; direct localhost and physical hardware acceptance remain explicitly separate limitations.

## Electrical integration checkpoint (2026-12-15)

Checkpoint `63964c7` was integrated with the current main application without replacing newer physical-library, discovery, firmware, simulation or virtual-instrument work. The bounded power-tree module is loaded before CircuitGuard, served through the existing static allowlist and exposed through Studio coverage. The combined integration suite recorded 80 passing tests and 0 failures across electrical safety, power-tree analysis, startup/static serving, firmware/access, simulation and server compatibility. Browser, hardware and outbound-network limitations remain separately recorded; no unsupported acceptance is claimed.

## AI Engineering Mentor integration checkpoint (2026-12-15)

Checkpoint `4d828ba` was integrated into the latest main application without replacing the parallel six-workspace UI. The stable `MENTOR_API.md` contracts are consumed by `mentor-ui.js`; Studio supplies project topology, CircuitGuard findings, registry data and simulation context, while approved correction proposals route to the existing review workflow. The static `/mentor.js` resource is served by the existing allowlist. `node --test mentor.test.js mentor-ui.test.js server.test.js startup.test.js` passed 20/20. Browser loopback remains separately blocked and no browser pass is claimed.

## Functional Studio and IDE integration checkpoint (2026-12-15)

The served `index.html` now loads `mentor-ui.js` in the production script order. Generic physical artwork remains source-backed; unavailable artwork uses a labelled fallback instead of disappearing, and an invisible body hit target preserves movement while connector contacts stay on top. Click placement uses a bounded grid. `node tools/browser-offline-smoke.cjs` exercised the actual production DOM/scripts/styles with data-selected ESP32-S3, resistor, capacitor, HC-SR04, XL6009, battery and DRV8833 records: seven visible placements, one wire, movement, rotation, removal, undo/redo and contextual Mentor connection passed with no functional errors or failed requests. The opaque-origin storage warning and localhost browser restriction remain explicitly unclaimed limitations. Full regression result: 252/252.

The follow-up `tools/browser-ide-acceptance.cjs` exercised the redesigned Architect canvas in Chromium through the real server request handler. It kept the searchable library visible, data-selected two resistors plus capacitor, HC-SR04, XL6009, battery, DRV8833 and ESP32-S3 variants, verified nine visible parts with 82 terminals, zoom/pan, bounded movement, 90° rotation, documented terminal wiring, removal, undo/redo, save/reopen persistence and screenshots at 1366×768 and 1920×1080. Evidence: `browser-ide-acceptance.json`; result shell=true, Architect canvas visible, 1 wire, 7 persisted loads and 0 page errors. Direct loopback socket access remains separately blocked.

The registry-wide follow-up `tools/browser-registry-smoke.cjs` uses the same real server handler and Chromium path to audit all 3,182 indexed variants through the generic renderer, terminal validator and placement check, then exercises data-selected samples across Fritzing/Adafruit source and minimal/small/medium/dense terminal buckets. Evidence: `browser-registry-acceptance.json` and `.review/visual/registry-1366.png`; result 8 placed loads plus the board, 135 terminals, 1 wire, 90° rotation, undo/redo, reload persistence, 0 failed requests and 0 page errors. Direct localhost socket navigation remains separately blocked.

## Professional canvas interaction checkpoint (2026-12-15)

The generic canvas interaction pass is recorded in `browser-ide-acceptance.json` and acceptance gate `APP-CANVAS-INTERACTION`. `art.js` separates compact visible terminal indicators from transparent larger contact targets; `canvas.js` uses zoom/density-aware collision-free label planning, separate wire hit paths, snapped drag previews and a wiring crosshair, plus cursor-centred zoom, selection/reset controls, bounded pan and synchronized counts. Handler-routed Chromium exercised data-selected resistor, capacitor, HC-SR04, XL6009, battery, DRV8833 and ESP32-S3 variants at 1366×768 and 1920×1080: nine visible parts, 82 terminals, one wire, zero label collisions, movement, rotation, removal, undo/redo and reload persistence passed with zero page errors. Build opens the construction canvas while power analysis stays contextual. Direct localhost socket navigation remains separately blocked and is not claimed as passed.

The follow-up canvas-editing acceptance extends that evidence without changing
the renderer contract: shift-click selected two physical parts, Duplicate made
independent copies and Undo restored the original count, keyboard nudge moved
the selected group on the snap grid, Align top placed the selected parts on one
row, Lock preserved a component's position during a real pointer drag, and
Snap toggled/persisted. A stale armed terminal is now cleared when a non-pad
canvas action begins, and pointer-up prefers the actual terminal target before
screen hit-testing. Pointer-drag group movement, three-component distribution
and touch-specific movement remain explicitly unverified.

The Mentor/Smart Hardware Advisor presentation now renders source-backed BOM
rows as HTTPS-only `Open verified source` links and explains when a missing
source is unavailable offline. `mentor-ui.test.js` covers both safe-link and
offline cases; the release browser fixture verified the source link in the
actual BOM tab with no external fetch during rendering.

Dialog focus management is now part of the shared Studio shell: opening a
dialog focuses its first enabled control and closing it restores the prior
element. The release browser run used reduced-motion media, confirmed the
splash animation was disabled, verified Tab wrapping inside the dialog and
recorded focus restoration with zero page errors. Full non-dialog drawer
traversal and touch-specific navigation remain partial.

The same release acceptance now asserts non-empty contextual next-step
guidance for every Learn, Architect, Build, Simulate, Code and Review route at
the desktop and mobile viewport matrix. The run passed with zero page errors
and zero failed requests; the detailed record is
`competition/sessions/2026-12-19-workspace-guidance-acceptance.md`.

The coordinated integration boundary is recorded in
`development/P2_P3_COORDINATED_INTEGRATION.md`. It preserves the active main
contracts and checkpoints, names the regression/browser evidence commands and
requires an owning-session checkpoint plus diff review before any separate
component/electrical/firmware worktree is merged.

The canvas editing acceptance now includes generic net highlighting: the
toolbar and shift-click focus a connected wire net, Escape clears the focus,
and ordinary click-to-disconnect remains explicit. `tools/browser-ide-acceptance.cjs`
verified this together with 9 placed parts, 84 terminals, 2 wires, save/reload,
undo/redo and lazy XL6009 search/place/reload with zero page errors. Junction
density, touch-specific movement and crossing-specific editing remain explicit
partial limitations.

Studio project safety now has the same evidence-backed boundary: the release
browser mutates a project without saving, confirms `isDirty()` and a canceled
`beforeunload`, then restores the value and verifies clean state. Project,
circuit, duplicate and import switches use the bounded save routine, while
The recovery dialog also selects a historical snapshot entry before restore;
legacy-data switching remains partial.

The startup smoke also now exercises the legacy `cmStudy` migration in real
Chromium: the V4 rover project and Legacy ultrasonic load appear and the data
is promoted into the current `cmWorkspace` serializer. The same harness covers
malformed saved workspaces, optional 404/timeout degradation and saved
electrical evidence; arbitrary legacy route aliases remain partial.

The mobile touch acceptance uses a real `hasTouch` Chromium context and CDP
touch events. Canvas panning and physical placement pass at 390×844 with zero
page errors; only one documented terminal is exposed above the stacked card
surface, so touch terminal wiring remains a recorded responsive limitation.

## User-facing release acceptance checkpoint (2026-12-15)

The latest reconstructed frontend is served by the intended `CircuitMind-AI/server.js`. The release harness corrected two user-facing integration defects: inactive workspace views no longer stretch the grid, and the Simulate instrument drawer/status bar occupy explicit rows instead of pushing active content below the viewport. Build now routes to the Power workspace, and repeated placement keeps the searchable library open.

`tools/browser-release-acceptance.cjs` passed through the real server request handler at 1366×768 and 1920×1080. All six workspaces were distinct and visible with no horizontal overflow or panel overlap. The fixture placed three physical parts with 50 terminals and saved local project state. A deterministic HC-SR04/ESP32-S3 compatibility context populated Mentor recommendations, architecture, compatibility warning, supporting-component/BOM calculation, troubleshooting and approval-gated correction tabs. Page errors and failed requests: 0. Screenshots: `.review/visual/release-1366.png`, `.review/visual/release-1920.png`, `.review/visual/release-mentor.png`.

This is handler-routed browser evidence, not a claim that direct localhost socket navigation is available in the current environment. The limitation and exact PowerShell acceptance commands remain in `development/MANUAL_BROWSER_ACCEPTANCE.md`.

## Firmware manual installation and compilation evidence (2026-12-15)

The owner manually installed/verified Arduino AVR Boards `1.8.8` and supplied the corrected application acceptance result using `C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI.arduino-data`: `successfulGeneratedCompile.ok=true`, `intentionalCompilerError.ok=false`, `approvedCorrection.changed=true`, `approvedCorrection.ok=true`, 1592/32256 flash, 192/2048 SRAM and 1856 bytes available. This is preserved as a human contribution in [`HUMAN_CONTRIBUTIONS.md`](HUMAN_CONTRIBUTIONS.md). It proves application acceptance-harness compilation and an approved correction flow, not independent semantic AI source repair or physical hardware verification. The earlier Codex native-loader failure is retained as a separate environment limitation and is not treated as an AVR installation blocker.

The owner subsequently installed the remaining board packages. Local inventory confirms `esp32:esp32 4.0.0` and `rp2040:rp2040 6.5.0`. Generated ESP32-S3 and RP2040 builds reached their exact native compiler executables but the Codex environment returned the same Windows DLL relocation failure; this is preserved as an environment limitation, not a source error or package-installation failure. ESP32-P4 and RP2350 representative acceptance remain open.

The pasted consolidated external harness transcript supersedes that pending state: it confirms exact platform discovery, AVR/BME280 success, intentional compiler-error detection, approved correction and a ready UART multi-controller contract. ESP32-S3/P4 failed on missing `bits/c++config.h`; RP2040/RP2350 failed on missing `bits/os_defines.h`. The report distinguishes installation from compilation and hardware status; no physical upload or telemetry is claimed. The correction workflow is harness-approved source correction, not independent semantic AI repair.

## Final firmware compiler performance milestone (2026-12-16)

`compiler.js` now replaces the rigid four-minute deadline with a bounded configurable deadline from 1 second through 15 minutes (default 15 minutes), emits target/elapsed/progress events, supports AbortSignal cancellation, distinguishes timeout/cancellation/compiler/environment outcomes and writes only successful exact cache identities. The acceptance harness supports selective target execution and progress output. Focused repository verification passed 30/30 firmware/access/server tests and the acceptance validator reported 25 valid gates. No compiler package was reinstalled, no network retry was made and no physical hardware claim is made.

Outstanding human intervention: repair the external ESP32/RP native sysroot headers previously reported as `bits/c++config.h` and `bits/os_defines.h`, then run the selective PowerShell command recorded in `development/FIRMWARE_TOOLCHAIN_MATRIX.md`. External acceptance remains pending and is not represented as completed.

Release integrity was checked from a detached minimal fresh worktree at commit `311e31b`: the tracked runtime files were checked out without historical or untracked files, `server.js` returned HTTP 200 for `/` with a 19,753-byte HTML response, and all nine required runtime/evidence paths were present. The untracked XL6009 drawing and prior wiring JSON remain preserved outside the checkpoint because their attribution/runtime necessity is not established.

## External firmware acceptance supersession (2026-12-18)

The owner supplied the UTF-16 Windows report `C:\Users\darsh\Desktop\firmware-final-acceptance.json`. It records installed Arduino AVR `1.8.8`, ESP32 `4.0.0` and RP2040 `6.5.0`, with `ARDUINO_DIRECTORIES_DATA=R:\` and the Arduino CLI executable from the Arduino IDE installation. Fresh standalone ESP32-S3 compiled with `ok=true` at 343037/1310720 flash bytes and 24304/327680 global RAM; standalone ESP32-P4 compiled with `ok=true` at 367986/1310720 flash bytes and 23656/327680 global RAM. The multi-controller contract also compiled successfully for Arduino Uno at 12452/32256 flash bytes and 491/2048 RAM, and ESP32-S3 at the same ESP32 utilization. The report contains no elapsed-time fields, so actual compilation times are unavailable and not invented. Standalone Uno, RP2040 and RP2350 were selective `not-selected`; prior successful RP2040/RP2350 evidence is preserved, but no fresh run is claimed. This is authentic human verification of compilation only, not physical hardware operation, upload or telemetry. The earlier missing-header/timeout status is superseded for the covered targets only.

## Dynamic datasheet intelligence checkpoint (2026-12-16)

The isolated `codex/datasheet-intelligence` worktree extends the existing PDF.js, datasheet-engine, electrical-enrichment, electrical bridge, CircuitGuard and Studio paths. `component-intelligence.js` enforces exact variant and documented component-kind identity and keeps unknown component fields explicit. The Electrical Intelligence inspector accepts a bounded binary PDF or credential-free official PDF link, preserves page evidence, distinguishes recommended operating conditions from absolute maximum ratings, retains conflicts and unsupported scanned/graphical content, persists the attached profile and reports the CircuitGuard reassessment. Source-backed named ratings are projected into existing component-stress contracts without turning them into measured operating values.

Evidence: `node --test` passed 294/294; `node tools/verify-acceptance-gates.cjs` validated 25 gates; `node tools/browser-datasheet-local.cjs` passed through the production server handler with one extracted page, exact `DATASHEET-TEST-REV-A` identity, official-link control, versioned registry profile v2, reassessment=true persisted across reload, zero page errors and zero failed requests. The unchanged-PDF cache regression also passed, and identical attached profiles skip redundant reassessment. The browser evidence is recorded in `browser-datasheet-local.json`. This is local selectable-text evidence; OCR, live manufacturer retrieval and direct localhost socket navigation remain explicitly unclaimed limitations.

Performance investigation for the firmware milestone: compiler execution remains behind the asynchronous application/server compilation path; the canvas and editor interaction paths do not synchronously invoke the compiler. The later 2026-12-19 performance checkpoint below supersedes the earlier note that browser keystroke-latency evidence was pending.

## Performance and lazy-library acceptance checkpoint (2026-12-19)

The current handler-routed Chromium run completed the interactive performance
audit through the production request handler. Startup was 1321.19 ms;
dashboard keyboard input 43.18 ms; component search 231.39 ms; HC-SR04 search
186.05 ms; placement 612.72 ms; wiring 344.25 ms; movement 49.94 ms; zoom
50.15 ms; and workspace switches Learn 175.60, Architect 566.35, Build 84.69,
Simulate 88.55, Code 109.91 and Review 117.95 ms. These values are recorded
with the checkpoint comparison and long-task list in
`development/PERFORMANCE_ACCEPTANCE.md`; no threshold-only claim is made.

The IDE journey additionally searched and placed XL6009 after a full reload,
reloaded again and searched it through the lazy registry, while Academy/Universe,
Mentor, release-workspace and offline lifecycle checks passed with zero page
errors and failed requests. Full regression passed 297/297. The remaining
Architect normalization and exact-placement costs exceed the aspirational
100 ms budget on this machine and are documented as limitations rather than
hidden by further repetitive optimization loops.

## Shared workspace journey checkpoint (2026-12-19)

The release harness now verifies a single shared project through
`Architect → Build → Review → Simulate → Code → JSON export → reload` at
1920×1080. Build retained the three placed physical parts, Review returned its
dependency summary, Simulate reported the missing modeled ground reference,
Code rendered the sketch, export produced JSON and reload restored the same
part count. This is an end-to-end integration check, not a claim that an
unsupported simulation is safe or measured.

The same release journey also duplicated the active project, filtered the
picker by `copy` without changing the underlying project index, cleared the
filter, imported a bounded JSON fixture and recovered a local snapshot as an
independent copy. This closes project-search acceptance while leaving
cross-device synchronization out of scope.

## Unified evidence reconciliation (checkpoint 789cba5)

This canonical pack incorporates the preliminary consolidation from `789cba5`. The temporary `UNIFIED_EVIDENCE_PACK.md` filename is intentionally retired; Git history preserves that preliminary version and all detailed supporting records remain in place.

### Provenance boundary

The final consolidation was prepared on isolated branch `codex/unified-evidence-pack` in worktree `C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI\.worktrees\unified-evidence-pack`, based on `8229b79717db0ee27f5f401fc29142ca9edb9451`. The uploaded integration branch is `codex/p2p3-integration`; the active UI branch is `codex/ui-transformation` and was not modified. The base contains 323 reachable commits.

### Two-thread contribution reconciliation

The first Codex development thread is evidenced by the integrated application, Studio/canvas, Architect, Academy/Circuit Universe, Mentor, Virtual Lab, firmware, P2/P3, browser, performance, portability and GitHub-backup records already linked above and in `EVIDENCE_INDEX.md`.

The second engineering thread is evidenced by the following unique checkpoint lineage, recorded once to prevent double-counting:

| Checkpoint | Full commit | Contribution |
|---|---|---|
| `d0beb29` | `d0beb29dd89a8d5ca09a3c96476b27fad1576d01` | Source-backed electrical profiles and engineering integration handoff; originating branch `codex/engineering-corrections`. |
| `2aa9647` | `2aa96474972d2c068ff07b8d6b47a6aef8b48452` | Proactive pre-purchase hardware analysis. |
| `f5d33d1` | `f5d33d1ad1a3a9680b54db8fb995ff705e935bc3` | Engineering handoff and pre-purchase advisor integration. |
| `1ff0d3f` | `1ff0d3f68eb215c1331c8e65ce14766eb5d15685` | Unified Smart Hardware Warning coordinator. |
| `46ed198` | `46ed1982409256aaeb0435c7d67bf110285b94c4` | Warning coverage and lifecycle audit; originating branch `codex/smart-hardware-warning`. |
| `b94a299` | `b94a299968b814209769628e7d09804900d7b62d` | Portability and distribution audit. |
| `90f3cc3` | `90f3cc3f866570a4048f5d300f91d4b42210ac45` | Smart Hardware Warning integration into Studio. |
| `bc34eff` | `bc34eff1e965bee32452e07dde0b74288e703e9b` | Final warning integration portability audit. |
| `c7771fc` | `c7771fc6e54e032bfc38499c79f682e40023be93` | Architect workspace and consolidation manifest. |
| `8229b79` | `8229b79717db0ee27f5f401fc29142ca9edb9451` | Consolidation verification evidence and uploaded integration baseline. |

Additional relevant checkpoints are preserved in Git and indexed by the central evidence index, including `d2b7bd3` (Virtual Lab), `be9b744` (datasheet intelligence), `bf8b493` (firmware compiler acceptance), `76376ab` (external firmware acceptance), `736a563` (measured performance), `a1c9d68` (crossing junction editing), `6375227` (project duplication/import/recovery) and `0155986` (Academy/Circuit Universe). These are references to existing records, not duplicate contribution counts.

### Authenticity and unavailable metadata

Available session records, original prompt records, human contribution records, model-usage notes, Git checkpoints, acceptance reports, browser screenshots, firmware reports, security/licensing audits and blockers are indexed in `EVIDENCE_INDEX.md`. The repository does not contain raw platform transcript exports, exact parallel session identifiers, account information, hidden model/reasoning configuration, or complete per-message token and duration telemetry. These fields remain unavailable and are not reconstructed. The current conversation remains an additional prompt/response source where the raw transcript is not exportable.

### Reconciliation of adjacent project records

`AGENTS.md` already contains the Competition Evidence Preservation Protocol and needs no change. `README.md`, `MODEL_USAGE.md`, `HUMAN_CONTRIBUTIONS.md` and `DEVELOPMENT_TIMELINE.md` were reviewed as supporting records; no genuine correction is required for this evidence-only reconciliation. Manual toolchain installation, corrected Arduino data-directory selection, browser/dependency setup and owner-supplied external compilation results remain attributed to the human contribution record. Account-usage limits, competition eligibility rules, final submission-form requirements and any platform-specific quota requirements remain unverified unless explicitly recorded by the competition organizer.

### Pending evidence

The active UI transformation and any subsequent rectification/acceptance work remain explicitly pending. This pack does not convert handler-routed browser evidence into direct localhost acceptance, does not claim physical hardware verification from compilation, and does not claim final licensing clearance or competition eligibility.

## Latest UI and component-library descendant evidence

The verified descendant chain after `8229b79` is `cb81b7d` → `5ec049e` → `8bcdb49` → `36702e4`; Git inspection confirms the parent relationships. The descendants quarantine ambiguous artwork, preserve terminal conflicts, report triage resolution and render production contact sheets. They are not merged into this evidence-only branch, so their source and browser artifacts are referenced by commit rather than copied.

The following figures are distinguished by evidence strength:

| Figure | Status | Evidence boundary |
|---|---|---|
| 10,126 source definitions | Verified | `development/ACTIVE_GOAL.md`, `P2_P3_INTEGRATION_REPORT.md` and the registry audit records at `5ec049e`. |
| 8,732 unique variants | Verified browser/audit result | `browser-registry-acceptance.json` reports 8,732 physical/search/render/terminal/placement records; several development reports independently repeat 8,732. |
| 8,733 normalized/search-indexed variants | Discrepant source assertion | `tools/catalog.test.cjs` at `5ec049e` asserts 8,733, while the browser report and narrative audit report 8,732. This is recorded as an unresolved one-record discrepancy, not a final count. |
| 1,140 ambiguous-artwork records; 938 quarantined definitions; 968 triage records; 94 review-required cases | Not independently verified in the available canonical records | These requested figures were not found as authoritative values in the inspected descendant reports. They require the originating audit artifact before being claimed. |
| 3 exact electrical profiles | Verified | Source-backed profile and engineering handoff records report three exact documented profiles. |
| 5 unmatched reference profiles | Not independently verified | No authoritative matching report with this exact figure was found in the base evidence. |
| 336 recovered definitions | Verified as a recovery count, not a test count | `ACTIVE_GOAL.md` records 336 definitions recovered from rejected batches. It must not be described as 336 passing regression tests. |
| 336 passing regression tests | Not supported | The latest descendant record inspected reports 302 full regression tests; earlier records report 294/294 and 297/297. No authentic 336-test result was found. |
| 10 priority browser placements | Not independently verified | Existing browser evidence verifies representative placement journeys and registry-wide handler-routed checks, but not this exact priority count. |

Representative browser checks prove renderer, terminal validation, placement, wiring and fallback behavior for selected samples; they do not prove that every definition has correct manufacturer artwork or electrical semantics. Labelled artwork fallbacks preserve searchability and placement when artwork is quarantined, but are not equivalent to verified physical artwork. These limitations remain explicit.

## Release-candidate reconciliation (`c355447`)

The UI/audit descendant chain is now integrated with the unified Evidence Pack in release commit `c355447` (parent `36702e4`, merged evidence commit `bc66598`). Historical rows above remain unchanged; this section records the current executable state and supersedes only their “not independently verified” status for the artifacts listed here.

| Current fact | Evidence | Result |
|---|---|---|
| Source definitions | `catalog.js`, `tools/catalog.test.cjs` | 10,126 |
| Raw unique variants | registry audit at `5ec049e` | 8,732 |
| Normalized searchable variants | `tools/catalog.test.cjs` and production catalog | 8,733; the SparkFun CAN-Bus Shield’s 36- and 34-terminal mappings are retained as separate variants |
| Ambiguous source artwork | final audit manifest and `Fallback_State_Reconciliation.json` | 1,140 source records, 938 searchable definitions; all are quarantined from unrelated artwork and remain placeable with labelled fallback art |
| Triage disposition | `Triage_Resolution_Report.csv` | 968 rows; 94 remain review-required |
| Exact electrical profiles | `Electrical_Evidence_Report.json` | 3 exact registry-attached profiles; 5 reference profiles remain unmatched |
| Regression suite | `node --test` on integrated release `c355447` | 338/338 passing (includes evidence-validator tests) |
| Browser priority coverage | `Browser_Artwork_Triage.json`, production renderer sheets | 10 priority components placed; expected fallback/image state and terminal counts observed |
| Corrected audit archive | external final package | `CircuitMind-component-library-audit-final-8bcdb49.zip`, SHA-256 `a314a077b4aa7b0881cb071488f0a6a549773555fb350a023e2463ec6ee7e623` |

The final ZIP is intentionally external to Git because it contains 254 raster contact sheets. Its separate checksum and manifest are retained in Downloads. The evidence validator and release checklist continue to disclose unresolved licensing, direct-browser, hardware and competition-submission limitations.

## Production visual follow-up

The [production follow-up](verification/visual-usability/production-followup/README.md)
records fresh browser screenshots, 52 source-matched header connections,
three optional manufacturer PCB views, and remaining verification limits.
The final local regression run passed 399 tests and the acceptance validator
passed 38 gates with 41 focused checks. The mixed simulation remains partial.
No remote publication was performed.

The [source-pin follow-up](verification/visual-usability/production-followup/SOURCE_PIN_AGREEMENT.md)
compares 6,104 searchable records with pinned source mappings. It records
5,395 matches and 709 without indexed agreement. The live inspector exposes
the comparison scope and KiCad active-low labels retain their source notation
in details. The local regression suite passed 402 tests and the acceptance
validator passed 38 gates. Source agreement is not hardware certification.

### Cross-folder source recovery

The [latest evidence](sessions/fritzing-cross-folder-source-recovery.md) records 5,579 source agreements among 6,104 searchable definitions, up from 5,395. Full regression: 415 passed. The real browser source-pin journey passed. These are source comparisons, not hardware certification.

### Board simulation expansion

[Evidence](sessions/board-simulation-expansion.md) records four source-backed partial board models, including the ESP32-S3 Reverse TFT Feather. The browser verified its 10 kΩ reset pull-up at 0.33 mA under an ideal 3.3 V test. Active circuitry remains unmodeled.
# Current Studio verification follow-up

The [production journey](verification/visual-usability/final-end-to-end/README.md) records the latest IDE and release browser checks, screenshots, a real-browser wire animation capture, project export and reload. The [header follow-up](verification/visual-usability/header-documentation/README.md) distinguishes documented pin functions from unverified physical positions. The BME280 probe remains an ideal register model and does not establish hardware operation or firmware compilation.

The [physical firmware follow-up](verification/visual-usability/physical-firmware/README.md) connects documented physical nets to the exact Feather target. Chrome generated and downloaded the BME280 sketch and matched it to server generation from the exported project. The local compilation attempt failed at the Windows Xtensa compiler launch.

The [shared I²C journey](verification/visual-usability/physical-firmware/dual-sensor/README.md) extends this to the SHT31-D and checks address straps and reset restrictions. Chrome verified the two generated drivers and export parity. Physical operation remains unverified.


## Final integration and verification — 2026-12-22

The release candidate at `aaae16c2` retained the two instances' earlier evidence and the subsequently extended virtual lab. The historical UI audit from `54b9361d` is preserved in [the audit record](COMPONENT_AUDIT_8bcdb49.md); its fixed historical counts do not describe the current registry. Original and cherry-picked work are not counted twice.

Codex checked all worktree statuses, preserved uncommitted files, compared branch patches, repaired an exact-variant test selection and the documented MCP4725 address default, and recorded scoped HTML-flow reviews. The application passed 534/534 regression tests. [Visual verification](FINAL_VISUAL_AND_MANUFACTURER_CHECK.md) and [release audit](RELEASE_INTEGRATION_AUDIT.md) link the actual browser results and limitations.

The [production demo](verification/final-release-demo/report.json) created and wired the BME280/SHT31-D/ESP32-S3 project, replayed wires, reviewed it, ran the ideal register probe, generated firmware and exported/reloaded the project. A separate [correction preview](verification/final-release-demo/correction/01-documented-preview.png) used a synthetic documented fixture and verified approval, unrelated finding retention, undo, redo and reload. No physical operation is claimed.

The npm audit reported zero known vulnerabilities. The high-confidence secret-pattern scan found no matches in its stated scope. Full assembled-board manufacturer verification remains incomplete, and competition eligibility and physical hardware remain owner checks. No additional model identity, reasoning configuration or token usage was independently available for this session.

The [clean checkout](verification/final-release-demo/clean-checkout.json) passed standard offline installation, real HTTP startup, notice hash verification and the handler-routed release browser journey at `5e27da51`.

## Pre-built Studio learning guides

Pre-built Studio now includes fifteen original, data-driven build guides in `prebuilt-articles.js`, including eight new Beginner guides for breadboards, LEDs/resistors, push buttons, capacitors, first sensors, safe low-voltage power, potentiometer/ADC input and Serial Monitor debugging. Each guide explains parts, pin connections, wiring, starter code where applicable, testing checks, common mistakes, safety notes, a practice challenge and primary HTTPS sources, then opens a matching editable project through Circuit Studio. Chromium verified eleven Beginner cards, source links, Climate logger project opening, all eight new project imports, original animated wiring controls with reduced-motion handling, and a 390px layout with no overflow or page errors. Teaching-model projects are explicitly identified and do not replace exact-variant CircuitGuard review or physical validation. [Acceptance gate](../development/ACCEPTANCE_GATES.json)

The follow-up guided-learning pass keeps the redesign scoped to Pre-built Studio and adds a persisted five-phase flow for each Beginner guide: choose parts, place parts, wire named pins, check the circuit and try the supported simulation or firmware path. The flow uses the guide's actual component/pin evidence, includes a knowledge check and a “What went wrong?” disclosure, preserves progress locally, and labels unsupported checks instead of implying certification. Focused tests passed 11/11; `node --check prebuilt-studio-ui.js` passed; the browser harness passed with 11 Beginner guides, eight teaching-project imports, source links, guided progress/knowledge state, Midnight Black and Nature Green captures, 390px no-overflow and zero page errors/failed responses. The complete electrical registry audit now reports 6,104 searchable records, 1,211 source-backed, 59 fully reviewed, 1,152 partial and 4,893 explicitly unverified; the 59 were independently reproduced by `verify-manufacturer-profiles.cjs`, including five exact Trinamic exposed-pad QFP variants. See [`sessions/2026-12-28-prebuilt-guided-learning.md`](sessions/2026-12-28-prebuilt-guided-learning.md) and the captured review images under `.review/prebuilt-learning/`.

The current committed checkpoint subsequently passed the full regression suite at **566/566** with exit code 0. This current result is additive evidence; earlier counts in this pack remain historical and are not rewritten.

The follow-up registry audit confirms 6,104 searchable records, 1,211 source-backed profiles, 59 fully verified profiles, 1,152 partial profiles and 4,893 unverified records. All 60 exact package-pinout matches are either already verified or the deliberately partial/conflicting LM339DT record; there are no conflict-free package-ready partial profiles to promote without new manufacturer evidence. See [`sessions/2026-12-28-electrical-profile-followup.md`](sessions/2026-12-28-electrical-profile-followup.md).

The guided CircuitGuard step was then corrected so its finding message survives the renderer refresh. The browser harness now clicks that phase through the real UI, asserts the visible CircuitGuard/import message, closes and reopens the article, and confirms both step progress and the saved knowledge-check state before returning to Pre-built Studio. Focused tests remain 11/11, the browser journey remains clean, and the second full-suite run passed **566/566** (442.9 seconds).

The same audit reports the remaining evidence boundary: 4,893 records have no source-backed electrical profile, 1,157 are partial, five source-backed boards lack complete terminal coverage, six package reviews need land-pattern evidence and one record has conflicting evidence. Records without an exact manufacturer identity or physical proof remain unverified; no generic package or value-only passive is promoted as a fully verified device.

## Configurable origins and integrated Pre-built Studio

The main repository now accepts the configured host plus the safe localhost alias on the configured port. Browser-side feature gates use HTTP(S) same-origin capability checks, while API requests retain exact Host and Origin allowlisting. The complete regression suite passed 546/546. Focused tests passed for `127.0.0.1`, `localhost`, a custom port, a deployment-style hostname and hostile-origin rejection. Browser request tracing recorded zero large registry requests during startup and six registry/catalog requests after the component library was opened. Optional electrical modules now report a degraded state without preventing core Studio startup. The integrated [Pre-built Studio evidence](verification/prebuilt-studio/README.md) records seven data-driven editable projects, real component artwork and terminal mappings, browser search/navigation/wiring/save/reload checks, and explicit firmware/simulation limitations.

## Electrical profile expansion — 2026-12-27

The current runtime coverage audit reports 1,211 distinct source-backed electrical profiles, including 59 fully reviewed manufacturer-device profiles and 1,152 partial profiles. Source-backed means at least one field has a traceable HTTPS datasheet reference; partial profiles retain unknown fields and are never labelled fully verified. Exact variants, source revisions and profile status remain separate from the 4,893 unverified physical records. The latest review adds a reusable exposed-pad QFP perimeter geometry gate for five exact Trinamic TMC2130/TMC2208/TMC5160 variants; it does not promote unrelated package variants. [Coverage evidence](verification/electrical-profile-coverage-2026-12-27/README.md) and the regression gate preserve this distinction.

The runtime/application audit at [`sessions/2026-12-28-runtime-and-app-audit.md`](sessions/2026-12-28-runtime-and-app-audit.md) records successful Node imports for `physical-assets.js`, `virtual-lab.js` and `static-assets.js`, 4/4 static-cache tests, 200 root JavaScript files and 210 tools files syntax-checked with zero failures, an isolated HTTP 200 startup check, 3/3 Pre-built Studio focused tests and a post-fix full regression result of 567/567. It records that no root `LICENSE` is present and that model/reasoning details remain unavailable where the evidence pack cannot prove them.

The current continuation added a guarded Node import for `account.js`, a release-snapshot regression and URL-shape assertion, and completed the full local regression suite at **569/569 passing**. Earlier counts remain historical; this is the latest result.

## Static runtime and startup fixes — 2026-12-27

The static/runtime audit fixed the missing `/index.html` alias, added description/Open Graph metadata and a local favicon, replaced native blocking confirmations with an accessible in-page dialog, removed the hard-coded PDF server address, and emitted initial startup scripts with `defer` while preserving their order. Handler-routed Chromium measured cold startup at 2166.81 ms before the defer transform and 931.87 ms after; warm reload measured 485.91 ms before and 405.94 ms after. Current request counts were 83 cold and 86 warm, so the historical “76 requests” figure is stale rather than a current runtime fact. Dialog Cancel, Approve and Escape actions passed, startup smoke passed the normal, degraded and recovery scenarios, and the release browser journey passed all six workspaces at responsive viewports with zero page errors/failed requests. Full regression remained green (558 tests in the completed suite). See [`development/STATIC_RUNTIME_ACCEPTANCE.md`](../development/STATIC_RUNTIME_ACCEPTANCE.md) and the [session record](sessions/2026-12-27-static-runtime-fixes.md). Direct localhost socket navigation remains an external blocker and is not claimed as passed.

## Hosting/runtime audit — 2026-12-27

The follow-up hosting audit fixed pathname dispatch for query-string URLs and accepted standards-compliant `application/json; charset=utf-8` requests without weakening JSON validation. Root responses now send both CSP `frame-ancestors 'none'` and `X-Frame-Options: DENY`. Reverse-proxy handling remains fail-closed: only the exact configured `Host` is trusted, forwarded headers are ignored, and `CIRCUITMIND_HOST` is documented for deployment. `/document`, `/enrich` and `/enrich-rows` remain owner-authenticated and unauthenticated tests return 401. Focused server/startup tests passed 18/18 and the release browser journey passed across five responsive viewports with zero page errors/failed requests. See [`development/HOSTING_RUNTIME_AUDIT_2026-12-27.md`](../development/HOSTING_RUNTIME_AUDIT_2026-12-27.md) and the [session record](sessions/2026-12-27-hosting-runtime-audit.md). No license or attribution choice changed.

## Node/runtime and Pre-built Studio audit — 2026-12-27

The latest local `main` audit reproduced and fixed three concrete defects: fragile CommonJS detection in `physical-assets.js`, a `ReferenceError: window is not defined` when importing `virtual-lab.js` in Node tooling, and static-cache byte accounting that omitted retained gzip buffers. The focused post-fix suite passed 22/22 and the serialized full regression passed 561/561 with exit code 0. The real browser Pre-built Studio journey passed seven curated projects, physical divider rewiring, simulation, themes and persistence with zero page errors; the learning journey passed 11 Beginner guide cards, animated article controls, eight teaching-project imports, mobile no-overflow and zero page errors. Actual article/gallery images are retained under `.review/prebuilt-studio/` and `.review/prebuilt-learning/`. The root repository has no `LICENSE` file; existing component and third-party license inventories remain unchanged. `MODEL_USAGE.md` continues to mark model identity, reasoning effort and independently measured per-session usage as unavailable. See [`development/NODE_RUNTIME_AND_PREBUILT_AUDIT_2026-12-27.md`](../development/NODE_RUNTIME_AND_PREBUILT_AUDIT_2026-12-27.md).

## Release snapshot and Pre-built Studio follow-up — 2026-12-28

The release snapshot audit found and fixed a stale server route for the absent `esp32-s3-devkitc-1-v11-layout.png`; it now serves the tracked `espressif-s3-layout.png`. The audit checker was corrected to distinguish missing runtime files from existing-but-untracked files. `node tools/release-snapshot-acceptance.cjs` now passes with 105 server entries, zero missing files and zero untracked runtime files. Focused tests passed 8/8, and the fresh browser learning journey verified 11 Beginner guides, eight editable teaching-project imports, three HTTPS source links, no 336px horizontal overflow and zero page errors. See [`sessions/2026-12-28-release-and-prebuilt-followup.md`](sessions/2026-12-28-release-and-prebuilt-followup.md).

## Manufacturer electrical verification batches and five-board terminal replay

The [five-board terminal review](../development/FIVE_BOARD_TERMINAL_REVIEW.md) replays pinned Adafruit PCB files for AHT20, DS3231 STEMMA QT, ESP32-S3 Reverse TFT Feather, INA219 and PCF8523 STEMMA QT. All 91 displayed terminals map one-to-one to manufacturer PCB pads and nets. Fifty-one header positions also match their source drawings. Forty QT, battery or other port terminals have verified net identity and PCB pad coordinates, while their accessible contact position in the Fritzing artwork remains unproven. The focused source replay passed 5/5. A dedicated isolated Chrome journey placed all five exact variants, inspected their terminal-evidence status, saved and reloaded them with zero page errors. This does **not** promote those five boards to complete physical or electrical verification.

The subsequent [TI/Microchip regulator batch](sessions/ti-microchip-regulator-profile-batch.md), [ST regulator batch](sessions/st-ld1117-profile-batch.md), [Diodes Incorporated rectifier batch](sessions/diodes-1n4007-profile-batch.md) and [TI LM741 batch](sessions/ti-lm741-profile-batch.md) reviewed five exact manufacturer order codes across four component types. Each batch binds authoritative document sections, exact package pads, limits and conditions to the shared inspector and CircuitGuard. The 1N4007-T record retains the manufacturer's “not recommended for new designs” status. Visual inspection exposed an inspector revision mismatch, which was corrected and checked again in Chrome. These reviews do not certify cooling, assembled hardware or undocumented circuit conditions.

At this checkpoint the live audit reports 80 fully verified profiles (72 devices and 8 boards), 1,134 partial source-backed profiles and 4,890 unverified records across 6,104 searchable records. The combined nine-profile batch replay includes the new NCP1117ST33T3G tabbed SOT-223 profile and reruns the existing exact profiles together: nine package audits and 90 browser checks passed with persistence and zero errors. The serialized full regression suite passed 587/587 tests; the acceptance-gate validator reports 121 valid gates and 41 passing checks. The manufacturer-profile Goal remains open. Local screenshots, browser machine reports and full-suite logs are retained under ignored `.review/` paths; the linked session records and tests provide reproducible commands. No unavailable transcript, model identity or hardware measurement has been inferred.

The subsequent grouped [onsemi BJT batch](sessions/bjt-profile-batch.md) verifies five additional exact variants together. Its package audit passed 5/5, browser inspector/save/reload passed 50/50 with zero page errors, the full regression suite passed 588/588, and the acceptance-gate validator reports 122 unique valid gates. The live audit is now 85 fully verified profiles (77 devices and 8 boards), 1,129 partial and 4,890 unverified records.

The latest grouped [fast-diode manufacturer batch](sessions/fast-diode-profile-batch.md) verifies six exact variants across onsemi, Diodes Incorporated and Micro Commercial Co.: 1N4148TA, 1N4148W-7-F, 1N4148WS, 1N4148WS-7-F, 1N4148X-TP and 1N5819HW-7-F. Each profile binds manufacturer polarity, package terminal geometry, reverse-voltage, forward-current and nonrepetitive surge evidence to the universal electrical bridge. The focused device suite passed 19/19; the isolated Chrome inspector/save/reload journey passed all six profiles with ten review checks each and zero page errors; acceptance-gate validation reports 130 unique valid gates. The current audit is 113 fully verified profiles (105 devices and 8 boards), 1,102 partial and 4,889 unverified records across 6,104 searchable records. Actual waveform, reverse-recovery, cooling and assembled-board behavior remain explicitly topology-dependent.

The follow-on [1N400x rectifier batch](sessions/rectifier-profile-batch.md) adds exact 1N4001-TP and 1N4004-T DO-41 variants from Micro Commercial Co. and Diodes Incorporated. Their distinct 50 V and 400 V reverse limits, cathode/anode mappings and package geometry are integrated through the same universal renderer, electrical bridge and CircuitGuard. Focused verification passed 20/20 and both browser inspector/save/reload journeys passed with zero page errors. The live audit is now 115 fully verified profiles (107 devices and 8 boards), 1,100 partial and 4,889 unverified records. These values remain conditional on manufacturer test conditions; no assembled-board thermal or reverse-recovery claim is made.

The grouped [MOSFET manufacturer batch](sessions/mosfet-profile-batch.md) adds exact 2N7000TA and BSS138-7-F variants from onsemi and Diodes Incorporated. Both expose gate/drain/source roles, source-backed VDS and current limits, gate-drive conditions and package geometry through the shared electrical bridge and CircuitGuard. Focused verification passed 21/21 and both browser inspector/save/reload journeys passed with zero page errors. The live audit is now 117 fully verified profiles (109 devices and 8 boards), 1,098 partial and 4,889 unverified records. Switching losses, SOA, load transients and assembled-board thermal rise remain topology-dependent.

The grouped [2N7002 manufacturer batch](sessions/2n7002-profile-batch.md) adds four exact SOT-23 order codes together: onsemi 2N7002 and 2N7002LT1G, Diodes Incorporated 2N7002-7-F and Nexperia 2N7002P,215. The reusable MOSFET path binds each exact identity, source revision, Gate/Source/Drain geometry, VDS/current limits and gate-drive conditions. Focused verification passed 22/22; the isolated browser inspector/save/reload journey passed all four profiles with 40 review checks and zero page errors; the acceptance-gate validator reports 132 unique valid gates. The current audit is 121 fully verified profiles (113 devices and 8 boards), 1,094 partial and 4,889 unverified records across 6,104 searchable records. RDS(on), SOA, switching losses and assembled-board thermal rise remain conditional on the documented operating conditions.

The follow-on [onsemi MOSFET batch](sessions/onsemi-mosfet-profile-batch.md) verifies BSS138 SOT-23-3 and BS170 TO-92-3 together through the same universal renderer, package review and CircuitGuard bridge. Focused verification passed 23/23; the browser inspector/save/reload journey passed both profiles with 20 review checks and zero page errors. The live audit is now 123 fully verified profiles (115 devices and 8 boards), 1,092 partial and 4,889 unverified records across 6,104 searchable records. Thermal rise, SOA, switching loss and actual load suitability remain topology-dependent.

The grouped [MOSFET variant batch](sessions/mosfet-variant-profile-batch.md) verifies onsemi BSS138LT1G and Vishay 2N7002K-T1-E3 together. Focused verification passed 24/24; browser inspector/save/reload passed both profiles with 20 review checks and zero page errors. The live audit is now 124 fully verified profiles (116 devices and 8 boards), 1,092 partial and 4,888 unverified records across 6,104 searchable records.

The grouped [digital FET batch](sessions/digital-fet-profile-batch.md) verifies onsemi BSS123, FDV301N and FDV303N together. Focused verification passed 25/25; browser inspector/save/reload passed all three profiles with 30 review checks and zero page errors. The live audit is now 127 fully verified profiles (119 devices and 8 boards), 1,089 partial and 4,888 unverified records across 6,104 searchable records.
### Grouped BJT electrical-profile batch

The reusable BJT review path now verifies MCC `2N4401-AP` and Nexperia `BC847C,215` together, with exact package geometry, source-backed emitter/base/collector labels, voltage/current limits and thermal references. Focused verification passed 26/26 and the isolated browser inspector/save/reload journey passed both profiles with 20 review checks and zero page errors. The current audit is 129 fully verified profiles (121 devices and 8 boards), 1,087 partial and 4,888 unverified records across 6,104 searchable records. See [`competition/sessions/bjt-profile-batch.md`](sessions/bjt-profile-batch.md).
### Grouped Nexperia BJT variant batch

The reusable BJT evidence path now also verifies Nexperia `BC847B,215` and `BC846B,215` together. Their distinct 45 V and 65 V VCEO limits, exact SOT-23 Base/Emitter/Collector mapping and source-backed manufacturer checks are integrated with CircuitGuard. The browser batch passed four total BJT profiles with persistence and zero page errors; current coverage is 131 fully verified profiles (123 devices and 8 boards), 1,085 partial and 4,888 unverified records. See [`competition/sessions/nexperia-bjt-profile-batch.md`](sessions/nexperia-bjt-profile-batch.md).
### Grouped MCC BJT batch

The reusable BJT evidence route now includes MCC `2N3904-AP` and `2N3906-AP`, with exact TO-92 formed-lead geometry, source-backed emitter/base/collector labels and polarity-aware PNP handling. The browser batch exercised six exact BJT profiles with 60 review checks, save/reload persistence and zero page errors; current coverage is 133 fully verified profiles (125 devices and 8 boards), 1,083 partial and 4,888 unverified records. See [`competition/sessions/mcc-bjt-profile-batch.md`](sessions/mcc-bjt-profile-batch.md).
### Grouped BC817 SOT-23 batch

The reusable BJT path now verifies Nexperia `BC817-40,215`, MCC `BC817-25-TP` and onsemi `BC817-25LT1G` together. Each exact variant has source-backed Base/Emitter/Collector mapping, 45 V VCEO, 500 mA collector-current guidance and package geometry integrated with CircuitGuard. Browser verification passed 3 profiles × 10 review checks with persistence and zero page errors; current coverage is 136 fully verified profiles (128 devices and 8 boards), 1,080 partial and 4,888 unverified records. See [`competition/sessions/bc817-profile-batch.md`](sessions/bc817-profile-batch.md).
### Grouped BC807 PNP batch

The reusable BJT route now verifies Nexperia `BC807-40,215` with exact SOT-23 Base/Collector/Emitter mapping, polarity-aware rail direction, 45 V VCEO and 500 mA collector-current guidance. Browser verification passed the 10 review checks with persistence and zero page errors; current coverage is 137 fully verified profiles (129 devices and 8 boards), 1,079 partial and 4,888 unverified records. See [`competition/sessions/bc807-profile-batch.md`](sessions/bc807-profile-batch.md).
### Grouped MMBT2222A SOT-23 batch

The reusable BJT route now verifies onsemi/Fairchild `MMBT2222A`, Diodes `MMBT2222A-7-F` and MCC `MMBT2222A-TP` together. All three exact variants have source-backed Base/Emitter/Collector mapping, 40 V VCEO, 600 mA collector-current guidance and package geometry integrated with CircuitGuard. Browser verification passed 3 profiles × 10 checks with persistence and zero page errors; current coverage is 140 fully verified profiles (132 devices and 8 boards), 1,076 partial and 4,888 unverified records. See [`competition/sessions/mmbt2222-profile-batch.md`](sessions/mmbt2222-profile-batch.md).

### Grouped MMBT3904 SOT-23 batch

The reusable BJT route now verifies onsemi `MMBT3904`, Diodes `MMBT3904-7-F`, MCC `MMBT3904-TP` and Nexperia `MMBT3904,215` together. All four exact variants bind source-backed Base/Emitter/Collector roles, 40 V VCEO, 200 mA collector-current guidance and exact SOT-23 geometry. Focused verification passed 32/32; browser inspector/save/reload passed all four profiles with 40 review checks and zero page errors. Current coverage is 144 fully verified profiles (136 devices and 8 boards), 1,072 partial and 4,888 unverified records across 6,104 searchable records. See [`competition/sessions/mmbt3904-profile-batch.md`](sessions/mmbt3904-profile-batch.md).

### Exact IC manufacturer batch

The shared exact-package review path now verifies Nexperia `74HC595D,118`, Toshiba `TB6612FNG,C,8,EL`, ST `L293D`, ON Semiconductor `LM7812CT`, ST and ON Semiconductor analog variants, legacy op-amps, the TI LM324/LM358 order-code batch, Microchip `MCP6002-I/P`/`MCP6004-I/P`, Microchip `MCP3008-I/P`, the exact non-P Microchip `ATMEGA328-PU` PDIP-28 order code, and TI `ULN2003ADR` SOIC-16. Their documented pin labels, GPIO/ADC/USART/SPI/TWI/PWM and sink-driver interfaces, supply rails, absolute limits, current guidance, thermal references, SPI/VREF/clamp constraints and package geometry are bound to exact imported artwork and routed through CircuitGuard. Focused verification passed 41/41; isolated Chrome verification exercised all twenty-six profiles, ten review checks each, save/reload persistence and zero page errors. The measured audit reports 151 fully verified profiles (143 devices and 8 boards), 1,068 partial, 4,885 unverified, 1,219 source-backed profiles and 144 package pinout matches across 6,104 searchable records. LM339DT remains explicitly partial because its ST source contains a 36 V feature-summary versus 32 V table conflict. See [`competition/sessions/exact-ic-profile-batch.md`](sessions/exact-ic-profile-batch.md).

### ATmega328PB exact-profile continuation

The grouped exact-package path now also verifies Microchip `ATMEGA328PB-AU` TQFP-32 from the official DS40001906A datasheet. The PB-specific PE0–PE3 pins are mapped from the physical footprint rather than reusing an ATmega328P pinout. Focused verification passed 42/42, and the isolated Chrome batch exercised 27 exact profiles with ten review checks each, save/reload persistence and zero page errors. The current audit is 6,104 searchable records, 1,220 source-backed profiles, 152 fully verified profiles (144 devices and 8 boards), 1,068 partial, 4,884 unverified and 145 package pinout matches. The grouped verification Goal remains active; unverified records are not promoted by count alone.

The next grouped continuation verifies Microchip `ATTINY84A-PU` PDIP-14 from official DS40002269A, including exact PA/PB terminal mapping, USI/ADC/PWM interfaces and package limits. Focused verification passed 43/43; isolated Chrome verification now covers 28 exact profiles with save/reload persistence and zero page errors. The current audit reports 1,221 source-backed profiles, 153 fully verified (145 devices and 8 boards), 1,068 partial, 4,883 unverified and 146 package pinout matches across 6,104 searchable records. The grouped Goal remains active.

The next grouped continuation verifies Texas Instruments `ADS1115IDGST` MSOP-10 from the official ADS1115 datasheet. Exact ADDR, ALRT/RDY, AIN0–AIN3, VDD/GND and SDA/SCL terminals are bound to the imported footprint; source-backed ADC voltage and I²C address constraints participate in CircuitGuard. Focused verification passed 44/44, and isolated Chrome verification now covers 29 exact profiles with save/reload persistence and zero page errors. The current audit reports 1,222 source-backed profiles, 154 fully verified (146 devices and 8 boards), 1,068 partial, 4,882 unverified and 147 package pinout matches across 6,104 searchable records.

The next grouped continuation verifies Texas Instruments `ADS1015IDGST` MSOP-10 from the official ADS1015 datasheet. Its exact ADC/I²C terminal mapping reuses only the validated physical geometry; electrical identity and source evidence remain separate from ADS1115. Focused verification passed 45/45, and isolated Chrome verification now covers 30 exact profiles with save/reload persistence and zero page errors. The current audit reports 1,223 source-backed profiles, 155 fully verified (147 devices and 8 boards), 1,068 partial, 4,881 unverified and 148 package pinout matches across 6,104 searchable records.

The next grouped continuation verifies Texas Instruments `SN74AHCT125N` PDIP-14 from the official SN74AHCT125 datasheet. Exact active-low output-enable, input, output, VCC and GND pins are bound to the physical package; the profile is routed through the generic digital buffer safety evidence. Focused verification passed 46/46, and isolated Chrome verification now covers 31 exact profiles with save/reload persistence and zero page errors. The current audit reports 1,224 source-backed profiles, 156 fully verified (148 devices and 8 boards), 1,068 partial, 4,880 unverified and 149 package pinout matches across 6,104 searchable records.

Checkpoint `fedc1a05` closes two regression gaps found during the grouped audit: CircuitGuard now evaluates the documented BSS138LT1G gate-to-source limit alongside drain-to-source voltage using the actual source terminal, and the coverage summarizer preserves intentionally injected conflict/lead-overlap failures when auditing modified evidence. The full Node suite is 612/612, semiconductor safety is 29/29, device-profile verification is 38/38 and acceptance-gate validation is 132/132. The registry-driven browser replay remains a separate pending acceptance because the served page did not reach its startup-ready state in two bounded attempts; no browser result is claimed for that replay. See [`competition/sessions/verified-profile-registry-browser-audit.md`](sessions/verified-profile-registry-browser-audit.md).

### Latest grouped electrical-profile continuation — SN74LS14N

TI `SN74LS14N` PDIP-14 is source-verified from the official SN74LS14 datasheet. Six Schmitt-trigger inverter channels, VCC/GND, exact source-backed artwork and documented PDIP geometry are bound through the generic review path. Focused verification passed 47/47; isolated Chrome verification covers 32 exact profiles with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,225 source-backed profiles, 157 fully verified (149 devices and 8 boards), 1,068 partial, 4,879 unverified and 150 package pinout matches. Remaining unverified records stay explicitly unpromoted.

### Latest grouped logic continuation — SN74LS00N / SN74LS02N / SN74LS08N / SN74LS32N

Four TI PDIP-14 logic variants are now source-verified through the reusable configuration-driven review path: NAND, NOR, AND and OR gate families. Exact gate pin labels, VCC/GND rails, TTL supply limits, thermal references and package geometry are bound to the physical definitions and participate in CircuitGuard. Focused verification passed 48/48. The dedicated browser batch passed all four profiles with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,229 source-backed profiles, 161 fully verified (153 devices and 8 boards), 1,068 partial, 4,875 unverified and 154 package pinout matches.

### Microchip MCP23017 exact-profile continuation

Microchip `MCP23017-E/SP` PDIP-28 is now source-verified from the official MCP23017 datasheet. Its 16 GPIO terminals, VDD/VSS, serial interface, address straps, reset and interrupt pins are mapped to the exact footprint and integrated with CircuitGuard. Focused verification passed 49/49; the dedicated browser profile passed ten review checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,230 source-backed profiles, 162 fully verified (154 devices and 8 boards), 1,068 partial, 4,874 unverified and 155 package pinout matches.

### MCP23017 package continuation — exact SOIC-28 variant

The exact Microchip `MCP23017-E/SO` SOIC-28 order code is now source-verified from the same official datasheet. Its GPIO, VDD/VSS, serial, address, reset and interrupt mappings are tied to the SOIC footprint signature, with measured 1.27 mm pitch and 9.4 mm row spacing validated separately from the DIP package. Focused verification passed 50/50; the dedicated browser batch passed both MCP23017 package variants with persistence, ten review checks each and zero page errors. Latest audit: 6,104 searchable records, 1,231 source-backed profiles, 163 fully verified (155 devices and 8 boards), 1,068 partial, 4,873 unverified and 156 package pinout matches.

### ATtiny85 exact-package continuation

Microchip `ATTINY85-20PU` DIP-8 and `ATTINY85-20SU` SOIC-8 are now source-verified from the official ATtiny25/45/85 datasheet. PB0–PB5 multifunction roles, VCC/GND, USI, ADC and PWM constraints are bound to each exact package signature with separate measured geometry. Focused verification passed 51/51; the dedicated browser batch passed both variants with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,233 source-backed profiles, 165 fully verified (157 devices and 8 boards), 1,068 partial, 4,871 unverified and 158 package pinout matches.

### MCP23008 exact-profile continuation

Microchip `MCP23008-E/P` PDIP-18 is now source-verified from DS21919E. Its eight GPIO terminals, I²C pins, address straps, reset, interrupt and VDD/VSS are mapped to the exact footprint and integrated with CircuitGuard. Focused verification passed 52/52; the dedicated browser profile passed ten review checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,234 source-backed profiles, 166 fully verified (158 devices and 8 boards), 1,068 partial, 4,870 unverified and 159 package pinout matches.

### ATtiny84A exact SOIC continuation

The exact `ATtiny84A-SS` SO-14 variant is now source-verified from Microchip DS40002269A. Its PA/PB multifunction pins, TWI/I²C, ADC, PWM, VCC and GND are tied to the exact SO-14 footprint, including measured geometry. Focused verification passed 53/53; the dedicated browser profile passed ten review checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,235 source-backed profiles, 167 fully verified (159 devices and 8 boards), 1,068 partial, 4,869 unverified and 160 package pinout matches.

### TI 555 timer exact-profile continuation

TI `TLC555CDR` SOIC-8, `TLC555CP` PDIP-8 and `LM555CN/NOPB` PDIP-8 are now source-verified through one configuration-driven timer path. Exact timer pin mappings, supply ranges and topology-dependent timing/output guidance are bound to their package signatures and integrated with CircuitGuard. Focused verification passed 54/54; the browser batch passed all three profiles with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,238 source-backed profiles, 170 fully verified (162 devices and 8 boards), 1,068 partial, 4,866 unverified and 163 package pinout matches.

### SN74LS04 exact-profile continuation

TI `SN74LS04N` PDIP-14 is now source-verified from the official SN74LS04 datasheet. Six inverter channels, VCC/GND, TTL supply limits and exact package geometry are bound through the reusable logic path and integrated with CircuitGuard. Focused verification passed 55/55; the dedicated browser profile passed ten review checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,239 source-backed profiles, 171 fully verified (163 devices and 8 boards), 1,068 partial, 4,865 unverified and 164 package pinout matches.

### LM386 and flip-flop exact-profile continuation

Four exact TI LM386 order codes and the TI `SN74LS74AN` and `CD4013BE` PDIP-14 order codes are now source-verified from official datasheets. Audio-amplifier or clocked-storage functions, supply/ground terminals and package geometry are bound through the reusable device path and integrated with CircuitGuard. Focused verification passed 57/57; both dedicated browser batches passed ten review checks per profile, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,245 source-backed profiles, 157 fully verified (149 devices and 8 boards), 1,088 partial, 4,859 unverified and 170 package pinout matches.

`ATTINY45-20PU` PDIP-8 is additionally source-verified from the Microchip ATtiny25/45/85 datasheet using the shared AVR mapping. Focused verification passed 58/58; the dedicated browser profile passed review and save/reload persistence with zero page errors. Latest audit: 6,104 searchable records, 1,246 source-backed profiles, 158 fully verified (150 devices and 8 boards), 1,088 partial, 4,858 unverified and 171 package pinout matches.

Audit reconciliation preserved valid sequential-logic reviews whose legacy records omit a separate runtime signature. The corrected audit is 6,104 searchable records, 1,246 source-backed profiles, 178 fully verified (170 devices and 8 boards), 1,068 partial, 4,858 unverified and 171 package pinout matches. The grouped TI HC sequential-logic browser batch (`SN74HC595N`, `SN74HC74N`, `SN74HC164N`) passed ten review checks per profile and save/reload persistence.

### TI CMOS gate batch — CD4011BE / CD4093BE

TI `CD4011BE` and `CD4093BE` PDIP-14 variants were verified through the reusable manufacturer-package path using official TI datasheets. Exact gate, VSS/VDD, package geometry and 3–18 V supply evidence are retained. Focused verification passed 60/60; `node tools/browser-cmos-gate-profile.cjs` passed both profiles with inspector review and save/reload persistence. The measured audit remains 6,104 searchable, 1,246 source-backed, 178 fully verified (170 devices and 8 boards), 1,068 partial, 4,858 unverified and 171 package matches; these records were already included in the reconciled count and were not double-counted.

### MCP23017 Digi-Key `-ND` supplier aliases

`MCP23017-E/SO-ND` and `MCP23017-E/SP-ND` now have exact source-backed electrical profiles. They retain separate registry identities while using the Microchip DS 20001952C pin table and limits; `-ND` is explicitly documented as a Digi-Key supplier ordering suffix rather than a new device. Focused verification passed 61/61. Browser acceptance is pending because the isolated replay hit the existing startup timeout before the page became ready. Latest audit: 6,104 searchable, 1,248 source-backed, 180 fully verified (172 devices and 8 boards), 1,068 partial, 4,856 unverified and 173 package matches.

### Seeed XIAO RP2040 source-backed board evidence

The `XIAO RP2040` physical variant now has a conservative source-backed profile from Seeed's official documentation. D0–D10, 3V3, GND and 5V aliases are surfaced with board roles and a 3.0–3.6 V 3V3 rail. The implementation deliberately does not invent GPIO numbers or board-level current/thermal/absolute-limit data; it remains partial until exact PCB and electrical evidence are available. Focused module verification passed 1/1. Latest audit: 6,104 searchable, 1,249 source-backed, 180 fully verified (172 devices and 8 boards), 1,069 partial and 4,855 unverified.

### RP2040 board guide batch

Arduino `NANO RP2040 CONNECT with headers`, Adafruit `QT Py RP2040` and Adafruit `Feather RP2040` now receive exact-variant board-guide evidence from their official documentation. Source-labelled 3.0–3.6 V rails and exposed interface aliases are integrated; GPIO-number, absolute-limit, current, thermal and power-state-dependent fields remain explicitly unknown where not proven. Focused module verification passed 2/2. Latest audit: 6,104 searchable, 1,252 source-backed, 180 fully verified (172 devices and 8 boards), 1,072 partial and 4,852 unverified.

### Additional Adafruit RP2040 board batch

Adafruit `ItsyBitsy RP2040`, `MacroPad RP2040` and `Feather RP2040 Adalogger` now have exact-variant source-backed guide evidence. Their exposed rails, controls and interface aliases are integrated while undocumented GPIO mappings and complete board limits remain unknown. Focused module verification passed 3/3. Latest audit: 6,104 searchable, 1,255 source-backed, 180 fully verified (172 devices and 8 boards), 1,075 partial and 4,849 unverified.

### RP2040 feature-board guide batch

Seven additional Adafruit variants—Feather RP2040 DVI, RFM, SCORPIO, ThinkInk, USB Host, RP2040 CAN Bus Feather and RP2040 Prop-Maker Feather—now carry exact artwork-bound manufacturer guide evidence. Their documented rails, exposed interfaces and board-specific terminals are recorded; GPIO-number allocation, assembled-board limits, current and thermal capacity remain explicitly unknown. Focused module verification passed 4/4. Latest audit: 6,104 searchable, 1,262 source-backed, 180 fully verified (172 devices and 8 boards), 1,082 partial and 4,842 unverified.

### MCP23017 breakout guide batch

The exact Adafruit MCP23017 STEMMA QT artwork variant now has a source-bound board profile from the official pinout guide. VCC, ground, I²C, reset, address straps, interrupt outputs and all 16 GPIO aliases are exposed; silicon absolute limits and board thermal/current capacity remain unknown. Focused module verification passed 5/5. Latest audit: 6,104 searchable, 1,263 source-backed, 180 fully verified (172 devices and 8 boards), 1,083 partial and 4,841 unverified.

### MCP23018 exact-device batch

Microchip `MCP23018-E/SP` and Digi-Key `MCP23018-E/SP-ND` now have separate exact PDIP-28 profiles from Microchip DS20002103. The profiles distinguish MCP23018 open-drain outputs from MCP23017, bind all 28 terminals, and expose the 1.8–5.5 V rail, I²C pins, address and reset roles. Focused device verification passed 2/2; the full device regression suite passed 63/63. Latest audit: 6,104 searchable, 1,265 source-backed, 182 fully verified (174 devices and 8 boards), 1,083 partial and 4,839 unverified.

### MCP23008 supplier-alias batch

`MCP23008-E/P-ND` now reuses the exact Microchip MCP23008-E/P PDIP-18 evidence without conflating the Digi-Key ordering suffix with a new silicon variant. Focused alias verification passed 2/2; the full device regression suite passed 64/64. Latest audit: 6,104 searchable, 1,266 source-backed, 183 fully verified (175 devices and 8 boards), 1,083 partial and 4,838 unverified.

### MCP3008 Digi-Key supplier-alias batch

`MCP3008-I/P-ND` now reuses the exact Microchip MCP3008-I/P PDIP-16 device profile from [DS21295D](https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/21295d.pdf), while keeping its supplier alias identity. All 16 physical pins, eight ADC channels, SPI CS/SHDN/DIN/DOUT/CLK pins, VREF/AGND relationship, VDD/DGND rail and 2.7–5.5 V operating range remain source-bound. Focused verification passed 2/2; the full device regression suite passed 67/67. Latest audit: 6,104 searchable records, 1,270 source-backed profiles, 186 fully verified (178 devices and 8 boards), 1,084 partial and 4,834 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

### MCP600 and ATmega328 supplier-alias batch

`MCP6002-I/P-ND` and `MCP6004-I/P-ND` now reuse exact Microchip DS20001733L amplifier evidence. `ATMEGA328P-AU-ND`, `ATMEGA328P-AURCT-ND`, `ATMEGA328-PU-ND`, `ATMEGA328P-PU-ND` and `ATMEGA328PB-AU-ND` now reuse their exact Microchip order-code profiles, package geometry and electrical limits. Focused verification passed 5/5; the full device regression suite passed 69/69. Latest audit: 6,104 searchable records, 1,277 source-backed profiles, 193 fully verified (185 devices and 8 boards), 1,084 partial and 4,827 unverified. `ATMEGA328-AU-ND` remains unverified because no exact verified base profile exists; it was not conflated with ATmega328P-AU. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

### MCP6001 SOT-23-5 supplier-alias batch

`MCP6001T-I/OT` and `MCP6001T-I/OTCT-ND` now bind the exact Microchip DS20001733L SOT-23-5 profile, including the five physical pin functions, 1.8–6.0 V operating range, absolute stress limits and amplifier input relationships. The generic staggered-five geometry validator was corrected to compare against the row midpoint. Focused verification passed 1/1; the full device regression suite passed 70/70. Latest audit: 6,104 searchable records, 1,279 source-backed profiles, 195 fully verified (187 devices and 8 boards), 1,084 partial and 4,825 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

### MCP1700 and ATtiny84 supplier-alias batch

`MCP1700-3302E/TO-ND` and `ATTINY84A-PU-ND` now reuse exact Microchip DS20001826F and DS40002269A package evidence without collapsing their separate supplier identities. Focused verification passed 2/2; the full device regression suite passed 71/71. Latest audit: 6,104 searchable records, 1,281 source-backed profiles, 197 fully verified (189 devices and 8 boards), 1,084 partial and 4,823 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

`MCP1700T-3302E/TT` and `MCP1700T3302ETTCT-ND` now bind the exact Microchip DS20001826F SOT-23-3 profile through the universal evidence adapter. Pin 3 is VIN, pin 2 is VOUT and pin 1 is GND; the profile retains the 2.3–6 V operating range, conditional 250 mA output guidance and capacitor requirement. The measured SOT-23 geometry passed the generic triangle validator. The full device regression suite passed 71/71. Latest audit: 6,104 searchable records, 1,283 source-backed profiles, 199 fully verified (191 devices and 8 boards), 1,084 partial and 4,821 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

`TL431CLPM` now binds the exact TI TL431 TO-92 profile. REF/A/K are mapped to physical pins 1/2/3, with source-backed shunt voltage, cathode-current, absolute-limit, thermal and supporting-resistor evidence. Focused verification passed 1/1; the full device regression suite passed 72/72. Latest audit: 6,104 searchable records, 1,284 source-backed profiles, 200 fully verified (192 devices and 8 boards), 1,084 partial and 4,820 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

`TL431AQDBZR,215` now binds a separate Nexperia SOT-23-3 profile from the Nexperia TL431 family datasheet. K/REF/A are mapped to pins 1/2/3, with source-backed shunt limits and current-limiting/feedback requirements. Focused verification passed 1/1; the full device regression suite passed 73/73. Latest audit: 6,104 searchable records, 1,284 source-backed profiles, 201 fully verified (193 devices and 8 boards), 1,083 partial and 4,820 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

### ATtiny85 and LM386 supplier-alias evidence

`ATTINY85-20PU-ND`, `ATTINY85-20SU-ND` and `LM386MX-1/NOPBCT-ND` now bind their exact Microchip/TI package profiles through the reusable alias path. Focused alias verification passed 4/4; the full device regression suite passed 66/66. Latest audit: 6,104 searchable, 1,269 source-backed, 185 fully verified (177 devices and 8 boards), 1,084 partial and 4,835 unverified.

`ULN2003D1013TR` now binds the exact STMicroelectronics SOIC-16 sink-driver profile. All 16 terminals, COM-clamp behavior, conditional channel current, thermal reference and open-collector interface are source-bound to the ST ULN2003 datasheet. Focused verification passed 1/1; the full device regression suite passed 74/74. Latest audit: 6,104 searchable records, 1,285 source-backed profiles, 202 fully verified (194 devices and 8 boards), 1,083 partial and 4,819 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

`SN74LVC1G14DBVR`, `SN74LVC1G17DBVR`, `SN74LVC1G07DCKR` and `SN74LVC1G125DCKR` now reuse the generic SOT-23-5 evidence adapter while retaining their exact Schmitt-trigger, open-drain, tri-state and supplier-package identities. Focused verification passed 4/4; the full device regression suite passed 76/76. Latest audit: 6,104 searchable records, 1,293 source-backed profiles, 210 fully verified (202 devices and 8 boards), 1,083 partial and 4,811 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

`SN74LVC1G08DCKR` and `SN74LVC1G17DCKR` now bind their distinct SC-70-5 geometry through the same generic logic adapter. The measured 0.65 mm terminal pitch and 2.2 mm row spacing are validated, with exact TI pin functions and rail limits preserved. Focused verification passed 2/2; the full device regression suite passed 77/77. Latest audit: 6,104 searchable records, 1,295 source-backed profiles, 212 fully verified (204 devices and 8 boards), 1,083 partial and 4,809 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

### SN74LVC1G123DCTR MSOP-8 timing-device batch

`SN74LVC1G123DCTR` now binds the exact Texas Instruments MSOP-8 physical variant to the SN74LVC1G123 retriggerable monostable profile. The eight terminal labels (`~A`, `B`, `~CLR`, `GND`, `Q`, `Cext`, `Rext/Cext`, `VCC`), 1.65–5.5 V operating rail, absolute-limit boundary, output-drive guidance and Rext/Cext support are source-bound to the TI datasheet. The profile uses the universal package/geometry adapter and exact artwork signature. Focused direct verification passed 1/1. Latest measured audit: 6,104 searchable records, 1,296 source-backed profiles, 213 fully verified (205 devices and 8 boards), 1,083 partial and 4,808 unverified, with 207 manufacturer package-pinout matches. Browser acceptance remains pending under the unchanged startup/loopback blocker. The grouped Goal remains active; this batch does not claim that every library record has been electrically verified.

`SN74LVC1G04DBVR`, `SN74LVC1G07DBVR`, `SN74LVC1G08DBVR` and `SN74LVC1G125DBVR` now bind exact TI SOT-23-5 logic profiles through one reusable adapter. The profiles preserve the different inverter, open-drain, AND and tri-state functions while sharing exact terminal geometry and rail constraints. Focused verification passed 4/4; the full device regression suite passed 75/75. Latest audit: 6,104 searchable records, 1,289 source-backed profiles, 206 fully verified (198 devices and 8 boards), 1,083 partial and 4,815 unverified. Browser acceptance remains pending under the previously recorded startup/loopback blocker.

### Main catalog and canvas follow-up — 2027-01-02

The main repository now resolves source-backed electrical evidence on visible catalog pages rather than eagerly scanning every off-screen search result. Exact legacy manufacturer references for the Adafruit DRV8833, SparkFun TB6612FNG and Adafruit BQ24074 are available in the shared electrical inspector as partial profiles with explicit unknowns; their unnormalized text is not used as a numerical CircuitGuard limit. The registry-wide audit checked all 6,104 physical definitions and returned 1,299 source-backed profiles, 213 strict verified profiles (205 devices and 8 boards), 1,086 partial profiles, 4,805 unverified profiles and zero structural issues. Catalog tests passed 15/15; electrical coverage tests passed 7/7; acceptance gates passed 132/132 with 41/41 embedded checks. Actual Chrome journeys covered five component placements, physical terminal mapping, mouse wiring and reload, plus all three partial-profile inspector entries. The canvas width control expanded from 874 px to 1,154 px. Details and reproducible artifacts: [final main profile and canvas verification](verification/main-deep-audit-2027-01-02/final-profile-pass/README.md). Full `npm test` remains unverified because earlier complete-suite attempts did not return a final summary; no pass is claimed.

### 2027-01-02 final main catalog verification

A final full regression run passed 668/668 tests (0 failures, exit 0; 491,478 ms). The acceptance validator passed 133/133 gates and 41/41 embedded checks. Page refresh preserves the exact source-backed board enrichment it previously risked dropping, and module-specific profile tests remain scoped to the 72 exact module-resolver profiles while the catalog exposes three additional legacy references as partial evidence. The registry scan covered all 6,104 physical definitions: 1,299 source-backed profiles, 213 verified, 1,086 partial, 4,805 unverified, zero structural issues. Browser behavior was sampled across five component types and three profile-inspector entries; this is not a claim that every component was manually placed in the browser. Evidence: `verification/main-deep-audit-2027-01-02/final-profile-pass/`.

Post-fix browser verification reopened all three legacy partial profiles in Circuit Studio after the evidence merge correction; each showed its matching source and explicit unknowns, with zero browser errors. See `verification/main-deep-audit-2027-01-02/final-profile-pass/browser/post-fix/report.json`.

Targeted hardware browser evidence also confirms XIAO RP2040 can be searched, placed, rendered with all 14 physical terminals, mouse-wired and reloaded; its official-guide profile remains partial with unknown board-wide limits. MCP23017-E/SP and MCP23017-E/SO each passed ten real inspector checks and persisted as verified package profiles. Detailed results are under `verification/main-deep-audit-2027-01-02/final-profile-pass/browser/{rp2040,mcp23017}/`.

The final registry audit rerun checked all 11,656 indexed records against the production normalized variant-index predicate, validated all 11,656 terminal mappings and found zero structural issues; 11,226 local artwork files were present. This optimized audit completed in 46,381 ms. Latest full regression passed 669/669 with exit 0; focused catalog/canvas/index tests passed 21/21; acceptance gates passed 133/133 and 41/41 embedded checks. Electrical coverage remains 213 strictly verified, 1,086 partial and 4,805 unverified; browser interaction evidence is representative, not one placement per catalog record. Raw report: `verification/main-deep-audit-2027-01-02/final-profile-pass/registry-audit-rerun.json`; full suite summary: `verification/main-deep-audit-2027-01-02/final-profile-pass/regression-summary-final.json`.

Promotion review of five source-backed Adafruit board candidates found incomplete PCB terminal-location coverage (4/12, 8/16, 28/34, 6/16 and 5/13 terminals matched); LM339DT still has conflicting evidence. They remain partial. The review is recorded in `verification/main-deep-audit-2027-01-02/final-profile-pass/electrical-profile-promotion-review.json`.

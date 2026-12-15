# Engineering Academy and Circuit Universe handoff

Checkpoint branch: `codex/engineering-academy`

## Scope delivered

The isolated modules provide a reusable, data-driven learning and example-project layer without changing Architect's shared HTML, CSS or Studio interaction code.

### Academy API (`academy.js`)

- `CircuitMindAcademy.lessons` / `academyLessons`: ten progressive domains from fundamentals through firmware debugging.
- `start(id)`: returns objectives, requirements, difficulty and controlled-fault identifiers.
- `hint(id, index)`: returns bounded progressive hints.
- `evaluate(id, circuit, context)`: evaluates the actual shared circuit shape and optional CircuitGuard/Mentor snapshots. It returns passed checks, missing checks, score, progress, explanation and next hint. Unknown or conflicting evidence remains incomplete rather than being treated as safe.
- `progress()` / `reset(id)`: browser-local progression persistence with a safe no-storage fallback.
- `buildExercise(id, universe)`: resolves an exercise to a Universe template when the integration layer supplies the registry.
- The original named `Academy` export and browser global remain compatible with the existing Learn view.

### Circuit Universe API (`circuit-universe.js`)

- Six original editable templates cover beginner, intermediate and advanced electronics, embedded, safety, robotics and power projects.
- `search(query, filters)`, `get(id)`, `list()`, `stats()` and `validateTemplate(template)` provide bounded discovery and integrity checks.
- `open(id, {name})` returns a deep-copied project/circuit with provenance. Mutating a student copy cannot mutate the original template.
- `assess(id, circuit, context)` keeps controlled faults and CircuitGuard findings explicit; it never certifies a circuit from placement alone.
- Each template carries objectives, components, physical wiring notes, calculations, expected behavior, simulation support/limitations, firmware guidance, common mistakes, applications, source and verification status.

## Integration contract for the active Architect UI

The current Architect layout remains untouched. `academy.js` now lazy-loads `/circuit-universe.js` (in the closed server allowlist) and mounts the searchable browser inside the existing Learn/Academy card. Selecting “Open independent copy in Circuit Studio” appends a deep-copied project to the existing `cmWorkspace` serializer, preserves prior projects, selects the new project and reloads the existing Studio. A future visual redesign may move this browser into a dedicated rail without changing its API. Mentor remains available through its existing UI-independent adapter; use its `troubleshooting`, `architectureProposal` and `approvedActions` interfaces for contextual explanations and approved changes.

The existing Learn card consumes `start`, `hint` and `evaluate` because the public lesson fields and `Academy` global are preserved. No new simulation or electrical assumptions are introduced.

## Verification

- `node --test` with the existing main-checkout dependency path: **262 passed, 0 failed**.
- New coverage: ten lesson domains, progressive hints, topology assessment, CircuitGuard fault evidence, template validation, search/filtering, difficulty balance, independent project copies, persistence-safe APIs and explicit simulation limitations.
- The integrated Learn evaluation now passes live `currentAudit()` findings plus real Mentor and Smart Hardware Advisor snapshots into `Academy.evaluate`; `academy-integration.test.js` exercises the actual local engines and the Studio delegation path.
- Handler-routed Chromium verifies the actual Learn surface, six searchable cards, filtering, preview and independent project persistence in `browser-academy-universe.json`. Direct localhost socket navigation remains separately blocked.

## Known limitations

- Templates intentionally use teaching calculations and provisional component records where an exact physical variant is not bundled. They direct users to select an exact registry variant before fabrication.
- No template claims a nonlinear motor, battery-charger or digital-bus simulation when a validated model is unavailable.
- The browser is intentionally mounted inside the existing Academy card rather than changing shared Architect layout files. A future visual relocation is optional and can consume the stable module API.



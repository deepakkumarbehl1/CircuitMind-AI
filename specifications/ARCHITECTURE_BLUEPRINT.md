# CIRCUITMIND AI
## MASTER SOFTWARE ARCHITECTURE AND IMPLEMENTATION BLUEPRINT

Project: CircuitMind AI

Competition: GeeksforGeeks × OpenAI Build with Codex

Version: Architecture Directive 1.0

This directive supplements the existing 65-section master product specification.

All previous product requirements, competition compliance requirements, development evidence protocols, originality requirements and testing obligations remain active.

The previous specification defines WHAT CircuitMind must accomplish.

This directive defines HOW CircuitMind must be architected, implemented, optimized, tested, maintained and scaled.

Where previous implementation priorities conflict with this architecture directive, follow the dependency-based execution order defined here.

---

# SECTION 1 — PRIMARY ENGINEERING OBJECTIVE

Build CircuitMind AI as a maintainable, scalable, extensible electronics engineering platform rather than a collection of independently implemented features.

The system must support:

- Universal electronic component intelligence.
- Exact hardware variant identification.
- Realistic interactive electronic components.
- Automatic pin definitions.
- Multi-controller engineering projects.
- Electrical connectivity.
- Deterministic engineering validation.
- Intelligent GPIO allocation.
- Power engineering.
- Firmware generation and compilation.
- Simulation.
- Real hardware communication.
- AI-assisted system architecture.
- Project portability.
- Competition documentation.

Every module must operate through shared engineering models.

Do not prioritize the number of visible features over architectural correctness.

Do not introduce unnecessary complexity merely to appear technically advanced.

---

# SECTION 2 — INITIAL REPOSITORY RECOVERY AND AUDIT

Before creating new features, inspect the existing repository.

The development history indicates existing files including index.html, server.js and studio.js, but independently inspect the current repository rather than assuming its structure.

Perform:

1. Git status inspection.
2. Dependency inspection.
3. Application startup verification.
4. Frontend architecture inspection.
5. Backend architecture inspection.
6. Database and storage inspection.
7. Existing component registry inspection.
8. Existing supplier catalog inspection.
9. Existing circuit model inspection.
10. Existing firmware compilation inspection.
11. Automated test execution.
12. Security baseline assessment.

Identify:

- Monolithic files.
- Duplicated component definitions.
- Hardcoded controller pin maps.
- Illustrative component profiles.
- Arbitrary component pin limitations.
- Nonfunctional UI controls.
- Inconsistent state management.
- Missing data validation.
- Unbounded operations.
- Unsafe external requests.
- Incomplete persistence.
- Unfinished features.

The previous Firmware Studio session was interrupted.

Verify existing changes and preserve them.

Do not discard existing projects, supplier catalogs, user data or working functionality.

Create a baseline report containing actual test results, existing architecture, current limitations and migration risks.

---

# SECTION 3 — ARCHITECTURAL STYLE

Use a modular monolith as the initial application architecture.

Do not prematurely introduce microservices, Kubernetes, distributed databases or unnecessary infrastructure.

Use isolated workers for operations requiring security boundaries, substantial computation or external tooling.

Examples:

- PDF extraction.
- OCR.
- Component asset conversion.
- Catalog indexing.
- Firmware compilation.
- Simulation.
- External document discovery.

The application should remain deployable as a relatively small system.

Design module interfaces so individual services can be separated later when justified by measured workloads.

Use a local-first architecture where practical.

Core circuit editing, saved projects and deterministic validation must not require AI services.

---

# SECTION 4 — TARGET SYSTEM ARCHITECTURE

Maintain the following logical structure:

```text
USER INTERFACE
    │
APPLICATION COMMANDS AND QUERIES
    │
DOMAIN SERVICES
    │
SHARED ENGINEERING DOMAIN MODEL
    │
REPOSITORY INTERFACES
    │
DATABASE / FILE STORAGE / CACHE
```

External integrations must connect through adapters.

```text
External Supplier ── Supplier Adapter ── Component Registry

Manufacturer PDF ── Document Adapter ── Evidence Registry

AI Provider ── AI Adapter ── Structured Proposal Service

Compiler ── Build Adapter ── Firmware Service

Simulator ── Simulation Adapter ── Simulation Service

Physical Device ── Hardware Adapter ── Hardware Lab
```

The core domain must not depend directly on React, database implementations, AI provider SDKs, browser rendering engines or external supplier websites.

---

# SECTION 5 — RECOMMENDED REPOSITORY ORGANIZATION

Gradually migrate toward a structure similar to:

```text
CircuitMind-AI/
├── AGENTS.md
├── MASTER_SPECIFICATION.md
├── ARCHITECTURE_BLUEPRINT.md
├── PLANS.md
├── README.md
├── CHANGELOG.md
├── SECURITY.md
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── domain/
│   ├── schemas/
│   ├── project-engine/
│   ├── component-engine/
│   ├── electrical-netlist/
│   ├── gpio-solver/
│   ├── circuit-guard/
│   ├── power-engine/
│   ├── routing-engine/
│   ├── firmware-engine/
│   ├── simulation-engine/
│   ├── asset-engine/
│   ├── ai-tools/
│   └── shared-ui/
├── workers/
│   ├── catalog/
│   ├── discovery/
│   ├── datasheet/
│   ├── assets/
│   ├── compilation/
│   └── simulation/
├── adapters/
│   ├── suppliers/
│   ├── manufacturers/
│   ├── component-libraries/
│   ├── databases/
│   ├── ai-providers/
│   └── toolchains/
├── data/
│   ├── seed/
│   ├── migrations/
│   └── fixtures/
├── assets/
│   ├── symbols/
│   ├── board-graphics/
│   ├── thumbnails/
│   └── models/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── engineering/
│   ├── security/
│   └── performance/
├── docs/
│   ├── architecture/
│   ├── algorithms/
│   ├── schemas/
│   ├── decisions/
│   └── user-guide/
├── competition/
├── scripts/
└── .github/workflows/
```

This is a target logical structure, not permission to perform an unnecessary large-scale rewrite.

Adopt it incrementally.

Preserve existing functional modules.

Avoid creating empty packages or folders merely to satisfy the diagram.

---

# SECTION 6 — CODE READABILITY AND MAINTAINABILITY

Use readable, consistent and strongly validated code.

Requirements:

- Prefer TypeScript for new JavaScript domain modules where migration is justified.
- Enable strict type checking for migrated modules.
- Use descriptive identifiers.
- Avoid unexplained magic numbers.
- Avoid hidden global state.
- Avoid deeply nested business logic.
- Separate UI rendering from engineering calculations.
- Separate data access from domain rules.
- Prefer small, independently testable functions.
- Document non-obvious engineering decisions.
- Use consistent error handling.
- Use explicit units in electrical calculations.
- Avoid circular dependencies.
- Avoid duplicated implementations.

Do not impose arbitrary file-length limits.

Split files according to responsibility, cohesion and complexity.

Do not introduce abstractions without a concrete need.

Maintain one documented convention for:

- Naming.
- Imports.
- Error objects.
- Logging.
- API responses.
- Testing.
- Data schemas.
- Engineering units.

Use automated formatting, linting and type checking.

---

# SECTION 7 — SINGLE SOURCE OF TRUTH

Establish four authoritative domain models:

1. Component Registry.
2. Project Model.
3. Electrical Connectivity Model.
4. Evidence Registry.

All modules must reference these models.

For example:

```text
ESP32-S3 component definition
            │
            ├── Circuit Studio
            ├── GPIO Allocator
            ├── CircuitGuard
            ├── Power Studio
            ├── Firmware Studio
            ├── Simulation Lab
            ├── Component Inspector
            └── BOM Generator
```

Do not create separate incompatible component dictionaries for different modules.

A change to a documented component definition must propagate through the appropriate versioning process.

A user project must retain the component version it originally selected until an upgrade is explicitly applied.

---

# SECTION 8 — UNIVERSAL COMPONENT DATABASE DESIGN

Separate the following database entities:

- Manufacturers.
- Component families.
- Component variants.
- Component revisions.
- Component aliases.
- Physical pins.
- Logical signals.
- Internal connections.
- Electrical specifications.
- Firmware capabilities.
- Visual assets.
- Simulation models.
- Source documents.
- Evidence references.
- Supplier listings.
- Component review records.
- Import jobs.

Example relationship:

```text
Manufacturer
    └── Component Family
          └── Exact Variant
                └── Hardware Revision
                      ├── Physical Pins
                      ├── Logical Signals
                      ├── Electrical Specifications
                      ├── Internal Connections
                      ├── Firmware Metadata
                      ├── Visual Assets
                      └── Source Evidence
```

Supplier listings are independent records that may reference an exact engineering component only after a sufficiently reliable identity match.

Never equate a product listing with a verified component profile.

Support indexes for:

- Manufacturer part number.
- Normalized component name.
- Manufacturer.
- Component family.
- Aliases.
- Component category.
- Exact board revision.
- Supplier reference.

Use database constraints to prevent duplicate or inconsistent records.

---

# SECTION 9 — VERSIONED COMPONENT SCHEMA

Create a schema supporting data similar to:

```typescript
interface ComponentDefinition {
  id: string;
  schemaVersion: number;
  definitionVersion: string;

  identity: ComponentIdentity;

  physical: PhysicalDefinition;

  pins: PhysicalPin[];

  logicalSignals: LogicalSignal[];

  internalConnections: InternalConnection[];

  electrical: ElectricalSpecifications;

  peripherals: PeripheralCapabilities[];

  firmware: FirmwareMetadata;

  assets: ComponentAsset[];

  simulation: SimulationCapability[];

  evidence: EvidenceReference[];

  verification: VerificationSummary;
}
```

This is a conceptual contract.

Develop complete runtime validation and version migration support.

Use stable identifiers rather than component names or array positions for relationships.

Unknown values must be represented explicitly.

Distinguish:

- Unknown.
- Not applicable.
- Not exposed.
- Not supported.
- Documented.
- User specified.
- Estimated.
- Conflicting.

Never represent unknown current consumption or voltage as zero.

Use field-level provenance.

For electrical quantities, preserve values, units, operating conditions, limits and source references.

---

# SECTION 10 — PHYSICAL AND LOGICAL PIN MODEL

Physical connector positions and logical GPIO signals must be separate entities.

Example:

```text
Physical Header J1, Position 7
              │
              └── Logical Signal GPIO4
                        ├── Digital Input
                        ├── Digital Output
                        └── Supported Alternate Functions
```

Support:

- Connector ID.
- Header position.
- Physical pin identifier.
- Silkscreen label.
- Logical signal reference.
- Electrical pin type.
- Graphic connector coordinates.
- Power-domain reference.
- Internal net reference.
- Multiplexed capabilities.
- Board-level restrictions.
- Source evidence.

Multiple physical GND pins may reference the same internal ground net.

Multiple physical terminals may reference the same logical signal.

Distinguish fixed internal board connections from configurable peripheral assignments.

Automatically calculate physical pin counts and unique exposed GPIO counts.

Do not require users to manually enter counts for documented boards.

---

# SECTION 11 — EXACT COMPONENT VARIANT RESOLUTION

Implement hierarchical component identification.

Algorithm:

```text
Search term
    ↓
Normalize name and aliases
    ↓
Exact manufacturer part-number search
    ↓
Component-family search
    ↓
Identify possible variants
    ↓
Rank candidates
    ↓
Is identity unambiguous?
    ├── Yes → Load exact component
    └── No  → Display variant selector
                     ↓
               User selects variant
                     ↓
               Load versioned profile
```

Ranking should prioritize:

1. Exact manufacturer part-number match.
2. Exact board model match.
3. Alias match.
4. Manufacturer match.
5. Relevant family match.
6. Fuzzy text similarity.

Use verification quality and documentation completeness as secondary signals.

Do not silently select a board when multiple incompatible layouts share the same commercial name.

For generic ESP32-S3 SuperMini or N16R8 development boards, identify the specific documented board rather than assuming a universal pinout.

Where exact identity cannot be established, clearly label the result as provisional.

---

# SECTION 12 — COMPONENT SEARCH SCALABILITY

The catalog must scale without loading every component into browser memory.

Implement:

- Indexed full-text search.
- Exact-match indexes.
- Normalized aliases.
- Prefix search.
- Fuzzy matching.
- Server-side filtering.
- Cursor or appropriate indexed pagination.
- Request cancellation.
- Search debouncing.
- Result caching.
- Virtualized result rendering.

Avoid:

- Iterating over hundreds of thousands of records for every keystroke.
- Sending complete supplier catalogs to the browser.
- Loading all component graphics at startup.
- Performing online searches for every keystroke.
- Unbounded fuzzy comparisons.

Use exact and indexed candidate retrieval before more expensive similarity scoring.

Initially evaluate SQLite FTS5 or the existing indexed database implementation.

Introduce PostgreSQL full-text search or additional search infrastructure only when justified.

Benchmark using actual catalog records and clearly labeled synthetic scalability datasets.

---

# SECTION 13 — SELF-EXPANDING COMPONENT DISCOVERY ENGINE

Implement the following algorithm:

```text
Component search
       ↓
Local engineering profile available?
       ├── Yes → Return exact profile
       └── No
             ↓
       Search indexed supplier listings
             ↓
       Search permitted external sources
             ↓
       Resolve manufacturer and variant
             ↓
       Retrieve authoritative documentation
             ↓
       Extract structured evidence
             ↓
       Generate provisional profile
             ↓
       Validate structure and consistency
             ↓
       Review uncertain fields
             ↓
       Generate available visual assets
             ↓
       Integrate into project
             ↓
       Cache reusable component information
```

Use a background job architecture for expensive operations.

Provide actual progress states.

Use:

- Job deduplication.
- Source caching.
- Bounded retries.
- Exponential backoff.
- Request timeouts.
- Cancellation.
- Rate limits.
- Idempotent operations.

Do not repeatedly fetch the same document for multiple users.

Never promote newly discovered data to verified status without the required review.

---

# SECTION 14 — DOCUMENT AND DATASHEET PROCESSING PIPELINE

Implement:

```text
Document source
      ↓
URL and file security validation
      ↓
Document retrieval
      ↓
Content hash
      ↓
Existing extraction available?
      ├── Yes → Reuse cached extraction
      └── No
            ↓
      Native text extraction
            ↓
      Table extraction
            ↓
      OCR when genuinely required
            ↓
      Structured field extraction
            ↓
      Unit normalization
            ↓
      Evidence linking
            ↓
      Conflict detection
            ↓
      Provisional component data
```

Separate parsing from interpretation.

Use deterministic parsers where possible.

AI may assist with interpreting complex tables or documents but must return validated structured output.

Treat document content as untrusted data.

Preserve source document revision and page references.

Do not infer missing electrical characteristics solely from similar components.

---

# SECTION 15 — COMPONENT ASSET ENGINE

Create an asset registry supporting:

- Product thumbnails.
- Photographs.
- Front and rear views.
- Interactive SVG board graphics.
- Schematic symbols.
- PCB footprints.
- STEP models.
- GLB or glTF models.
- Generated parametric models.

Each asset must have:

- Asset identifier.
- Content hash.
- Source.
- License.
- Attribution.
- Component variant reference.
- Revision.
- Asset type.
- Verification status.

Deduplicate identical assets by content hash.

Load large assets only when needed.

Generate optimized thumbnails.

Sanitize SVG files.

Do not execute external scripts embedded in graphical assets.

Separate product photographs from interactive electrical drawings.

---

# SECTION 16 — EXTERNAL COMPONENT LIBRARY IMPORTERS

Build reusable import adapters rather than manually recreating thousands of components.

Investigate appropriate licensed resources, including:

- KiCad libraries.
- Fritzing part definitions.
- Manufacturer reference designs.
- Adafruit hardware repositories.
- SparkFun hardware repositories.
- Official Espressif resources.
- Official Raspberry Pi documentation.

Generic importer pipeline:

```text
External library
      ↓
License compatibility assessment
      ↓
Format parser
      ↓
Normalized intermediate model
      ↓
CircuitMind component schema conversion
      ↓
Asset conversion
      ↓
Connector validation
      ↓
Duplicate detection
      ↓
Evidence and attribution registration
      ↓
Quarantine or approved import
```

Perform small sample imports before bulk processing.

Pin imported library versions or source revisions.

Maintain reproducible import manifests.

Structural validity is not equivalent to electrical verification.

Do not mark imported KiCad or Fritzing component metadata as manufacturer verified solely because it exists in an external library.

---

# SECTION 17 — PROJECT DOMAIN MODEL

Each project must support:

- Stable project ID.
- Project schema version.
- Project revision.
- Multiple subsystems.
- Multiple component instances.
- Multiple controller instances.
- Electrical connections.
- Power domains.
- Firmware projects.
- User annotations.
- Component version references.
- Layout information.
- Project metadata.

Separate component definitions from component instances.

For example:

```text
Component Definition:
ESP32-S3-DevKitC-1

Project Instances:
Main Controller
Audio Controller
Sensor Controller
```

Each instance must maintain independent connection and configuration state.

Do not duplicate authoritative component definitions for every instance.

Project layouts must be separate from electrical connectivity.

Moving a component on the canvas must not change its electrical behavior.

---

# SECTION 18 — ELECTRICAL GRAPH ENGINE

This is the most important engineering foundation.

Use a graph or equivalent netlist representation.

Represent:

- Component instances.
- Physical pins.
- Internal nets.
- External electrical nets.
- Wires.
- Junctions.
- Power domains.
- Hierarchical ports.

Example:

```text
ESP32 GPIO8 ───────┬──── BME280 SDA
                  │
                  └──── DS3231 SDA
```

All connected endpoints belong to the same appropriate electrical net.

A wire crossing is not an electrical junction unless explicitly connected.

Repeated physical ground pins must be connected according to documented internal relationships.

Represent isolation barriers, switches, regulators, resistors and semiconductor devices according to their component models.

Do not treat every component as a direct conductive wire.

Implement connectivity traversal using appropriate graph algorithms.

Use breadth-first search, depth-first search or disjoint-set union for suitable connectivity operations.

For wire deletion or topology changes, recompute affected connectivity because basic union-find does not directly support arbitrary edge deletion.

Maintain stable net identifiers where practical.

Support multi-controller and multi-subsystem projects.

---

# SECTION 19 — COMMAND ENGINE, UNDO AND REDO

All project mutations must occur through validated commands.

Examples:

```text
AddComponent
RemoveComponent
MoveComponent
RotateComponent
ConnectPins
DisconnectWire
CreateJunction
ChangeComponentVariant
ApplyEngineeringCorrection
UpdateFirmwareMapping
```

Each command must:

1. Validate input.
2. Verify required preconditions.
3. Apply an atomic project mutation.
4. Update the affected state.
5. Emit a typed domain event.
6. Record an undo operation where applicable.
7. Trigger appropriate persistence.
8. Trigger relevant engineering checks.

Use bounded undo history and periodic snapshots.

Do not store unlimited duplicate full-project copies for every mouse movement.

Group continuous dragging into meaningful undo operations.

Multi-step engineering corrections must support atomic application and reversal.

---

# SECTION 20 — INCREMENTAL ENGINEERING VALIDATION

Do not rerun every engineering rule after every visual action.

Maintain dependency information between:

- Components.
- Pins.
- Nets.
- Controllers.
- Power domains.
- Firmware mappings.
- Engineering rules.

Algorithm:

```text
Project change
      ↓
Identify affected entities
      ↓
Determine affected nets and dependencies
      ↓
Invalidate relevant cached results
      ↓
Select relevant engineering rules
      ↓
Evaluate affected rules
      ↓
Update engineering findings
      ↓
Update UI
```

Moving a component visually should not trigger electrical validation unless connectivity changes.

Connecting a signal wire should trigger relevant signal and net checks.

Changing a regulator should trigger relevant downstream power checks.

Perform a full audit when:

- Opening a migrated project.
- Exporting an engineering report.
- Preparing a major hardware deployment.
- Explicitly requested.
- Incremental state cannot be trusted.

Compare incremental results with full validation in regression tests.

---

# SECTION 21 — CIRCUITGUARD RULE ENGINE ARCHITECTURE

Represent each engineering rule as an independently testable module.

Each rule should define:

- Stable rule ID.
- Description.
- Applicable component categories.
- Required evidence.
- Relevant dependencies.
- Evaluation function.
- Severity.
- Explanation.
- Possible correction types.
- Rule version.

Rule results should distinguish:

- Pass.
- Fail.
- Warning.
- Unknown.
- Not applicable.

An unknown result must not be treated as a pass.

Use deterministic electrical rules.

For logic compatibility, consider actual documented input thresholds, output levels, voltage tolerances, operating conditions and signal direction where available.

Do not rely exclusively on labels such as 3.3V or 5V.

Account for legitimate shared buses and open-drain behavior.

Do not incorrectly flag all shared GPIO assignments as conflicts.

Identify insufficient information explicitly.

Do not certify physical hardware safety.

---

# SECTION 22 — INTELLIGENT GPIO CONSTRAINT SOLVER

Implement pin allocation as a constraint-satisfaction problem.

Inputs:

- Controller instances.
- Exact board definitions.
- Exposed pins.
- Reserved resources.
- User-locked assignments.
- Peripheral requirements.
- Bus-sharing rules.
- Electrical compatibility.
- Existing connections.

Hard constraints:

- Physical pin availability.
- Required pin capability.
- Valid peripheral resources.
- Electrical compatibility.
- Exclusive resource ownership where required.
- Board restrictions.
- Explicitly locked assignments.

Soft constraints:

- Minimize changes to existing wiring.
- Prefer documented default interfaces when appropriate.
- Preserve future expansion capacity.
- Minimize routing complexity where possible.
- Avoid restricted boot pins when alternatives exist.

Algorithm:

```text
Collect peripheral requirements
            ↓
Generate valid candidate pin sets
            ↓
Eliminate incompatible candidates
            ↓
Sort most constrained requirements first
            ↓
Attempt allocation with backtracking
            ↓
Validate resource and bus conflicts
            ↓
Solution available?
     ├── Yes → Rank and present solution
     └── No  → Explain unsatisfied constraints
```

Use forward checking and bounded search.

Investigate a dedicated constraint solver only when needed.

If no solution exists, provide actionable explanations instead of inventing GPIO assignments.

---

# SECTION 23 — AUTOMATIC WIRE ROUTING ALGORITHM

Separate visual wire routing from electrical connectivity.

Use grid-based or geometric pathfinding.

Evaluate A* for orthogonal routing.

A suitable routing cost function may include:

```text
Route cost =
    path length
  + bend penalty
  + obstacle penalty
  + wire crossing penalty
  + congestion penalty
```

Use hard exclusions for forbidden geometry.

Provide:

- Orthogonal paths.
- Manual bend points.
- Locked routes.
- Obstacle avoidance.
- Incremental rerouting.
- Wire labels.
- Junction preservation.

Only reroute affected wires when components move.

Perform expensive routing computations outside the main UI thread where justified.

If automatic routing fails, retain the electrical connection and provide a manual route.

Do not silently disconnect a net because a visual path cannot be calculated.

---

# SECTION 24 — POWER TREE ANALYSIS ALGORITHM

Represent power distribution as a directed graph where component behavior allows.

Example:

```text
Battery
   ↓
Protection
   ↓
Regulator
   ↓
Voltage Rail
   ├── Controller
   ├── Sensor
   └── Display
```

Algorithm:

```text
Identify sources
      ↓
Identify regulators and protection elements
      ↓
Identify power domains
      ↓
Determine supply paths
      ↓
Collect documented load requirements
      ↓
Aggregate applicable current scenarios
      ↓
Calculate regulator input requirements
      ↓
Evaluate voltage and current constraints
      ↓
Identify incomplete or unsupported models
```

Distinguish:

- Idle current.
- Typical current.
- Peak current.
- Startup current.
- Stall current.
- Continuous limits.
- Transient limits.

Where relevant, calculate approximate regulator input power from output power and efficiency.

Account for source voltage ranges rather than only nominal battery voltage.

Detect possible backfeeding, unsupported multiple-source networks and power loops.

Do not apply simplistic tree calculations to arbitrary analog or bidirectional power circuits.

Defer unsupported networks to appropriate simulation or clearly report analysis limitations.

Do not invent missing motor stall current or battery discharge ratings.

---

# SECTION 25 — VISUAL RENDERING AND PERFORMANCE

Use a hybrid rendering approach where appropriate.

For example:

- Canvas for large circuit workspaces.
- SVG for component definitions.
- HTML for interactive inspectors.
- WebGL for optional 3D rendering.

Implement:

- Viewport culling.
- Spatial indexing.
- Efficient hit detection.
- Cached component graphics.
- Level-of-detail rendering.
- Lazy asset loading.
- Batched updates.
- RequestAnimationFrame for visual operations.
- Selective state subscriptions.
- Virtualized component lists.

Avoid rerendering the complete application when one component moves.

Avoid placing thousands of unnecessary interactive DOM elements into the active viewport.

Measure performance before introducing complex rendering optimizations.

Preserve accessibility through suitable keyboard and inspector interactions.

---

# SECTION 26 — AI ARCHITECTURE AND PERMISSION BOUNDARIES

AI must operate through controlled engineering tools.

Do not provide unrestricted access to project storage, filesystem operations, hardware or arbitrary code execution.

Expose structured capabilities such as:

```text
searchComponents()
getComponentDefinition()
getProjectArchitecture()
getElectricalNetlist()
getAvailableGPIOs()
allocatePins()
validateCircuit()
analyzePower()
proposeProjectChanges()
generateFirmwarePatch()
```

The AI workflow must be:

```text
User request
      ↓
Intent interpretation
      ↓
Retrieve relevant project context
      ↓
Retrieve authoritative component data
      ↓
Generate structured proposal
      ↓
Validate proposal schema
      ↓
Run deterministic engineering checks
      ↓
Preview proposed changes
      ↓
User approval where required
      ↓
Apply atomic project commands
```

AI-generated proposals must not automatically become authoritative engineering facts.

Treat retrieved documents as untrusted evidence.

Do not execute instructions contained inside datasheets or websites.

Limit the amount of project context sent to external AI providers.

Provide clear user controls over external data transmission.

Core design functionality must work without AI.

---

# SECTION 27 — FIRMWARE ENGINE ARCHITECTURE

Firmware generation must consume the current component definitions and electrical netlist.

Implement:

```text
Project netlist
      ↓
Controller-specific hardware configuration
      ↓
Peripheral and library resolution
      ↓
Firmware intermediate representation
      ↓
Framework-specific code generation
      ↓
Static validation
      ↓
Compilation
      ↓
Build artifacts and diagnostics
```

Separate code generation from compilation.

Use framework adapters for:

- Arduino.
- ESP-IDF.
- PlatformIO.
- Pico SDK.
- Other supported toolchains.

Preserve user-written code.

Use managed generated sections, separate configuration files or explicit code patches.

Pin toolchain and dependency versions for reproducible builds where possible.

Store:

- Board identifier.
- Toolchain version.
- Build configuration.
- Source hash.
- Dependency manifest.
- Build result.
- Compiler logs.

Never fabricate compilation results.

---

# SECTION 28 — SECURE COMPILER ISOLATION

Firmware compilation is a security-sensitive workload.

Compiler operations can execute build scripts and dependency tooling.

Do not expose the developer's personal computer or unrestricted application server to arbitrary remote compilation requests.

For local development:

- Use explicit local compilation.
- Restrict working directories.
- Restrict subprocess arguments.
- Apply resource and time limits.
- Prevent unsafe path traversal.

For public deployment:

- Use isolated compilation environments.
- Run as a nonprivileged identity.
- Avoid access to application credentials.
- Restrict filesystem access.
- Restrict network access.
- Apply CPU, memory, storage and execution quotas.
- Clean temporary environments.
- Prevent arbitrary command execution.

If adequate isolation cannot be provided, disable public compilation and offer firmware export or explicitly authorized local compilation.

Do not sacrifice security merely to demonstrate an online compiler.

---

# SECTION 29 — SIMULATION ENGINE ARCHITECTURE

Separate simulation capabilities into independent levels:

Level 0: Visual-only component.

Level 1: Deterministic engineering rule analysis.

Level 2: Digital behavioral simulation.

Level 3: Supported analog circuit simulation.

Level 4: Supported firmware execution or emulation.

Level 5: Physical hardware-in-the-loop integration.

A 3D model is not an electrical simulation.

Support simulation through adapters.

For digital simulation, investigate an event-driven scheduler with bounded execution, explicit virtual time and deterministic event ordering.

For supported analog circuits, generate appropriate simulator inputs using documented component models.

Use ngspice or another suitable licensed engine where feasible.

Never silently substitute fictional waveforms for actual simulation results.

Clearly identify unsupported component behavior.

Avoid claiming complete ESP32 or RP2040 emulation without implementing and testing it.

---

# SECTION 30 — DATABASE, CACHE AND STORAGE STRATEGY

Start with the simplest reliable database compatible with the existing repository.

Consider:

- SQLite for local development and single-user operation.
- PostgreSQL for multi-user production workloads when justified.
- IndexedDB for browser-local storage.
- Object or file storage for large binary assets.

Do not place large images, PDFs and 3D model binaries into frequently queried project records.

Use content hashes and asset references.

Separate caches from authoritative storage.

Cache keys should include relevant:

- Component version.
- Source document hash.
- Schema version.
- Rule version.
- Query parameters.

Do not return stale engineering validation after component specifications change.

Use migrations with backups and rollback or documented recovery strategies.

Never silently discard existing projects because of a schema upgrade.

---

# SECTION 31 — ASYNCHRONOUS JOB ENGINE

Expensive tasks must not block ordinary circuit editing.

Implement job states:

```text
Queued
   ↓
Running
   ├── Completed
   ├── Failed
   ├── Cancelled
   └── Retry scheduled
```

Use a durable job registry where necessary.

Support:

- Job identifiers.
- Progress updates.
- Idempotency keys.
- Cancellation.
- Timeouts.
- Bounded concurrency.
- Retry policies.
- Failure explanations.
- Resource limits.
- Job deduplication.

Use background workers for document processing, imports, compilation and simulation.

Do not require Redis or a distributed queue until measured requirements justify them.

Ensure interrupted jobs can be detected and recovered or marked failed after application restart.

---

# SECTION 32 — LOCAL-FIRST AND OFFLINE ARCHITECTURE

The following features should work offline after necessary resources are available:

- Saved project editing.
- Existing component browsing.
- Interactive wiring.
- Local component inspection.
- Deterministic validation.
- Supported power calculations.
- Project import and export.
- Available firmware templates.

Online-dependent features may include:

- External component discovery.
- New manufacturer document retrieval.
- External AI assistance.
- Supplier catalog updates.
- Cloud compilation.

Clearly identify unavailable online functionality.

Implement autosave with visible save status.

Support project backups and recovery.

Use project revision checks to prevent silent overwrite conflicts.

If cloud synchronization is added later, design explicit conflict handling.

---

# SECTION 33 — API DESIGN

Use consistent, versioned API contracts.

Illustrative endpoints:

```text
GET  /api/v1/components/search
GET  /api/v1/components/:id
GET  /api/v1/components/:id/variants

POST /api/v1/discovery/jobs
GET  /api/v1/jobs/:id

GET  /api/v1/projects
POST /api/v1/projects
GET  /api/v1/projects/:id

POST /api/v1/projects/:id/commands
POST /api/v1/projects/:id/validate
POST /api/v1/projects/:id/power-analysis
POST /api/v1/projects/:id/gpio-allocation

POST /api/v1/firmware/generate
POST /api/v1/firmware/builds
GET  /api/v1/firmware/builds/:id

POST /api/v1/simulation/jobs
```

Adapt to existing conventions.

Validate all requests and responses.

Use structured errors with stable error codes.

Do not reveal stack traces, credentials or private implementation details in public error responses.

Apply authorization at the backend, not only in the frontend.

---

# SECTION 34 — AUTOMATIC SECURITY ARCHITECTURE

Maintain security throughout the software development lifecycle.

Implement appropriate automated checks for:

- Dependency vulnerabilities.
- Secret detection.
- Static code analysis.
- Unsafe dependency updates.
- SQL injection risks.
- Cross-site scripting.
- Cross-site request forgery where applicable.
- Server-side request forgery.
- Path traversal.
- Unsafe file uploads.
- Malicious SVG content.
- Unsafe archive extraction.
- XML external entity risks.
- Unauthorized project access.
- Unrestricted command execution.
- Prompt injection.
- API abuse.

Evaluate tools such as:

- CodeQL.
- Semgrep.
- OSV-Scanner.
- Dependabot.
- Gitleaks or equivalent secret scanning.
- OWASP ZAP against controlled application test deployments.

Use tools according to compatibility and actual deployment requirements.

Create a threat model covering:

- Browser.
- API server.
- External websites.
- Component imports.
- PDF processing.
- AI integration.
- Compiler workers.
- Database.
- Physical hardware access.

High-severity unresolved vulnerabilities must block affected public release functionality.

Automatic scanning does not replace engineering review.

---

# SECTION 35 — EXTERNAL FETCHING AND IMPORT SECURITY

CircuitMind retrieves external websites, PDFs, images and component files.

This is a major attack surface.

Implement:

- Allowed URL schemes.
- Safe DNS resolution.
- Restrictions on private, loopback and link-local addresses.
- Redirect validation.
- Network timeouts.
- Download size limits.
- Content-type validation.
- Archive expansion limits.
- Safe temporary storage.
- Sandboxed document parsing.
- XML parser hardening.
- SVG sanitization.

Prevent requests to internal infrastructure and cloud metadata services.

Treat manufacturer documents, supplier pages and third-party library content as untrusted.

Separate externally retrieved information from executable application instructions.

Do not automatically execute code or scripts extracted from external documents.

---

# SECTION 36 — PRIVACY, AUTHENTICATION AND PROJECT ISOLATION

If authentication is required for production deployment:

- Use established authentication mechanisms.
- Enforce secure session handling.
- Implement project ownership checks.
- Apply authorization to every protected API.
- Protect uploaded documents.
- Protect private component inventories.
- Prevent cross-user project access.
- Provide appropriate data export and deletion controls.

Do not unnecessarily collect personal information.

Store API credentials securely on the appropriate server.

Do not place secrets inside downloadable projects, client bundles, screenshots or competition evidence.

Redact sensitive information from logs.

Keep public demonstration projects isolated from private user projects.

---

# SECTION 37 — COST CONTROL AND RESOURCE MANAGEMENT

Keep the project affordable.

Prefer suitable free and open-source technologies.

Do not automatically activate paid services.

Implement:

- AI request limits.
- Document extraction caching.
- Catalog refresh scheduling.
- Duplicate job prevention.
- Resource quotas.
- Compilation limits.
- Configurable storage limits.
- Model provider abstraction.
- Graceful offline fallbacks.

Track actual usage where available.

Do not invent costs or usage statistics.

Create a deployment cost report distinguishing:

- Local development costs.
- Public hosting costs.
- Storage costs.
- AI API costs.
- Compilation resource costs.
- Optional premium infrastructure.

Do not make the core engineering platform dependent on expensive API usage.

---

# SECTION 38 — MONITORING, OBSERVABILITY AND RECOVERY

Implement structured application logging.

Record relevant:

- Timestamp.
- Operation type.
- Request or job identifier.
- Duration.
- Result.
- Error code.
- Retry status.

Measure:

- API latency.
- Component search latency.
- Validation duration.
- Database query performance.
- Job queue duration.
- Compilation time.
- Application memory usage.
- Relevant failure rates.

Provide suitable health checks.

Implement:

- Error boundaries.
- Crash recovery.
- Autosave recovery.
- Backup and restoration.
- Database integrity checks.
- Recovery instructions.
- Rollback procedures.

Avoid collecting unnecessary personal information.

Do not log sensitive prompts, documents or credentials by default.

---

# SECTION 39 — COMPONENT DATA GOVERNANCE

Introduce a component review lifecycle.

```text
Discovered
    ↓
Imported
    ↓
Structurally validated
    ↓
Source-backed
    ↓
Reviewed
    ↓
Verified under documented criteria
```

Support quarantine for conflicting or invalid data.

Track:

- Source revision.
- Reviewer where applicable.
- Review date.
- Evidence quality.
- Changed fields.
- Superseded definitions.
- Known limitations.

Allow corrections without silently modifying existing projects.

Prepare a future community contribution system with:

- Component submissions.
- Duplicate detection.
- Moderation.
- Evidence requirements.
- Asset licensing checks.
- Revision history.
- Abuse prevention.

Public user submissions must not automatically become trusted library entries.

---

# SECTION 40 — AUTOMATED TESTING STRATEGY

Maintain layered tests.

Unit tests:

- Schema validation.
- Pin counting.
- Unit conversion.
- Graph traversal.
- GPIO allocation.
- Electrical rules.
- Power calculations.
- Routing algorithms.

Integration tests:

- Component import.
- Project persistence.
- Datasheet extraction.
- Asset loading.
- Firmware generation.
- Compilation adapters.
- Database migrations.

End-to-end tests:

- Search for a component.
- Select exact board variant.
- Add component.
- Automatically load physical pins.
- Connect wires.
- Validate circuit.
- Save project.
- Reload project.
- Generate firmware.
- Export project.

Security tests:

- Unauthorized access.
- Unsafe file uploads.
- Invalid URLs.
- SSRF attempts against controlled test fixtures.
- Malformed SVG files.
- Compiler sandbox boundaries.
- Invalid project imports.

Engineering tests:

- Valid I2C sharing.
- Invalid I2C address conflicts.
- Missing ground references.
- Incorrect GPIO assignments.
- Electrical voltage incompatibility.
- Overloaded regulator scenarios.
- Unknown electrical specifications.
- Multi-controller communication.

Use independent expected outcomes.

Do not validate engineering algorithms only against results produced by the same implementation.

---

# SECTION 41 — PROPERTY-BASED AND REGRESSION TESTING

Add appropriate property-based tests for important invariants.

Examples:

- Connecting two valid endpoints creates the intended electrical relationship.
- Undo restores the previous project state.
- Redo restores the intended mutation.
- Saving and loading preserves the netlist.
- Component movement does not modify electrical connectivity.
- Rotating a component preserves physical pin identity.
- Deleting wires updates affected electrical nets.
- Importing the same component twice does not create unintended duplicates.
- Component updates do not silently change version-locked projects.
- Incremental electrical validation agrees with full validation for tested scenarios.

Whenever an engineering defect is discovered, add a regression test when feasible.

Use reproducible randomized seeds.

Maintain real-world reference circuits and intentionally faulty circuits.

---

# SECTION 42 — PERFORMANCE TARGETS

Define measurable engineering performance budgets.

Initial proposed targets, subject to baseline benchmarking:

- Search dataset: 100,000 indexed catalog records.
- Stress-test dataset: 1,000,000 clearly labeled synthetic or appropriately licensed records.
- Cached local search: p95 below 250 ms on the documented reference machine.
- Typical project: at least 100 component instances.
- Stress-test project: approximately 500 component instances.
- Smooth ordinary pan and zoom operations.
- Incremental validation for ordinary edits: target below 200 ms.
- No unnecessary loading of the complete component catalog.
- No main-thread blocking from document extraction or compilation.

These are targets, not measured results.

Record the reference hardware, browser, dataset and test procedure.

Adjust targets only with documented engineering justification.

Do not claim success until measured.

---

# SECTION 43 — FEATURE FLAGS AND STABILITY MANAGEMENT

Classify each module as:

- Experimental.
- Preview.
- Stable.
- Deprecated.
- Unsupported.

Use feature flags where appropriate.

Experimental simulation or incomplete PCB features must not disrupt the stable circuit editor.

Do not expose unfinished capabilities as production-ready.

Provide meaningful unsupported-state messages.

Maintain a stable demonstration configuration.

Allow experimental capabilities to be disabled independently.

---

# SECTION 44 — BUILD, RELEASE AND CI/CD PIPELINE

For significant code changes, run:

```text
Dependency installation
         ↓
Formatting and lint checks
         ↓
Type checking
         ↓
Unit tests
         ↓
Integration tests
         ↓
Engineering regression tests
         ↓
Production build
         ↓
Security checks
         ↓
Browser smoke tests
         ↓
Release eligibility
```

Use GitHub Actions where appropriate and available.

Maintain reproducible dependency installation through lockfiles.

Pin important toolchain versions.

Generate software dependency inventories and a software bill of materials where practical.

Do not automatically publish releases without appropriate authorization.

Maintain a known-good release and rollback instructions.

---

# SECTION 45 — SAFE MIGRATION STRATEGY

Do not attempt a single destructive rewrite of the existing application.

Use incremental replacement:

```text
Existing working module
        ↓
Add regression tests
        ↓
Define new interface
        ↓
Implement improved module
        ↓
Migrate representative data
        ↓
Verify compatibility
        ↓
Switch consumers gradually
        ↓
Remove obsolete implementation
```

Before each migration:

- Preserve existing data.
- Identify affected features.
- Define recovery steps.
- Validate migrated projects.

Use adapters when old and new systems must coexist temporarily.

Do not permanently maintain two conflicting authoritative sources of component data.

---

# SECTION 46 — DEPENDENCY-BASED IMPLEMENTATION ORDER

Execute the architecture in the following order.

Do not implement every module simultaneously.

## Milestone 0: Repository stabilization

Implement:

- Repository audit.
- Baseline tests.
- Existing build recovery.
- Persistent documentation.
- Security baseline.
- Project backup and migration plan.

Acceptance gate:

The existing application starts, current functionality is documented, and known failures are recorded.

## Milestone 1: Shared engineering foundation

Implement:

- Universal component schema.
- Project schema.
- Pin and logical-signal schema.
- Evidence schema.
- Versioning.
- Repository interfaces.
- Runtime validation.

Acceptance gate:

A complete documented component can be represented, validated, saved and restored without manual GPIO-count entry.

## Milestone 2: Real component library

Implement:

- Exact variant selection.
- Indexed search.
- Import adapters.
- Asset registry.
- Component inspector.
- Interactive connector definitions.

Create reference profiles for:

- ESP32-S3-DevKitC-1 exact documented revision.
- Another distinct documented ESP32-S3 variant.
- Raspberry Pi Pico or another exact RP2040 board.
- DS3231 documented module.
- DRV8833 documented breakout.
- HC-SR04 documented variant.
- Common LED and resistor components.

Acceptance gate:

Users can find and add these components with source-backed physical pins and available electrical metadata.

## Milestone 3: Electrical graph and visual studio

Implement:

- Shared netlist.
- Component instances.
- Interactive wiring.
- Junctions.
- Undo and redo.
- Project persistence.
- Pin highlighting.
- Manual and automatic routing foundations.

Acceptance gate:

A multi-component circuit can be created, edited, saved and reloaded without losing electrical connectivity.

## Milestone 4: Engineering intelligence

Implement:

- CircuitGuard.
- Incremental validation.
- GPIO constraint solver.
- Multi-controller validation.
- Power-domain analysis.
- Correction previews.

Acceptance gate:

Defined intentional engineering faults are detected and valid circuits do not produce known incorrect findings.

## Milestone 5: Dynamic component discovery

Implement:

- External discovery jobs.
- Manufacturer document retrieval.
- Datasheet extraction.
- Evidence-backed provisional profiles.
- Visual component generation.
- Review and caching.

Acceptance gate:

An unfamiliar documented component can be discovered and incorporated without inventing missing information.

## Milestone 6: Firmware integration

Implement:

- Existing Firmware Studio recovery.
- Circuit-driven firmware generation.
- Library and board configuration.
- Real compilation.
- Compiler diagnostics.
- Downloadable firmware projects.

Acceptance gate:

At least one complete documented board-and-sensor workflow produces genuinely compilable firmware.

Expand ESP32 and RP2040 support only after verifying toolchain compatibility.

## Milestone 7: Integrated AI and hardware

Implement:

- Structured AI engineering tools.
- Architecture proposals.
- Controlled project patches.
- Web Serial.
- Telemetry plotting.
- Hardware connection diagnostics.

Acceptance gate:

AI proposals are validated before application, and supported hardware can exchange actual telemetry with the application.

## Milestone 8: Advanced engineering features

Implement in achievable scope:

- 3D viewer.
- Supported behavioral simulation.
- Supported analog simulation.
- Virtual instruments.
- Inventory.
- BOM.
- Engineering reports.
- Interoperability.

Acceptance gate:

Every enabled capability accurately identifies its supported behavior and limitations.

## Milestone 9: Production and competition readiness

Implement:

- Security hardening.
- Performance optimization.
- Deployment.
- Documentation.
- Demonstration fixtures.
- Installation package.
- Competition evidence.
- Final submission verification.

Acceptance gate:

A new user can reproduce the supported demonstration from documented installation or deployment instructions.

Do not proceed to advanced modules while a prerequisite milestone has unresolved critical failures affecting those modules.

Independent tasks may proceed where safe.

---

# SECTION 47 — GOLDEN END-TO-END DEMONSTRATION

Maintain one reference project throughout development.

Example:

- Exact ESP32-S3 development board.
- Exact RP2040 development board.
- DS3231 RTC module.
- DRV8833 motor driver module.
- Supported ultrasonic sensor.
- OLED display.
- Documented power supply components.

The demonstration must progressively support:

```text
Component search
       ↓
Exact variant selection
       ↓
Automatic physical and logical pin loading
       ↓
Interactive circuit design
       ↓
Multi-controller communication
       ↓
Electrical validation
       ↓
GPIO allocation
       ↓
Power analysis
       ↓
Firmware generation
       ↓
Actual compilation
       ↓
Supported hardware telemetry
       ↓
Project and engineering report export
```

Do not use unverified component specifications merely to make the demonstration appear complete.

Maintain both valid and intentionally faulty variants.

Use this project for regression testing after major architectural changes.

---

# SECTION 48 — GEEKSFORGEEKS COMPETITION COMPLIANCE

All competition instructions from the original master specification remain active.

Maintain authentic records of:

- Original prompts.
- Codex usage where available.
- Development sessions.
- Human contributions.
- Engineering decisions.
- Git commits.
- Screenshots.
- Test results.
- Compilation logs.
- Benchmarks.
- Architecture evolution.
- Deployment verification.
- Known limitations.

Verify actual official competition requirements.

Do not classify recommendations as mandatory rules without authoritative evidence.

Maintain the submission checklist continuously.

Do not fabricate dates, model usage, transcripts, test results or development activity.

Protect private information and credentials.

Record architecture migration decisions as meaningful competition evidence.

---

# SECTION 49 — PERSISTENT CODEX EXECUTION MEMORY

Maintain:

```text
AGENTS.md
MASTER_SPECIFICATION.md
ARCHITECTURE_BLUEPRINT.md
PLANS.md
IMPLEMENTATION_STATUS.md
ACCEPTANCE_CRITERIA.md
DECISION_LOG.md
SECURITY.md
COMPETITION_REQUIREMENTS.md
```

Keep AGENTS.md concise and operational.

Store detailed specifications in referenced documents.

Use PLANS.md or milestone-specific execution plans for complex tasks.

At the start of each session:

1. Read the relevant project instructions.
2. Inspect current repository status.
3. Identify the active milestone.
4. Review its acceptance criteria.
5. Review unresolved failures.
6. Continue the highest-priority achievable work.

At the end of each session:

1. Run appropriate tests.
2. Record actual results.
3. Update milestone status.
4. Record changed files.
5. Record architectural decisions.
6. Update competition evidence.
7. Record blockers.
8. Identify the next executable task.

Maintain resumable checkpoints throughout substantial tasks.

Do not depend on conversational context alone.

---

# SECTION 50 — DEFINITION OF DONE

A feature is complete only when the applicable requirements are satisfied:

- Real implementation exists.
- It integrates with the shared domain model.
- It does not duplicate authoritative data.
- Input is validated.
- Output is validated where appropriate.
- Failure states are handled.
- Security implications are assessed.
- Existing behavior remains compatible or is migrated.
- Relevant tests pass.
- Performance is acceptable.
- Persistence works where required.
- Documentation is updated.
- Known limitations are recorded.
- Competition evidence is maintained.

A button, static interface, demonstration animation or hardcoded example is not sufficient evidence of implementation.

Use milestone acceptance criteria instead of arbitrary completion percentages.

---

# SECTION 51 — IMMEDIATE EXECUTION INSTRUCTION

Begin now.

Do not respond only with an architectural proposal.

Perform the repository audit and baseline verification first.

Preserve existing working functionality and uncommitted user work.

Then:

1. Establish persistent architecture documentation.
2. Identify current authoritative component data sources.
3. Identify duplicated or incompatible data models.
4. Establish the shared component and project schemas.
5. Implement versioned physical and logical pin definitions.
6. Implement component variant resolution.
7. Create source-backed reference component profiles.
8. Integrate the reference profiles with the current visual editor.
9. Introduce the shared electrical connectivity model.
10. Verify interactive wiring and persistence.
11. Add regression tests.
12. Record actual results.
13. Continue through the dependency-based milestones.

Implement achievable working slices rather than attempting a complete rewrite.

Do not repeatedly stop after minor cosmetic changes.

Do not request clarification for reversible technical decisions already covered by the project specification.

Request appropriate authorization for paid services, destructive actions, sensitive credentials, external publication and consequential physical hardware operations.

If blocked by an unavailable dependency, record the blocker and continue with independent achievable work.

Preserve the GeeksforGeeks competition evidence protocol throughout development.

The ultimate objective is a professional, original, maintainable and genuinely functional electronics engineering platform.

Prioritize architectural correctness, source-backed component intelligence, deterministic validation, real engineering workflows, security, scalability and reproducible evidence.
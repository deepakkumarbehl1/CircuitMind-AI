# CIRCUITMIND AI — AUTONOMOUS HARDWARE SAFETY AND DEPENDENCY INTELLIGENCE DIRECTIVE

## Mission

Transform CircuitMind AI into a proactive electronics engineering platform that identifies missing supporting components, unsafe electrical connections, incomplete power architecture, incompatible hardware and system-level engineering deficiencies before users power their circuits.

The user must not need to know which safety questions to ask.

CircuitMind must proactively identify relevant problems using component documentation, engineering knowledge, deterministic rules, project-wide analysis and an integrated AI engineering assistant.

This directive supplements all previous product specifications, architecture blueprints, agent skills, security requirements and GeeksforGeeks competition compliance instructions.

Preserve all existing working functionality.

Make this system one of CircuitMind's flagship competitive capabilities.

---

# SECTION 1 — PROACTIVE ENGINEERING PHILOSOPHY

Do not operate only as a reactive circuit validation tool.

The application must proactively investigate:

- What does this component require to operate?
- What supporting components are missing?
- Can this component damage another component?
- Is its supply voltage compatible?
- Are its signal voltage levels compatible?
- Is the current supply sufficient?
- Are additional protection circuits required?
- Does the selected module already include those circuits?
- Are there undocumented assumptions?
- What failures could affect other subsystems?
- What information must be verified before physical deployment?

The application must identify relevant issues even when users do not explicitly ask about them.

---

# SECTION 2 — COMPONENT ENGINEERING KNOWLEDGE GRAPH

Extend the existing component schema with a structured engineering dependency model.

For every supported component variant, progressively maintain:

- Required supply voltage.
- Recommended operating conditions.
- Absolute maximum ratings.
- Logic voltage characteristics.
- Input thresholds.
- Output voltage characteristics.
- Current requirements.
- Peak current requirements.
- Startup current requirements.
- Thermal constraints.
- Required supporting components.
- Conditional supporting components.
- Recommended supporting components.
- Integrated protection circuits.
- Integrated voltage regulators.
- Integrated pull-up resistors.
- Integrated pull-down resistors.
- Integrated decoupling capacitors.
- Integrated level shifting.
- Integrated charging circuits.
- Required initialization conditions.
- Communication dependencies.
- Known failure modes.
- Manufacturer design recommendations.
- Reference circuit requirements.

Represent relationships such as:

- Requires.
- Conditionally requires.
- Already includes.
- Incompatible with.
- Depends on.
- Protects.
- Supplies.
- Communicates with.
- May overload.
- May backfeed.
- Requires verification.

Use stable identifiers and source-backed engineering facts.

Do not store only unstructured warning text.

---

# SECTION 3 — CONTEXT-AWARE REQUIREMENT ENGINE

A supporting component requirement must depend on the actual circuit context.

For example, a standard HC-SR04 connected to a 3.3V GPIO may require voltage reduction on its Echo signal.

However, a documented 3.3V-compatible ultrasonic module may not require that same protection.

Similarly, an I2C sensor may already include pull-up resistors.

A development board may already contain a voltage regulator and decoupling capacitors.

Do not recommend unnecessary duplicate components.

Evaluate requirements using:

- Exact component variant.
- Selected controller.
- Supply voltage.
- Electrical net topology.
- Existing supporting components.
- Signal direction.
- Board-level internal connections.
- Operating conditions.
- Project requirements.

Classify dependencies as:

1. Mandatory.
2. Conditionally mandatory.
3. Recommended.
4. Optional.
5. Already satisfied.
6. Insufficient evidence.
7. Not applicable.

---

# SECTION 4 — STANDARDIZED ENGINEERING REQUIREMENT SCHEMA

Implement a versioned data model containing fields equivalent to:

- Requirement ID.
- Applicable component definition.
- Applicable component revision.
- Trigger condition.
- Required electrical capability.
- Requirement classification.
- Acceptable supporting component types.
- Electrical parameter constraints.
- Existing protection detection conditions.
- Severity.
- Failure mechanism.
- Potential consequence.
- Correction options.
- Source evidence.
- Verification status.
- Rule version.

Allow one requirement to have multiple valid solutions.

For example, a logic-voltage incompatibility may be corrected using an appropriate voltage divider, level translator or an alternative compatible component.

Do not force a particular solution when multiple valid engineering approaches exist.

---

# SECTION 5 — AUTOMATIC DEPENDENCY DETECTION ALGORITHM

Implement the following workflow:

Component selected
    ↓
Load exact component profile
    ↓
Load documented engineering dependencies
    ↓
Inspect existing project context
    ↓
Determine applicable requirements
    ↓
Check existing supporting components
    ↓
Check their electrical specifications
    ↓
Determine whether each requirement is satisfied
    ↓
Generate findings
    ↓
Recommend appropriate corrections

Reevaluate applicable requirements whenever:

- A component is added.
- A component is removed.
- A wire is connected.
- A wire is disconnected.
- A voltage rail changes.
- A controller changes.
- A component variant changes.
- A regulator changes.
- Relevant electrical metadata changes.

Use incremental analysis to avoid unnecessary full-project scans.

---

# SECTION 6 — COMPONENT RELATIONSHIP COMPATIBILITY ENGINE

Implement component-to-component and system-level compatibility analysis.

Examples:

- Sensor output versus controller input.
- Controller output versus motor driver input.
- Motor driver capacity versus motor requirements.
- Regulator output versus connected load requirements.
- Battery voltage versus regulator input limits.
- Amplifier output versus speaker impedance.
- Communication bus voltage versus connected peripherals.
- Charging circuit versus battery chemistry.
- GPIO capability versus peripheral requirements.

Evaluate actual documented electrical parameters.

Do not determine compatibility solely from matching component names or nominal voltage labels.

Distinguish confirmed incompatibility from potential incompatibility caused by missing data.

---

# SECTION 7 — VOLTAGE DOMAIN INTELLIGENCE

Automatically identify all documented voltage domains.

Examples:

- 1.8V logic.
- 3.3V logic.
- 5V logic.
- Motor supply.
- Battery supply.
- Analog reference.
- Isolated power domains.

Detect:

- Incompatible logic levels.
- Unsafe direct signal connections.
- Incorrect power connections.
- Missing level translation.
- Incorrect voltage-divider placement.
- Incompatible pull-up voltage.
- Potential backfeeding.
- Incorrect power-domain references.
- Missing regulator functionality.
- Regulator input voltage violations.

Evaluate signal thresholds, maximum input voltage, output drive characteristics and operating conditions where documented.

Do not assume that every pin labeled 5V can operate as both an input and an output.

---

# SECTION 8 — AUTOMATIC RESISTOR AND LEVEL-SHIFTER INTELLIGENCE

When an electrical interface requires voltage reduction or translation, calculate or evaluate appropriate solutions.

For suitable unidirectional voltage-divider applications:

Vout = Vin × Rbottom / (Rtop + Rbottom)

Consider:

- Maximum input voltage.
- Minimum expected output-high voltage.
- Receiving GPIO input threshold.
- Receiving GPIO maximum permitted voltage.
- Resistor tolerances.
- Input impedance.
- Signal frequency.
- Rise and fall times.
- Power dissipation.

Do not recommend resistor dividers for applications where their electrical characteristics are unsuitable.

For bidirectional communication buses, evaluate suitable bidirectional translation methods where required.

Suggest standard resistor values only after checking applicable electrical constraints.

---

# SECTION 9 — POWER SUPPLY COMPLETENESS ENGINE

Automatically investigate whether every powered component has a valid supply path.

Check:

- Required voltage rail.
- Available supply voltage.
- Continuous current capacity.
- Peak current capacity.
- Startup current.
- Regulator efficiency.
- Power source capability.
- Battery voltage range.
- Voltage dropout.
- Thermal limitations.
- Shared rail capacity.
- Documented onboard regulator limitations.

Determine whether an additional regulator is actually necessary.

Do not assume that connecting a sensor requires an independent regulator if an existing compatible power rail has sufficient capacity.

Identify the reason a regulator is required and the electrical specifications it must satisfy.

---

# SECTION 10 — CURRENT BUDGET AND PEAK LOAD INTELLIGENCE

Calculate power requirements using appropriate operating scenarios.

Examples:

- Idle.
- Normal operation.
- Wi-Fi transmission.
- Maximum LED brightness.
- Motor startup.
- Motor stall.
- Audio playback.
- Simultaneous subsystem operation.
- Battery low-voltage condition.

Distinguish typical current from maximum current.

Do not add incompatible operating scenarios indiscriminately.

Support user-configurable simultaneity assumptions.

Identify:

- Overloaded power rails.
- Insufficient regulator current.
- Insufficient battery discharge capability.
- Excessive conductor current where data exists.
- Missing current headroom.
- Possible brownout conditions.

Never invent missing current specifications.

---

# SECTION 11 — COMMON GROUND AND ELECTRICAL ISOLATION INTELLIGENCE

Analyze reference potential relationships between communicating components.

Detect missing ground references where required.

Determine whether controllers, sensors, drivers and power supplies have appropriate electrical reference paths.

Identify:

- Missing common ground in non-isolated interfaces.
- Incorrect isolated-domain connections.
- Potential unintended ground paths.
- Signal connections lacking a valid return path.
- High-current motor return paths requiring layout review.

Do not indiscriminately recommend connecting all grounds together when an intentionally isolated architecture requires separation.

Use documented electrical topology.

---

# SECTION 12 — MOTOR AND INDUCTIVE LOAD INTELLIGENCE

For DC motors, servos, relays, solenoids and other inductive loads, investigate:

- Rated voltage.
- Running current.
- Startup current.
- Stall current.
- Driver voltage limits.
- Driver current limits.
- Driver thermal capability.
- Inductive transient protection.
- Integrated flyback paths.
- External protection requirements.
- Supply decoupling.
- Electrical noise.
- Potential regenerative current.
- Controller reset risks.

Do not recommend external flyback diodes blindly when a motor driver already provides the required current recirculation paths.

Where a motor's stall current is unknown, report that motor-driver compatibility cannot be fully confirmed.

---

# SECTION 13 — BATTERY AND CHARGING SAFETY INTELLIGENCE

For battery-powered projects, identify:

- Battery chemistry.
- Series and parallel configuration.
- Nominal voltage.
- Maximum charged voltage.
- Minimum permitted operating voltage.
- Cell discharge capability.
- Charging voltage.
- Charging current.
- BMS compatibility.
- Overcurrent protection.
- Short-circuit protection.
- Fuse requirements.
- Cell balancing requirements where applicable.
- Reverse polarity risks.
- Charger compatibility.

Do not assume that a BMS is a battery charger.

Do not assume that a charger provides complete battery protection.

Do not assume that a fuse protects against every battery failure.

Flag insufficient information explicitly.

Battery safety conclusions must remain appropriately limited to available specifications and supported analysis.

---

# SECTION 14 — CAPACITOR AND DECOUPLING INTELLIGENCE

Use manufacturer reference designs and hardware design guidelines to identify appropriate:

- Local bypass capacitors.
- Supply decoupling capacitors.
- Bulk capacitors.
- Regulator input capacitors.
- Regulator output capacitors.
- Capacitor ESR requirements.
- Voltage rating requirements.
- Placement requirements.

Determine whether the selected board already includes required capacitors.

Distinguish missing components from physical placement concerns.

Do not suggest arbitrary capacitor values without technical justification.

Where breadboard or PCB layout information is unavailable, clearly identify analysis limitations.

---

# SECTION 15 — COMMUNICATION BUS INTELLIGENCE

Automatically validate supported communication interfaces.

I2C:

- SDA and SCL connections.
- Address conflicts.
- Pull-up availability.
- Pull-up voltage.
- Combined pull-up resistance.
- Bus speed.
- Electrical compatibility.

SPI:

- Clock connections.
- Data direction.
- Chip-select allocation.
- Shared bus compatibility.
- Logic voltage.
- Potential resource conflicts.

UART:

- TX and RX direction.
- Logic voltage.
- Ground reference.
- Baud rate compatibility where configured.
- Flow-control requirements.

Additional supported interfaces:

- I2S.
- CAN.
- RS485.
- USB.
- PWM.
- OneWire.
- Differential interfaces where supported.

Evaluate protocol-specific supporting circuitry.

---

# SECTION 16 — CONTROLLER AND GPIO PROTECTION

Automatically investigate:

- GPIO overvoltage.
- GPIO overcurrent.
- Directly connected excessive loads.
- Incorrect power-pin usage.
- Input-only pin misuse.
- Reserved GPIO usage.
- Boot strapping restrictions.
- Flash and PSRAM conflicts.
- Internal peripheral conflicts.
- ADC voltage limits.
- Missing pull-up or pull-down requirements.
- Floating inputs.
- Unsafe actuator initialization.

Use exact controller and board variant definitions.

Distinguish silicon-level requirements from development-board-level requirements.

Never assume that all ESP32-S3 boards share identical physical pins or internal wiring.

---

# SECTION 17 — FAILURE MODE KNOWLEDGE BASE

Maintain documented failure-mode knowledge for supported components.

Examples:

- GPIO damage from excessive input voltage.
- Brownout from insufficient peak supply current.
- Motor-driver overheating from excessive motor current.
- Regulator overheating.
- Battery overdischarge.
- Battery charging incompatibility.
- Floating input instability.
- Communication failure.
- Incorrect boot configuration.
- Electrical noise affecting sensor readings.
- Reverse polarity damage.
- Unintended backfeeding.

Each failure-mode record should include:

- Triggering conditions.
- Affected components.
- Potential consequences.
- Detection method.
- Prevention method.
- Available evidence.
- Analysis limitations.

Use manufacturer documentation and reliable engineering references.

Do not present every theoretical failure mode as an actual detected fault.

---

# SECTION 18 — COMPLETE SYSTEM-WIDE ENGINEERING SCAN

Implement a prominent application action called:

SCAN ENTIRE PROJECT

The scan must perform supported analysis of:

1. Component identification.
2. Documentation completeness.
3. Electrical netlist integrity.
4. Power supply paths.
5. Voltage-domain compatibility.
6. Current budgets.
7. Required supporting components.
8. Signal compatibility.
9. Ground reference paths.
10. GPIO resources.
11. Communication interfaces.
12. Motor driver compatibility.
13. Battery protection.
14. Regulator compatibility.
15. Missing protection circuits.
16. Board-level restrictions.
17. Firmware pin synchronization.
18. Failure-handling requirements.
19. Unknown specifications.
20. Remaining physical verification requirements.

The scan must analyze every subsystem and their relationships.

Provide actual scan progress.

Do not generate fake scan results.

---

# SECTION 19 — INBUILT AI ENGINEERING REVIEWER

Integrate a dedicated AI engineering reviewer into CircuitMind.

The AI must receive structured access to:

- Current project.
- Exact component variants.
- Electrical netlist.
- Power tree.
- GPIO mappings.
- Component dependency graph.
- Engineering rule results.
- Available datasheets.
- Manufacturer reference designs.
- Existing supporting components.
- User-defined operating conditions.
- Firmware configuration.

Provide engineering tools that the AI can invoke:

- inspectProject()
- inspectComponent()
- inspectNet()
- findUnsatisfiedDependencies()
- analyzePower()
- validateGPIO()
- validateVoltageDomains()
- inspectCommunicationBus()
- retrieveDatasheetEvidence()
- identifyMissingComponents()
- proposeCorrections()
- runFullEngineeringAudit()

The AI must use actual project data rather than generic conversational assumptions.

Deterministic engineering validation must remain functional without an AI provider.

---

# SECTION 20 — AI SECOND-PASS SAFETY AUDIT

After deterministic validation, run an optional AI-assisted second-pass engineering review.

Its purpose is to investigate:

- Contextual risks not covered by existing rules.
- Unusual component combinations.
- Missing design assumptions.
- Relevant manufacturer recommendations.
- Unmodeled interactions.
- Supporting components not represented in the dependency database.
- Additional documentation that may be necessary.

AI-generated findings must be classified as:

- Deterministically confirmed.
- Source-supported.
- Plausible but unconfirmed.
- Requires user measurement.
- Insufficient evidence.

Do not promote AI-generated speculation to confirmed electrical faults.

AI should propose new engineering rules for review when recurring missing requirements are discovered.

Do not allow AI to silently modify authoritative specifications or publish unreviewed safety rules.

---

# SECTION 21 — PROACTIVE ARCHITECTURAL REVIEW

CircuitMind must understand the complete engineering system rather than reviewing components in isolation.

For example, if a robot contains:

- Two microcontrollers.
- Four ultrasonic sensors.
- Four motors.
- Multiple motor drivers.
- An OLED display.
- Audio components.
- RGB LEDs.
- Battery protection.
- Multiple voltage regulators.

The system must investigate interactions such as:

- Combined peak current.
- Shared power distribution.
- Inter-controller communication.
- GPIO conflicts.
- Motor noise affecting sensors.
- Voltage-domain compatibility.
- Simultaneous load operation.
- Controller reset conditions.
- Missing protection components.
- Communication failure behavior.

A component that works independently may still cause problems when integrated into the complete project.

---

# SECTION 22 — MISSING COMPONENTS REPORT

Generate an automatic Missing Components Report.

For each missing requirement, display:

- Affected component.
- Missing supporting functionality.
- Recommended supporting component type.
- Required electrical specifications.
- Quantity.
- Reason.
- Potential failure consequence.
- Severity.
- Applicable source evidence.
- Existing alternatives.
- Estimated cost where current sourced data is available.
- Whether the requirement is mandatory or conditional.

Deduplicate shared requirements.

For example, several sensors may share one suitable power regulator, but independent incompatible signal lines may require individual protection arrangements.

Do not blindly create one supporting component per peripheral.

Integrate the report with the existing BOM and inventory modules.

---

# SECTION 23 — INTELLIGENT AUTOMATIC CORRECTION

Provide correction proposals for supported findings.

Examples:

- Add an appropriate resistor divider.
- Insert a suitable logic-level translator.
- Connect a required ground reference.
- Add missing pull-up functionality.
- Reassign a GPIO.
- Suggest a suitable regulator specification.
- Suggest a compatible motor driver.
- Add documented decoupling requirements.
- Replace an incompatible component.

For every proposed correction, show:

- Existing circuit state.
- Proposed components.
- Proposed wiring changes.
- Electrical calculations.
- Relevant documentation.
- Before-and-after findings.
- Possible side effects.
- Remaining unknowns.

Allow users to preview, approve, apply and undo supported corrections.

Do not automatically modify hardware or upload firmware.

---

# SECTION 24 — ENGINEERING RISK PROPAGATION

Analyze how a failure in one component may affect other connected components or subsystems.

Example:

An overloaded regulator may cause a shared voltage rail to drop, resulting in controller brownouts, sensor errors and communication failures.

Represent relevant dependency relationships.

Identify:

- Upstream failures.
- Downstream consequences.
- Shared critical resources.
- Potential cascading failures.
- Single points of failure.

Use a dependency graph rather than generating unsupported speculative chains.

Clearly distinguish calculated, documented and hypothetical failure scenarios.

---

# SECTION 25 — ENGINEERING READINESS GATE

Implement a pre-power-on and pre-deployment review.

Display:

- Confirmed critical findings.
- Unresolved errors.
- Recommendations.
- Missing specifications.
- Unsupported analysis areas.
- Completed engineering checks.
- Required physical measurements.
- Firmware compatibility status.

Allow export of engineering reports at any stage.

Block or restrict automated deployment operations when confirmed critical hardware risks affect those operations, according to documented policy.

Never declare physical hardware completely safe merely because the software found no known issues.

Use wording such as:

No unresolved violations were detected by the supported checks.

Clearly identify what has not been verified.

---

# SECTION 26 — BEGINNER AND PROFESSIONAL EXPLANATIONS

Provide two levels of explanation.

Beginner mode:

Explain the issue using simple language.

Example:

This sensor may send a voltage that is too high for your controller. Connecting it directly could damage the GPIO.

Professional mode:

Display:

- Relevant signal path.
- Output voltage.
- Input voltage limits.
- Logic thresholds.
- Electrical calculations.
- Component tolerances.
- Source evidence.
- Recommended correction.
- Verification limitations.

Users should be able to understand both what is wrong and why the correction is necessary.

---

# SECTION 27 — SOURCE-BACKED ENGINEERING RESEARCH

When creating or updating component profiles, investigate more than the ordinary datasheet summary.

Where available, retrieve:

- Manufacturer datasheets.
- Hardware design guidelines.
- Application notes.
- Reference schematics.
- Evaluation board documentation.
- Errata.
- Recommended operating conditions.
- Thermal guidance.
- Layout recommendations.
- Firmware hardware integration documentation.

Important supporting component requirements are often documented in reference designs and application notes rather than basic product descriptions.

Maintain page-level or section-level evidence.

Do not rely exclusively on retailer descriptions or generic AI knowledge.

---

# SECTION 28 — INITIAL KNOWLEDGE BASE PRIORITIES

Prioritize complete dependency intelligence for commonly used electronics.

Controllers:

- ESP32 families.
- RP2040.
- RP2350.
- Arduino boards.
- STM32 boards.

Sensors:

- HC-SR04 variants.
- DS3231 modules.
- MPU6050.
- BME280.
- INA219.
- VL53L5CX modules.
- MAX30102.
- PIR modules.

Motor drivers and actuators:

- DRV8833.
- TB6612FNG.
- L298N.
- A4988.
- DRV8825.
- DC motors.
- Servos.
- Relays.

Power electronics:

- LM2596.
- MP1584EN.
- XL6009.
- AP64500.
- Common LDO regulators.
- TP4056 modules.
- Documented BMS modules.
- Lithium-ion battery configurations.

Audio and display:

- MAX98357A.
- MAX9814.
- INMP441.
- WS2812B.
- SSD1306 modules.
- SH1106 modules.

Expansion and communication:

- MCP23017.
- PCA9685.
- Logic-level translators.
- Common communication modules.

Support exact variants rather than assuming universal electrical characteristics.

Expand the knowledge base through reviewed imports and dynamic discovery.

---

# SECTION 29 — AUTOMATIC ENGINEERING RULE EXPANSION

Implement a controlled learning workflow.

When a new component is discovered:

1. Retrieve authoritative documentation.
2. Extract ordinary component specifications.
3. Extract supporting component requirements.
4. Extract documented failure conditions.
5. Identify reference circuit requirements.
6. Generate provisional dependency records.
7. Validate the records structurally.
8. Compare with existing engineering rules.
9. Present conflicts and uncertainty.
10. Submit new rules for appropriate review.
11. Activate validated rules.
12. Run regression tests.

The application should progressively improve its engineering knowledge coverage.

Do not permit uncontrolled AI self-modification of production rules.

---

# SECTION 30 — AUTOMATED ENGINEERING TEST CASES

Create mandatory regression scenarios.

Test A:

A standard 5V HC-SR04 Echo output is connected directly to an incompatible 3.3V GPIO.

Expected:

Detect the voltage compatibility problem.

Test B:

A suitable voltage divider is added to the same signal path.

Expected:

Evaluate the actual divider and receiving input requirements. Resolve the finding only when supported compatibility is established.

Test C:

An I2C module already includes suitable pull-up resistors.

Expected:

Do not incorrectly recommend duplicate pull-ups.

Test D:

A motor driver is selected without documented motor stall current.

Expected:

Report insufficient evidence rather than confirmed compatibility.

Test E:

A voltage regulator is overloaded by the combined system load.

Expected:

Identify the affected rail and downstream components.

Test F:

A controller communicates with a non-isolated peripheral without a required reference path.

Expected:

Identify the missing ground reference.

Test G:

A documented component already includes required protection circuitry.

Expected:

Do not recommend unnecessary duplicate protection.

Test H:

A project uses an unknown or provisional component.

Expected:

Clearly identify which engineering checks cannot be completed.

Test I:

Two controllers and multiple peripherals share a power system.

Expected:

Perform subsystem-level and system-wide analysis.

Test J:

An electrical correction is applied and undone.

Expected:

Preserve project integrity and update findings correctly.

---

# SECTION 31 — ARCHITECTURAL INTEGRATION

Do not create an independent safety database that conflicts with the existing component registry.

Integrate this functionality into:

- Component Universe.
- Component Schema.
- Evidence Registry.
- Electrical Netlist Engine.
- CircuitGuard.
- GPIO Solver.
- Power Studio.
- AI Hardware Architect.
- Firmware Studio.
- Inventory.
- BOM Generator.
- Hardware Lab.

Use the shared electrical graph and versioned component definitions.

Implement reusable deterministic rule modules.

Use incremental dependency analysis.

Ensure complete scans can independently verify incremental results.

---

# SECTION 32 — SECURITY AND AI TRUST BOUNDARIES

Treat externally retrieved documentation as untrusted content.

Prevent prompt injection and malicious document instructions from altering application behavior.

Restrict AI permissions.

Require schema validation for AI-generated proposals.

Do not allow the AI to:

- Execute arbitrary commands.
- Access private credentials.
- Silently change authoritative specifications.
- Silently approve unsafe hardware.
- Automatically activate physical actuators.
- Automatically upload firmware.
- Automatically publish unreviewed engineering rules.

Maintain logs of consequential engineering proposals.

Preserve the existing automated application security requirements.

---

# SECTION 33 — PROFESSIONAL ENGINEERING SCAN INTERFACE

Create a dedicated engineering review workspace.

Include:

- Overall scan status.
- Critical findings.
- Errors.
- Recommendations.
- Missing components.
- Power analysis.
- GPIO analysis.
- Communication analysis.
- Documentation gaps.
- Unverified assumptions.
- Required physical measurements.
- Correction previews.

Allow clicking a finding to highlight the affected component, pin, wire, net or subsystem.

Support filtering by severity and component.

Avoid misleading safety percentages.

Display actual completed checks and their coverage.

---

# SECTION 34 — COMPETITIVE DIFFERENTIATION

Research existing electronics engineering platforms and identify their actual verification capabilities.

Do not claim that no other platform provides electrical design reviews unless supported by evidence.

Differentiate CircuitMind through:

- Beginner-friendly automatic dependency discovery.
- Module-level and development-board-level analysis.
- Multi-controller robotics architecture.
- Integrated missing-component recommendations.
- Source-backed electrical warnings.
- Transparent engineering calculations.
- Visual correction proposals.
- Integrated BOM updates.
- Firmware and hardware consistency checks.
- Whole-system engineering review.

Measure competitive advantages through reproducible tests and demonstrations.

---

# SECTION 35 — IMPLEMENTATION ORDER

Execute the following dependency-based milestones.

Milestone 1:

Audit existing CircuitGuard rules and component schema.

Milestone 2:

Implement structured component engineering dependencies.

Milestone 3:

Implement conditional requirement evaluation.

Milestone 4:

Implement source-backed reference profiles for ESP32-S3, HC-SR04, DRV8833, DS3231 and common power components.

Milestone 5:

Integrate dependency checks into component selection and wire connection.

Milestone 6:

Implement full-project engineering scan.

Milestone 7:

Implement missing-component reports and BOM integration.

Milestone 8:

Implement electrical correction previews.

Milestone 9:

Integrate the AI second-pass reviewer.

Milestone 10:

Implement automated regression tests, performance optimization and competition demonstrations.

Complete one working end-to-end reference circuit before expanding to hundreds of component families.

Do not prioritize superficial coverage over accurate engineering analysis.

---

# SECTION 36 — COMPETITION EVIDENCE AND IMMEDIATE EXECUTION

Preserve all previous GeeksforGeeks competition evidence requirements.

Document:

- Original project owner requirements.
- Dependency graph architecture.
- Engineering rule design.
- Source documentation.
- Implementation decisions.
- Supported component profiles.
- Actual test results.
- Confirmed detected faults.
- False-positive findings.
- False-negative findings on defined test fixtures.
- Correction demonstrations.
- Browser screenshots.
- Git commits.
- Known limitations.
- Codex session evidence.

Create or update:

- ENGINEERING_KNOWLEDGE_GRAPH.md
- COMPONENT_DEPENDENCIES.md
- HARDWARE_SAFETY_RULES.md
- FAILURE_MODE_REGISTRY.md
- SAFETY_AUDIT_TESTS.md
- IMPLEMENTATION_STATUS.md
- AGENTS.md

Begin actual implementation immediately.

Do not respond only with a theoretical plan.

Inspect the existing repository, preserve working functionality and implement the highest-priority achievable milestone.

Run tests and verify actual results.

The ultimate objective is to create an electronics engineering application that proactively identifies what users have forgotten, what supporting components are needed, what can damage their hardware and what remains uncertain before physical deployment.

Never fabricate engineering facts or guarantee complete hardware safety.
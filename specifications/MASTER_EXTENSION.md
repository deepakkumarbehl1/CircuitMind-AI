# CIRCUITMIND AI — MANDATORY MASTER DIRECTIVE EXTENSION

## Sections 46–65

This document extends the existing 45-section CircuitMind AI master development and competition directive.

All previous requirements, including GeeksforGeeks competition compliance, AGENTS.md maintenance, Git history, daily development records, testing, Codex evidence preservation and architectural documentation, remain active.

This extension addresses a fundamental weakness in the existing application: users are currently required to manually enter hardware information that a professional electronics engineering platform should automatically provide.

Reprioritize the development roadmap accordingly.

---

# SECTION 46 — COMPONENT-FIRST ENGINEERING PHILOSOPHY

CircuitMind must become a component-first electronics engineering platform.

A user must not be required to manually enter the following information for an already documented component:

- Number of GPIO pins.
- Number of power pins.
- Number of ground pins.
- Pin names.
- Physical pin positions.
- Operating voltage.
- GPIO voltage.
- Supported communication protocols.
- Default board interfaces.
- Reserved GPIO assignments.
- Basic electrical characteristics.

The application must automatically retrieve this information from its structured component registry when a user selects an exact component.

Manual configuration should be reserved for:

- Custom hardware.
- Undocumented boards.
- Provisional components.
- User-requested corrections.
- Components with genuinely unavailable specifications.

Never force users to recreate documented development boards manually.

---

# SECTION 47 — COMPONENT FAMILY AND VARIANT SELECTION ENGINE

Implement a hierarchical component selection system.

For example, searching ESP32-S3 must not immediately add a generic ESP32-S3 component.

Instead, display available documented variants, including:

- ESP32-S3-DevKitC-1 v1.0.
- ESP32-S3-DevKitC-1 v1.1.
- ESP32-S3-DevKitM-1.
- ESP32-S3 SuperMini variants.
- Seeed Studio XIAO ESP32-S3.
- Seeed Studio XIAO ESP32-S3 Sense.
- ESP32-S3 camera development boards.
- ESP32-S3 display development boards.
- ESP32-S3-WROOM-1.
- ESP32-S3-WROOM-1U.
- ESP32-S3-WROOM-2.
- Bare ESP32-S3 microcontroller.
- Other source-backed variants.

Each variant must have its own independent component profile.

Distinguish:

1. Silicon chip.
2. Semiconductor package.
3. RF module.
4. Development board.
5. Board manufacturer.
6. Hardware revision.
7. Flash configuration.
8. PSRAM configuration.
9. Physical header arrangement.
10. Onboard peripheral configuration.

Do not assume that every board using ESP32-S3 has the same pin layout.

Do not treat memory configurations such as N8R8 or N16R8 as sufficient identification of a physical development board.

Apply this architecture to every relevant component family.

---

# SECTION 48 — UNIVERSAL VISUAL COMPONENT SEARCH

Redesign the component search interface.

Each search result should display, where available:

- Component thumbnail.
- Component name.
- Manufacturer.
- Exact model.
- Hardware variant.
- Component category.
- Operating voltage.
- Interface information.
- Verification status.
- Interactive wiring availability.
- 3D model availability.
- Simulation availability.
- Supplier references.

Support searching by:

- Manufacturer part number.
- Common component name.
- Alias.
- Module name.
- Development board name.
- Product URL.
- Category.
- Communication interface.
- Electrical characteristics.

For example:

Searching DS3231 should display the bare DS3231 IC and independently documented RTC module variants.

Searching DRV8833 should display the semiconductor IC and independently documented motor driver breakout boards.

Searching ESP32 should display its component families and exact board variants.

Searching an ambiguous component must lead to variant selection rather than silently choosing an arbitrary board.

---

# SECTION 49 — EXTERNAL COMPONENT LIBRARY IMPORT FRAMEWORK

Do not manually recreate every electronic component.

Investigate and implement legal, license-compliant import adapters for suitable electronic component libraries.

Investigate:

- KiCad schematic symbol libraries.
- KiCad footprint libraries.
- KiCad 3D model libraries.
- Fritzing component libraries.
- Fritzing breadboard SVG assets.
- Fritzing connector metadata.
- Manufacturer reference designs.
- Adafruit open hardware designs.
- SparkFun open hardware designs.
- Seeed Studio documented hardware.
- Official Espressif development board resources.
- Official Raspberry Pi hardware documentation.
- Suitable licensed community component libraries.
- Other permitted electronics datasets.

For every external library:

1. Inspect its license.
2. Identify permitted usage.
3. Identify redistribution restrictions.
4. Identify attribution requirements.
5. Inspect its data format.
6. Design a reusable import adapter.
7. Convert supported records to CircuitMind's component schema.
8. Validate imported records.
9. Preserve source attribution.
10. Track source revisions.
11. Record import failures.

Do not indiscriminately download or redistribute proprietary assets.

Do not scrape competitor component libraries without authorization.

Do not assume that every file in a repository has the same license.

Maintain a component asset attribution registry.

---

# SECTION 50 — UNIVERSAL COMPONENT DATA SCHEMA

Implement a versioned component definition format that supports all electronic component categories.

Each component profile should support:

Identity:

- Unique component ID.
- Manufacturer.
- Manufacturer part number.
- Component family.
- Exact variant.
- Hardware revision.
- Category.
- Aliases.
- Description.

Physical representation:

- Thumbnail asset.
- Product photograph.
- Interactive SVG asset.
- Schematic symbol.
- PCB footprint.
- Optional 3D model.
- Physical dimensions.
- Header locations.
- Orientation.
- Mounting hole locations.

Electrical representation:

- Operating voltage ranges.
- Recommended electrical conditions.
- Absolute maximum ratings.
- Logic voltage.
- Input current.
- Output current.
- Supply current.
- Power requirements.
- Pin capabilities.
- Communication interfaces.
- Electrical constraints.

Firmware representation:

- Supported frameworks.
- Board identifiers.
- Default peripheral mappings.
- Library metadata.
- Compiler configurations.
- Reserved resources.

Evidence:

- Manufacturer documentation.
- Datasheet references.
- Source URLs.
- Document revision.
- Page references.
- Verification status.
- Last review date.
- Asset licenses.

Simulation representation:

- Simulation availability.
- Simulation engine.
- Behavioral model.
- Supported parameters.
- Known limitations.

Unknown fields must remain explicitly unknown.

Do not fabricate values to satisfy required database fields.

---

# SECTION 51 — COMPLETE PIN AND CONNECTOR INTELLIGENCE

Every supported component must have a structured collection of physical and logical pins.

Each pin should support:

- Unique pin identifier.
- Physical pin number.
- Header identifier.
- Header position.
- Visible pin label.
- GPIO number where applicable.
- Internal signal name.
- Electrical pin type.
- Input capability.
- Output capability.
- Analog capability.
- PWM capability.
- Supported alternate functions.
- Voltage tolerance.
- Default signal assignment.
- Reserved status.
- Internal connection information.
- Boot or strapping restrictions.
- Physical connector coordinates.
- Supporting documentation.

Distinguish physical pins from logical GPIO numbers.

Distinguish repeated power and ground pins from unique electrical nets.

A board may expose multiple physical ground terminals that belong to the same electrical ground network.

A component may expose more than one physical terminal connected to the same internal signal.

Preserve these relationships.

Automatically calculate and display:

- Total physical connection pins.
- Exposed GPIO count.
- Currently available GPIO count.
- Used GPIO count.
- Reserved GPIO count.
- Ground pin count.
- 3.3V terminal count.
- 5V terminal count.
- Other power terminal counts.

The calculated values must come from actual structured pin definitions.

---

# SECTION 52 — AUTOMATIC INTERNAL BOARD CONNECTION MAPPING

Implement board-level internal connection intelligence.

For documented development boards, track relevant connections involving:

- Onboard LEDs.
- RGB LEDs.
- Flash memory.
- PSRAM.
- USB interfaces.
- USB-to-UART converters.
- Boot buttons.
- Reset buttons.
- Voltage regulators.
- Battery charging circuits.
- Camera connectors.
- Display connectors.
- SD card interfaces.
- Onboard sensors.
- Pull-up resistors.
- Pull-down resistors.
- Other onboard peripherals.

When a user selects a GPIO, display whether that GPIO is:

- Free.
- Externally connected.
- Internally connected.
- Reserved.
- Shared with an onboard peripheral.
- Restricted during boot.
- Configurable through alternate functions.
- Unavailable on the physical board.

Distinguish default UART assignments from immutable hardware connections.

Distinguish configurable peripheral mappings from board-fixed connections.

Never assume an internal connection without board-specific evidence.

---

# SECTION 53 — REAL COMPONENT IMAGES AND ASSET PIPELINE

Implement a scalable component asset management system.

Each component should support multiple asset types:

- Search thumbnail.
- Product photograph.
- Front view.
- Rear view.
- Interactive wiring representation.
- Schematic representation.
- Optional 3D model.

Prioritize:

1. Legally reusable manufacturer assets.
2. Licensed open hardware assets.
3. Licensed community component graphics.
4. User-uploaded component images.
5. Programmatically generated vector representations.

Every image or model must retain source and license metadata.

Implement:

- Image optimization.
- Thumbnail generation.
- Asset caching.
- SVG sanitization.
- Image upload validation.
- Lazy loading.
- Missing-image fallback.
- Duplicate asset detection.

Do not use a photograph of one board variant to represent a different variant without clearly identifying it as illustrative.

If an exact photograph is unavailable, generate an accurate documented diagram rather than fabricating the board's appearance.

---

# SECTION 54 — INTERACTIVE REALISTIC 2D COMPONENT ENGINE

Replace generic rectangular placeholders wherever reliable component graphics are available.

Implement interactive board representations using SVG or another appropriate vector rendering technology.

A component placed on the circuit canvas should show:

- Actual documented board layout.
- Visible physical header positions.
- Pin labels.
- Power connections.
- Ground connections.
- Interactive wire attachment points.
- Component orientation.

Support:

- Component dragging.
- Rotation.
- Zoom.
- Component resizing where appropriate.
- Connector snapping.
- Pin highlighting.
- Pin hovering.
- Wire attachment.
- Wire reconnection.
- Pin selection.
- Net highlighting.

Wire attachment points must be linked to structured pin identifiers.

Do not treat image pixels alone as electrical connections.

If a board rotates, its electrical connectors and attached wires must rotate or reposition correctly.

The physical drawing and the electrical netlist must remain synchronized.

---

# SECTION 55 — AUTOMATIC IMAGE-TO-COMPONENT WORKFLOW

Implement a component creation workflow for hardware not already present in the library.

Allow the user to provide:

- Manufacturer URL.
- Product URL.
- Datasheet.
- Front-facing component photograph.
- Existing SVG.
- Existing footprint.
- Existing component definition.

The application should attempt to:

1. Identify the exact component.
2. Retrieve available official documentation.
3. Identify physical package or board dimensions.
4. Identify visible headers.
5. Identify printed pin labels.
6. Identify documented pin assignments.
7. Generate a visual component.
8. Place interactive connector points.
9. Associate connectors with electrical pin definitions.
10. Create a provisional component profile.
11. Present uncertain information for review.

Image recognition must not be treated as authoritative electrical evidence.

Visual detection may propose connector locations and read visible labels.

Electrical mappings must be supported by documentation or explicit user review.

Do not invent hidden electrical connections from a photograph.

---

# SECTION 56 — REALISTIC 3D COMPONENT VISUALIZATION

Implement an optional three-dimensional component viewer.

Investigate suitable technologies such as:

- Three.js.
- WebGL.
- glTF.
- GLB.
- STEP model conversion.
- Other appropriately licensed rendering tools.

Support available 3D assets from permitted sources.

Provide:

- Interactive model rotation.
- Zoom.
- Pan.
- Front view.
- Rear view.
- Side view.
- Reset camera.
- Physical dimension information.
- Optional pin highlighting.

Create simplified parametric 3D models where exact models are unavailable and sufficient dimensions are documented.

Clearly label:

- Exact manufacturer model.
- Licensed third-party model.
- Approximate parametric model.
- Model unavailable.

Never claim that an approximate 3D model is dimensionally accurate without verification.

The availability of a 3D model must not be required for a component to participate in circuit design.

Consider optional project-wide 3D visualization only after the individual component viewer and 2D wiring workflow are reliable.

---

# SECTION 57 — COMPONENT SIMULATION MODEL REGISTRY

Separate visual component availability from electrical simulation availability.

Each component must have independently tracked capabilities:

- Photograph available.
- Interactive wiring available.
- Schematic symbol available.
- Electrical metadata available.
- 3D model available.
- Behavioral simulation available.
- SPICE model available.
- Firmware emulation supported.

For components with simulation support, maintain:

- Simulation engine.
- Model version.
- Input behavior.
- Output behavior.
- Supported electrical parameters.
- Timing limitations.
- Verification tests.
- Supported simulation modes.

Do not automatically infer electrical simulation behavior from a component image or 3D model.

A realistic graphical representation does not imply a functioning simulator.

For unsupported components, allow normal visual wiring and engineering validation while displaying the simulation limitation.

---

# SECTION 58 — FIRST PRODUCTION-QUALITY COMPONENT LIBRARY

Create a prioritized collection of documented components that are genuinely ready for circuit design.

Start with common components in Arduino, ESP32, robotics, IoT and embedded systems projects.

Microcontrollers and development boards:

- Arduino Uno R3.
- Arduino Nano variants.
- Arduino Mega 2560.
- ESP32 DevKit variants.
- ESP32-S3 documented variants.
- ESP32-C3 documented variants.
- ESP32-C6 documented variants.
- ESP32-P4 documented development boards.
- Raspberry Pi Pico.
- Raspberry Pi Pico W.
- Raspberry Pi Pico 2.
- Raspberry Pi Pico 2 W.
- Documented RP2040 development boards.
- Documented RP2350 development boards.
- STM32 development boards.
- Seeed Studio XIAO boards.

Sensors:

- HC-SR04.
- DHT11.
- DHT22.
- BME280.
- BMP280.
- MPU6050.
- ICM-20948.
- ADXL345.
- BH1750.
- INA219.
- VL53L0X.
- VL53L1X.
- VL53L5CX.
- DS18B20.
- MAX30102.
- PIR modules.
- SW-420.
- Common infrared obstacle sensors.

Motor and actuator modules:

- DRV8833.
- TB6612FNG.
- L298N.
- DRV8825.
- A4988.
- PCA9685.
- SG90.
- MG90S.
- Common documented DC motors.
- Common documented stepper motors.

Displays and audio:

- SSD1306 OLED modules.
- SH1106 OLED modules.
- ST7789 display modules.
- ILI9341 display modules.
- I2C LCD modules.
- WS2812B.
- MAX9814.
- INMP441.
- MAX98357A.
- Documented speaker models.

Power and protection:

- LM2596 modules.
- MP1584EN modules.
- XL6009 modules.
- AP64500 documented modules.
- TP4056 charging modules.
- Documented lithium-ion protection modules.
- Fuses.
- Voltage regulators.
- Diodes.
- MOSFETs.
- Batteries.
- Switches.

Other components:

- DS3231 RTC modules.
- DS1307 RTC modules.
- MCP23017.
- PCF8574.
- AS5600.
- Logic-level converter modules.
- Breadboards.
- Resistors.
- Capacitors.
- Inductors.
- LEDs.
- Transistors.
- Connectors.

These names represent component families and starting targets, not permission to assume identical electrical or physical layouts.

Each supported module variant requires its own evidence-backed profile.

---

# SECTION 59 — SELF-EXPANDING COMPONENT UNIVERSE

Integrate the visual component pipeline with the existing dynamic discovery system.

When a user searches for an unfamiliar component:

1. Search local engineering profiles.
2. Search indexed supplier listings.
3. Search permitted external component libraries.
4. Search available manufacturer documentation.
5. Retrieve the exact variant.
6. Identify licensed image or model assets.
7. Extract documented pin information.
8. Generate a provisional component if required.
9. Verify available fields.
10. Present the component for use.
11. Cache reusable information.
12. Record unresolved specifications.

Do not create a dead-end experience simply because a component is missing.

If full documentation is unavailable, provide the best supported partial representation and a clear review workflow.

Never silently substitute a different component.

Maintain separate counts for:

- Supplier product listings.
- Unique manufacturer part numbers.
- Engineering component profiles.
- Components with interactive wiring.
- Components with source-backed pinouts.
- Independently verified profiles.
- Components with photographs.
- Components with 3D models.
- Components with simulation support.

Do not combine these metrics into one misleading component count.

---

# SECTION 60 — AUTOMATIC COMPONENT INTEGRATION

When a user selects a documented component, one action should add it to the active project.

Automatically:

- Load the component asset.
- Load its pin definitions.
- Load available electrical characteristics.
- Load supported communication interfaces.
- Load power requirements.
- Register its electrical connectivity.
- Register controller resources where applicable.
- Register available firmware metadata.
- Register its simulation capabilities.
- Connect it to the engineering validation engine.

The user must not manually transfer information between the component database, visual editor, power analysis, firmware studio and engineering verification modules.

All these modules must consume the same versioned component profile.

---

# SECTION 61 — COMPONENT INFORMATION INSPECTOR

Create a professional component information panel.

When a user selects a board or component, display:

Overview:

- Component picture.
- Manufacturer.
- Exact variant.
- Component description.
- Verification status.

Pinout:

- Interactive physical pin diagram.
- Pin names.
- GPIO numbers.
- Power pins.
- Ground pins.
- Available pins.
- Used pins.
- Reserved pins.
- Communication interfaces.
- Internal connections.

Electrical:

- Operating voltage.
- Logic voltage.
- Current requirements.
- Recommended operating limits.
- Important restrictions.

Resources:

- Datasheet.
- Official documentation.
- Manufacturer schematic.
- Supplier links.
- Available design files.

Firmware:

- Supported frameworks.
- Board identifier.
- Default interfaces.
- Available libraries.

Physical:

- Dimensions.
- Mounting information.
- 3D preview where available.

Project status:

- Existing connections.
- GPIO utilization.
- Power consumption estimates.
- Engineering findings.

The default interface should be beginner-friendly.

Advanced engineering data should be available through expandable panels rather than overwhelming new users.

---

# SECTION 62 — COMPONENT DATA QUALITY AND VALIDATION

Create automated validation for all component profiles.

Check:

- Duplicate physical pin identifiers.
- Invalid connector coordinates.
- Missing required pin labels.
- Duplicate GPIO definitions where not intentional.
- Incorrect pin counts.
- Invalid electrical units.
- Contradictory voltage ratings.
- Missing evidence.
- Invalid asset references.
- Variant mismatches.
- Invalid firmware board identifiers.
- Incorrect internal connection references.

Validate component graphics against electrical metadata.

Verify that every interactive connector references an existing pin.

Verify that every supported physical header position maps to the appropriate documented connection.

Implement regression tests for documented board variants.

Maintain review queues for:

- Missing pinouts.
- Missing images.
- Conflicting specifications.
- Unverified components.
- Missing asset licenses.
- Outdated documentation.

Do not promote imported metadata to verified status merely because it passes structural validation.

---

# SECTION 63 — IMMEDIATE USER EXPERIENCE ACCEPTANCE TESTS

The following workflows must become mandatory acceptance tests.

Test A — ESP32-S3:

- Search ESP32-S3.
- Display exact available board variants.
- Display relevant component images.
- Select a documented ESP32-S3 board.
- Add its interactive visual representation.
- Automatically load its complete documented header map.
- Display power and ground pins.
- Display GPIO capabilities.
- Display internal connections where documented.
- Connect a wire to a physical pin.
- Save and reload the project without losing connectivity.

No manual GPIO-count entry should be required.

Test B — DS3231:

- Search DS3231.
- Distinguish the bare IC from RTC module variants.
- Select a documented module.
- Display its physical representation.
- Automatically load its documented connector definitions.
- Identify its available I2C interface.
- Display documented voltage requirements.
- Connect it to a compatible controller.
- Run engineering validation.

Test C — DRV8833:

- Search DRV8833.
- Distinguish the IC from breakout board variants.
- Select a documented breakout board.
- Display the actual supported pin arrangement.
- Identify motor outputs.
- Identify logic inputs.
- Identify power and ground connections.
- Display documented electrical limits.
- Connect it to a controller.
- Run relevant engineering checks.

Test D — Unknown component:

- Search an electronic component that is not present in the local engineering library.
- Attempt permitted external discovery.
- Retrieve available documentation.
- Generate a source-backed or provisional component.
- Display uncertainties.
- Allow continued project design.

Test E — Multiple controllers:

- Add two distinct ESP32-S3 board variants.
- Add an RP2040 board.
- Connect appropriate documented communication pins.
- Maintain independent GPIO allocations.
- Detect relevant electrical conflicts.
- Save and restore the complete project.

Test F — Visual asset and simulation independence:

- Add a component with an interactive 2D model but no 3D model.
- Verify normal circuit editing.
- Add a component with no electrical simulation model.
- Verify normal wiring and supported engineering validation.
- Clearly communicate the unavailable capability.

---

# SECTION 64 — REVISED DEVELOPMENT PRIORITIES

Temporarily deprioritize advanced modules until the core component experience is reliable.

Immediate priority P0:

- Audit the current component registry.
- Audit all existing visual assets.
- Audit existing pin definitions.
- Inspect suitable licensed external component libraries.
- Implement the universal component schema.
- Implement exact variant selection.
- Implement import adapters.
- Implement source-backed pin definitions.
- Implement realistic interactive 2D components.
- Implement automatic component integration.

Priority P1:

- Expand the documented component library.
- Improve dynamic component discovery.
- Improve source-backed datasheet processing.
- Implement component information inspectors.
- Implement board-specific internal connection intelligence.
- Improve wiring and pin selection.

Priority P2:

- Implement optional 3D component visualization.
- Expand visual component asset coverage.
- Improve scalable asset management.
- Implement additional import adapters.

Priority P3:

- Strengthen electrical validation.
- Integrate power analysis.
- Integrate firmware generation.
- Verify existing Firmware Studio progress.
- Expand actual compiler support.

Priority P4:

- Expand electrical simulation.
- Implement supported behavioral models.
- Expand virtual instruments.
- Improve digital twin capabilities.

Priority P5:

- Expand advanced AI architecture workflows.
- Improve PCB interoperability.
- Extend collaborative capabilities.

This revised sequence overrides conflicting priority ordering in the original master directive, while preserving all original product requirements.

The application must first become genuinely useful for basic electronic circuit design before attempting advanced engineering features.

---

# SECTION 65 — IMMEDIATE IMPLEMENTATION AND COMPETITION EVIDENCE

Begin actual implementation now.

Do not respond merely with another theoretical development plan.

Perform the following operations in the current repository:

1. Read the existing 45-section master directive.
2. Read AGENTS.md.
3. Inspect the current component database and component rendering system.
4. Inspect existing project schemas.
5. Identify why users are currently required to manually enter GPIO information.
6. Identify suitable legal external component libraries.
7. Design reusable import adapters.
8. Implement or migrate toward a unified component definition schema.
9. Implement a variant-aware component selection interface.
10. Implement the component asset and connector architecture.
11. Create a complete, source-backed reference profile for an exact ESP32-S3 development board.
12. Create complete reference profiles for documented DS3231 and DRV8833 module variants.
13. Integrate these reference profiles into Circuit Studio.
14. Verify automatic pin loading.
15. Verify interactive wire connections.
16. Verify save and reload behavior.
17. Run meaningful automated tests.
18. Perform browser verification where available.
19. Fix discovered regressions.
20. Update all relevant engineering documentation.

Maintain the existing competition compliance protocol.

Record:

- Actual libraries investigated.
- License verification.
- Imported component counts.
- Component data sources.
- Engineering decisions.
- Original owner requirements.
- Changed files.
- Test commands.
- Test results.
- Screenshots where available.
- Git commit references.
- Known limitations.
- Codex session evidence.
- Next actionable development task.

Update AGENTS.md, IMPLEMENTATION_STATUS.md, CHANGELOG.md, the daily development journal and the Codex Evidence Pack.

Do not fabricate component data, screenshots, simulation results, test results or development history.

Do not prioritize artificial component quantity over accurate, functional component profiles.

Do not declare the component system complete until users can select documented electronic hardware and immediately work with its visual representation and electrical connections without manually entering known GPIO or pin information.

The mandatory objective is to establish a professional, reusable, self-expanding component infrastructure capable of supporting a substantial electronics engineering ecosystem.

Start implementation immediately.
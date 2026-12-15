# CRITICAL ARCHITECTURAL CORRECTION — READ CAREFULLY

You are misunderstanding a fundamental requirement of CircuitMind AI.

I am not asking you to implement individual ESP32-S3, ESP32-C3, ESP32-P4, DS3231 or DRV8833 components through separate model-specific implementations.

I am asking you to implement a universal, reusable, data-driven electronics component platform comparable to Cirkit Designer, combined with our previously specified autonomous hardware engineering intelligence.

Preserve all previous master specifications, architecture requirements, security requirements, agent skills and GeeksforGeeks competition evidence protocols.

This instruction clarifies the implementation architecture and overrides any conflicting component-specific implementation approach.

## 1. Stop component-specific development

Before making further application code changes, inspect the existing implementation.

Determine whether you have introduced:

- Hardcoded board definitions.
- Component-specific rendering logic.
- Component-specific wiring logic.
- Manually configured GPIO counts.
- Separate UI implementations for individual boards.
- Hardcoded component graphics.
- Duplicate pinout information.
- Component-specific conditional branches.
- Independent electrical definitions across different modules.

Identify which parts are legitimate component data and which parts are incorrectly hardcoded application behavior.

Component-specific metadata is acceptable.

Component-specific rendering and wiring implementations must not be required merely to add another electronic component.

Perform a read-only architectural audit first.

## 2. Implement an engine, not individual components

The application must support new component types through structured data.

The core application must not require source-code modifications each time a new electronic component is added.

For example, adding a new microcontroller should require a valid component definition and its supported assets, not a new frontend rendering function.

Adding an unfamiliar sensor should use the same component infrastructure.

Adding a new motor driver should use the same connector and electrical netlist infrastructure.

The universal engine must support arbitrary supported physical pin counts, component dimensions, connector arrangements and electrical characteristics.

## 3. Required universal architecture

Implement or migrate toward the following independent but interconnected modules:

- Universal Component Registry.
- Component Identity Resolver.
- Component Family and Variant Resolver.
- Universal Component Schema.
- Component Documentation Discovery.
- Datasheet Intelligence.
- Component Asset Registry.
- External Library Import Engine.
- Physical Connector Engine.
- Universal Component Renderer.
- Electrical Netlist Engine.
- Engineering Dependency Engine.
- CircuitGuard.
- AI Engineering Reviewer.

All modules must operate on the same versioned component definitions.

Do not duplicate electrical metadata between these modules.

## 4. Universal component definition

Every component must be representable using structured data containing applicable fields for:

- Identity.
- Manufacturer.
- Component family.
- Exact variant.
- Hardware revision.
- Physical dimensions.
- Product photograph.
- Interactive component graphics.
- Physical connector locations.
- Physical pin definitions.
- Logical signals.
- GPIO capabilities.
- Power pins.
- Ground pins.
- Electrical specifications.
- Internal connections.
- Communication interfaces.
- Firmware compatibility.
- Supporting component requirements.
- Datasheet evidence.
- Optional 3D assets.
- Optional simulation models.

The schema must support microcontrollers, microprocessors, sensors, batteries, motor drivers, passive components, connectors and other electronic hardware without introducing a different fundamental renderer for each category.

Unknown specifications must remain explicitly unknown.

## 5. Universal component search experience

When a user searches for any electronic component, the application must follow this workflow:

Search input
→ Normalize component name
→ Search existing engineering profiles
→ Search indexed supplier listings
→ Resolve manufacturer and component family
→ Identify available variants
→ Display exact variant selection
→ Load existing documented profile or initiate discovery
→ Display component images and specifications
→ Allow component placement.

Searching ESP32-S3, ESP32-P4, ESP32-C3 or ESP32-C6 must use the same search and variant resolution engine.

Searching DS3231, DRV8833, INA219 or an unfamiliar component must also use that engine.

Do not implement a separate search workflow for every component.

## 6. Automatic pin intelligence

When the user selects a documented component, automatically load:

- Physical header positions.
- Pin labels.
- Exposed GPIOs.
- Available ground pins.
- Available power pins.
- 3.3V terminals.
- 5V terminals.
- Logical signals.
- UART capabilities.
- I2C capabilities.
- SPI capabilities.
- Other supported interfaces.
- Reserved pins.
- Internal board connections.

Calculate pin counts from structured pin definitions.

Do not require manual GPIO-count entry for documented hardware.

Manual pin creation should only be a fallback for custom or insufficiently documented components.

## 7. Dynamic unfamiliar component workflow

When an exact component is unavailable locally:

1. Attempt permitted external component discovery.
2. Identify the exact manufacturer and variant.
3. Retrieve available official documentation.
4. Retrieve appropriately licensed component assets where available.
5. Extract documented physical pin information.
6. Extract relevant electrical specifications.
7. Extract supporting component requirements.
8. Generate a structured provisional component definition.
9. Validate its structure and evidence.
10. Generate an interactive representation.
11. Allow the component to enter the same universal circuit editor.
12. Cache the resulting profile for future use.

This workflow must not require modifications to the frontend source code.

If documentation is incomplete, present the missing information and allow appropriate provisional use.

Never invent physical pin positions or electrical specifications.

## 8. Universal rendering engine

The circuit editor must render components from structured definitions.

It should consume:

- Component dimensions.
- SVG or supported visual asset.
- Connector identifiers.
- Connector coordinates.
- Pin labels.
- Orientation.
- Electrical pin references.

Use a generic component renderer.

Do not use separate ESP32-S3, ESP32-P4, DS3231 or DRV8833 rendering functions merely because their shapes or pin arrangements differ.

Support:

- Component placement.
- Dragging.
- Rotation.
- Zoom.
- Pin highlighting.
- Interactive connection points.
- Wire attachment.
- Wire movement.
- Component inspection.
- Project persistence.

All supported components must share the same wiring infrastructure.

## 9. Cirkit Designer-style user experience

Prioritize the actual user-facing workflow.

The main workspace must contain:

Left panel:
- Searchable visual component library.
- Component categories.
- Component thumbnails.
- Exact hardware variants.
- Component discovery options.

Center:
- Professional interactive circuit canvas.
- Realistic component representations.
- Physical pins.
- Interactive wires.
- Zoom and pan.
- Grid snapping.
- Component movement and rotation.

Right panel:
- Selected component information.
- Automatic pinout information.
- Electrical characteristics.
- Documentation links.
- Internal connections.
- Engineering warnings.
- Missing component requirements.

Top toolbar:
- Project management.
- Undo and redo.
- Wiring tools.
- Engineering scan.
- Firmware tools.
- Export.

Use an original interface, not a direct copy of Cirkit Designer.

The user should be able to select components and begin wiring immediately without manually defining known pin information.

## 10. External component library import

Investigate and use suitable licensed component datasets and import mechanisms.

Implement reusable import adapters rather than manually constructing every component.

Evaluate:

- Fritzing component definitions.
- KiCad symbols and footprints.
- KiCad 3D assets.
- Manufacturer hardware repositories.
- Documented development board resources.
- Licensed community component libraries.

Validate connector mappings, component identity, source evidence and asset licenses.

Imported components must become usable through the universal rendering engine without adding component-specific frontend code.

## 11. Autonomous engineering intelligence

Connect the universal component engine to our previously specified hardware safety and recursive dependency intelligence.

Whenever a supported component is added, automatically investigate relevant requirements for:

- Power supplies.
- Regulators.
- Level shifting.
- Voltage dividers.
- Pull-up resistors.
- Decoupling capacitors.
- Protection circuits.
- Current requirements.
- Supporting components.
- Communication interfaces.
- Internal board circuitry.

Evaluate the actual project context.

Do not recommend duplicate supporting components if the requirement is already satisfied.

After adding a recommended component, recursively evaluate its own requirements.

The Scan Entire Project feature must inspect the complete project rather than only predefined components.

The integrated AI reviewer must use the structured project and source-backed engineering information.

## 12. Mandatory generalization acceptance test

This is the most important acceptance criterion.

After implementing the universal component engine, freeze its application logic.

Create or import a valid component definition for a component that was not used during engine development.

Do not modify the rendering engine, wiring engine or frontend source code to support that new component.

Verify that the application can:

1. Discover or import the new component.
2. Display its available visual representation.
3. Load its documented pins.
4. Display available electrical information.
5. Place it on the circuit canvas.
6. Connect wires to its physical pins.
7. Move and rotate the component.
8. Save and reload the project.
9. Run applicable engineering validation.

Repeat the test with multiple substantially different component categories.

If adding a valid new component requires component-specific application code, the universal engine has not achieved its intended objective.

New simulation models or genuinely new electrical behaviors may require additional model adapters, but basic component placement, rendering and wiring must remain generic.

## 13. Anti-hardcoding requirements

Do not:

- Hardcode GPIO counts into UI components.
- Create one wiring engine per board.
- Create one renderer per manufacturer.
- Maintain separate pin definitions for Firmware Studio and CircuitGuard.
- Restrict the application to our example components.
- Treat a supplier listing as a complete engineering profile.
- Replace automatic discovery with a static dropdown containing only predefined examples.
- Use fake component data to demonstrate success.
- Mark the universal engine complete merely because three reference boards work.

Reference components are test fixtures.

They are not the final scope of the component engine.

## 14. Controlled implementation sequence

Before further implementation, present a concise architectural audit containing:

- Current architecture.
- Existing hardcoding.
- Existing reusable infrastructure.
- Required migration.
- Proposed affected files.
- Generalization strategy.
- Acceptance tests.
- Risks to existing functionality.

Do not modify application source code until I approve this architecture correction plan.

After approval, implement the universal engine incrementally.

Complete each milestone with actual verification before proceeding to unrelated advanced features.

Do not prioritize adding more example boards until the reusable infrastructure is established.

## 15. Browser-level verification

Do not rely only on automated unit-test counts.

Perform actual browser verification of the user workflow.

Capture genuine evidence showing:

- Component search.
- Variant selection.
- Automatic component loading.
- Automatic physical pin loading.
- Interactive wiring.
- Successful project persistence.
- Engineering warnings.
- Successful addition of previously unsupported components without component-specific frontend changes.

Report actual test commands and results.

If browser verification is unavailable, clearly state that limitation.

## 16. Persistent architectural instruction

Record the following invariant in AGENTS.md and the
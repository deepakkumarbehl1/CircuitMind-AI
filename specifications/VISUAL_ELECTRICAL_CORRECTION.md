# CRITICAL VISUAL AND ELECTRICAL ARCHITECTURE CORRECTION

Inspect the attached screenshot of the current CircuitMind AI application.

The current result is unacceptable as an accurate physical component representation.

You have rendered an ESP32-S3 development board as a generic green rectangle with a black MCU box and an incomplete row of sequential GPIO labels.

This is not the realistic physical circuit-design experience requested in my previous specifications.

## 1. Stop generating generic component illustrations as the default

Do not manually draw simplified rectangular PCB representations when appropriate documented physical assets are available.

Do not generate sequential GPIO labels.

Do not invent physical pin arrangements.

Do not treat a generic SVG placeholder as a completed realistic component.

## 2. Implement a universal physical asset importer

Investigate and implement reusable, license-compliant import adapters for:

- https://github.com/fritzing/fritzing-parts
- https://github.com/fritzing/fritzing-app/wiki/2.1-Part-file-format
- Manufacturer hardware design repositories.
- Appropriate licensed CAD and SVG libraries.
- Official development-board reference designs.

Prioritize physical breadboard-view assets rather than schematic symbols.

Automatically extract graphical assets, dimensions, connector identifiers, terminal coordinates, connector labels and available metadata.

Preserve licensing and attribution.

## 3. Correct the asset-selection pipeline

Use the following priority:

1. Exact licensed physical SVG asset.
2. Exact licensed manufacturer CAD representation.
3. Appropriate licensed open-hardware component graphics.
4. Documented PCB layout rendering.
5. Permitted photographs with accurately mapped connector overlays.
6. Datasheet-derived physical illustrations.
7. Explicitly labelled provisional placeholders.

Never silently replace an available accurate component asset with a generic rectangle.

Never use an image of a different board variant as an exact representation.

## 4. Implement one universal renderer

The renderer must consume structured component definitions rather than contain separate drawing functions for individual products.

Every component definition must support:

- Physical visual asset.
- Dimensions.
- Connector coordinates.
- Physical pin identifiers.
- Pin labels.
- Logical GPIO identifiers.
- Electrical roles.
- Internal connections.
- Exact component variant.
- Documentation and evidence.
- Verification status.

The same rendering engine must support all electronic component categories.

Adding a new component definition must not require modification of the general-purpose rendering engine.

## 5. Correct physical pin placement

Verify the selected ESP32-S3-DevKitC-1 v1.1 against official Espressif documentation:

https://documentation.espressif.com/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html

This particular board has two 22-position headers.

Verify the complete physical header arrangement, power terminals, ground terminals, TX/RX connections, GPIO labels, internal peripherals and memory-dependent restrictions.

Do not confuse total physical header positions with available GPIO count.

Apply the same documentation-backed verification process to every supported component.

The ESP32-S3 is a regression test for the universal engine, not the only component you should implement.

## 6. Redesign Circuit Studio as a professional engineering workspace

The existing circuit canvas is confined inside a dashboard card.

Create a dedicated full-screen Circuit Studio workspace.

Include:

- Persistent searchable visual component library on the left.
- Large interactive circuit canvas in the center.
- Component inspector and engineering findings on the right.
- Compact engineering toolbar at the top.
- Resizable panels.
- Zoom, pan and grid controls.
- Undo and redo.
- Interactive physical wiring.
- Component movement and rotation.

Keep the existing dashboard available separately.

Do not allow decorative glassmorphism panels to consume the primary engineering workspace.

## 7. Universal wiring behavior

Wires must attach to actual documented connector locations.

A wire must reference stable component-instance and connector identifiers.

When a component moves or rotates, its attached wires must follow the corresponding physical terminals.

All electrical connections must be represented in the shared netlist.

## 8. Scalable component asset management

Do not download or load lakhs of full-resolution component images into browser memory.

Implement:

- Optimized thumbnails.
- Lazy asset loading.
- Indexed search.
- On-demand imports.
- Asset caching.
- Content hashing.
- Deduplication.
- SVG sanitization.
- Pagination or virtualized search results.

Maintain separate counts for supplier listings, schematic symbols, physical assets and interactive engineering components.

## 9. Generalization verification

After completing the generic engine, freeze its rendering and wiring logic.

Import previously unsupported components from at least five distinct categories.

Verify that they can be displayed, placed, wired, moved, rotated and saved without adding component-specific application logic.

If a new component requires a separate renderer, the architecture fails this acceptance test.

## 10. Browser acceptance criteria

Show me genuine screenshots of the actual working Circuit Studio containing:

- A realistic documented microcontroller.
- A realistic sensor module.
- A realistic motor driver.
- A resistor.
- A power component.
- Correct physical connector labels.
- Wires attached to actual terminals.
- Multiple components connected together.
- Component movement with connections preserved.
- Saved and reopened circuits.

Do not show only isolated preview cards.

Do not claim success based solely on unit tests.

Verify the actual localhost browser experience.

## 11. Integration requirements

Preserve all previous master specifications, autonomous hardware safety intelligence, recursive component dependency analysis, security controls, project memory and GeeksforGeeks competition documentation.

Connect the physical component engine to the existing CircuitGuard engine.

Do not divert development toward unrelated features.

The immediate task is to establish a reusable, realistic and electrically accurate physical circuit-design workspace.

Do not respond with another theoretical explanation. Implement and verify the actual workflow.
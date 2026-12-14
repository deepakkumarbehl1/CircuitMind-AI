# CRITICAL EXECUTION RESET

Stop expanding unrelated features.

I have repeatedly explained my product vision, but your implementation continues to deliver individual previews, predefined components and partial functionality instead of a complete universal visual circuit-design experience.

You have already acknowledged this architectural problem several times.

I do not need another explanation of what you intend to implement.

I need actual working functionality that satisfies the following acceptance criteria.

Preserve all existing master specifications, architecture documents, security requirements, hardware safety intelligence, agent skills and GeeksforGeeks competition evidence.

## 1. SINGLE ACTIVE MISSION

Your only active product-development milestone is:

UNIVERSAL PHYSICAL COMPONENT AND INTERACTIVE CIRCUIT ENGINE.

Temporarily suspend unrelated dashboard improvements, advanced simulation, additional authentication features, PCB design and other nonessential feature expansion.

Do not disable or remove existing security controls.

## 2. UNDERSTAND THE REQUIRED USER EXPERIENCE

When I open Circuit Studio and create a blank project:

1. I see a searchable visual component library.
2. I search for any electronic component.
3. I see available exact component variants.
4. Each available visual component displays a recognizable thumbnail.
5. I select a specific variant.
6. The actual component appears on the central circuit canvas.
7. It resembles the physical electronic component.
8. Its documented physical pins and labels are visible.
9. I can attach wires directly to those pins.
10. Moving or rotating the component preserves its electrical connections.
11. Its documented electrical information loads automatically.
12. I can save and reopen the project without losing connections.
13. CircuitGuard evaluates the resulting electrical circuit.

This must be the actual circuit-building experience, not a separate preview demonstration.

## 3. WHAT IS UNACCEPTABLE

Do not consider the milestone complete if:

- Components appear only in a separate preview panel.
- Documented boards appear as generic rectangular placeholders despite suitable assets being available.
- Users must manually enter known GPIO counts.
- Physical header positions are missing.
- Pin labels do not correspond to the correct board variant.
- Wires attach randomly to component bodies.
- Only ESP32-S3 or other predefined examples work.
- Adding another documented component requires a new rendering function.
- The legacy canvas remains the default circuit-building interface.
- Automated tests pass but the actual browser experience remains incomplete.

## 4. INVESTIGATE EXISTING REUSABLE COMPONENT LIBRARIES

Prioritize investigation of:

https://github.com/fritzing/fritzing-parts

https://github.com/fritzing/fritzing-app/wiki/2.1-Part-file-format

https://gitlab.com/kicad/libraries

Investigate Fritzing's physical breadboard SVG graphics and connector definitions.

Implement a reusable import adapter capable of extracting:

- Component identity.
- Component category.
- Physical graphics.
- Connector IDs.
- Connector names.
- Connector coordinates.
- Available terminal definitions.
- Internal connection relationships where explicitly provided.
- Asset attribution.
- License information.

Validate applicable licensing before importing or redistributing assets.

Do not manually redraw components when an appropriate legally reusable asset is available.

KiCad schematic symbols and physical component graphics must be treated as separate capabilities.

## 5. UNIVERSAL COMPONENT RENDERING CONTRACT

Implement one reusable rendering infrastructure.

Every component definition must provide applicable data for:

- Component identity.
- Exact variant.
- Visual asset.
- Physical dimensions.
- Connector identifiers.
- Connector coordinates.
- Pin labels.
- Pin numbers.
- Electrical roles.
- Source evidence.
- Verification status.

The renderer must consume this data without requiring model-specific application code.

The same renderer must support controllers, sensors, drivers, displays, batteries, regulators, resistors, capacitors, connectors and newly imported components.

Specialized reusable graphical primitives are acceptable.

Separate application implementations for every product are not acceptable.

## 6. AUTOMATIC PHYSICAL PIN LOADING

Load documented physical pin definitions automatically.

Distinguish:

- Total physical terminals.
- Exposed GPIO signals.
- Reserved GPIO signals.
- Currently available GPIOs.
- Ground terminals.
- Power terminals.
- Internally connected terminals.

As a regression test, verify the ESP32-S3-DevKitC-1 v1.1 against its official J1 and J3 header documentation.

The previously reported 21-pin representation must not be considered a complete physical header map.

Apply the same source-verification procedure to every supported component family.

Never invent missing pin information.

## 7. GENERIC WIRING ENGINE

All wires must connect stable component-instance IDs and physical connector IDs.

Do not use arbitrary screen coordinates as the authoritative electrical connection.

Visual coordinates must be derived from the component position, rotation and connector definition.

Implement:

- Wire creation.
- Wire deletion.
- Wire reconnection.
- Component movement.
- Component rotation.
- Pin highlighting.
- Junctions where supported.
- Undo and redo.
- Electrical net persistence.

The shared netlist must remain synchronized with the visible circuit.

## 8. LARGE COMPONENT LIBRARY STRATEGY

Design for hundreds of thousands of searchable records without requiring a multi-gigabyte browser download.

Implement:

- Indexed component search.
- Optimized thumbnails.
- Lazy-loaded component assets.
- On-demand component retrieval.
- Asset caching.
- Content-based deduplication.
- Pagination or virtualization.
- Component identity resolution.
- Exact variant selection.

Distinguish supplier listings, schematic symbols, interactive physical components and fully documented engineering profiles.

Do not inflate coverage statistics.

## 9. UNKNOWN COMPONENT WORKFLOW

If a component does not exist in the local engineering registry:

Search permitted external sources, identify the exact variant, retrieve available documentation and licensed assets, extract supported connector definitions, validate the evidence and create a provisional component definition.

Use the same generic renderer and wiring engine.

If exact information is unavailable, explicitly identify what is missing.

Do not fabricate realistic graphics or electrical mappings and present them as accurate.

Manual pin definition is a fallback, not the default experience for documented hardware.

## 10. MANDATORY BLIND GENERALIZATION TEST

After implementing the renderer and import adapter, freeze the general-purpose application logic.

Introduce previously unsupported component definitions from at least five different component categories.

Do not modify the renderer, wiring engine or frontend application logic specifically for those components.

Verify that the application can:

- Import them.
- Display their graphics.
- Load their pins.
- Place them on the canvas.
- Connect wires.
- Move and rotate them.
- Save and reload them.
- Perform supported electrical checks.

If model-specific application changes are necessary for basic placement and wiring, the generalization test fails.

## 11. REAL BROWSER ACCEPTANCE TEST

Use the actual localhost application and verify the complete workflow from a blank project.

Capture genuine screenshots of:

1. Visual component search.
2. Exact variant selection.
3. Realistic components placed on the canvas.
4. Visible physical pin labels.
5. Wires connected directly to physical connectors.
6. Multiple substantially different component categories.
7. Components moved and rotated with wiring preserved.
8. The saved and reopened circuit.
9. CircuitGuard findings.

Do not substitute screenshots of component preview cards for screenshots of the actual circuit canvas.

Use Playwright or available browser automation for repeatable verification.

If browser verification is blocked, report the blocker and do not claim acceptance.

## 12. CONNECT TO CIRCUITGUARD

Once the visual workflow works, integrate it with the existing electrical graph and engineering dependency engine.

Verify that component pins, electrical data and actual net connections are available to CircuitGuard.

Preserve autonomous missing-component detection, recursive dependency resolution, power analysis and the planned inbuilt AI engineering reviewer.

These capabilities must consume the same component definitions used by the visual editor.

## 13. IMPLEMENTATION SEQUENCE

Execute in this exact dependency order:

Phase A: Inspect and stabilize the existing application.

Phase B: Implement reusable physical component importing and asset mapping.

Phase C: Activate the universal renderer in the actual Circuit Studio.

Phase D: Implement and verify generic physical connector wiring.

Phase E: Verify project persistence and undo/redo.

Phase F: Perform blind generalization testing.

Phase G: Integrate and verify CircuitGuard.

Phase H: Expand component coverage using the reusable infrastructure.

Do not divert to unrelated milestones.

## 14. REPORT ONLY MEASURABLE PROGRESS

For each completed phase, report:

- Files changed.
- Actual implemented functionality.
- Tests executed.
- Tests passed or failed.
- Browser verification results.
- Number of usable interactive physical components.
- Number of incomplete component definitions.
- Known limitations.
- Remaining acceptance criteria.

Do not use arbitrary completion percentages.

Do not confuse successful unit tests with successful user experience verification.

## 15. PERMANENT EXECUTION RULE

Add this milestone and its acceptance criteria to AGENTS.md and the requirements registry.

This instruction controls the current implementation priority. It does not delete previous product requirements.

Maintain Git history, development records, security checks, original prompts and GeeksforGeeks competition evidence.

Do not produce another lengthy architectural proposal.

Perform the implementation.

The milestone is complete only when a user can search, select, place and physically wire documented components through a reusable data-driven engine in the actual Circuit Studio.
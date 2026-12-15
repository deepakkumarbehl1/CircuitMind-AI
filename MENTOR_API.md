# CircuitMind Engineering Mentor API

`mentor.js` is a UI-independent, deterministic orchestration layer. It does not own the component registry, CircuitGuard, simulation, firmware or correction engines. It reads their current contracts and returns bounded, evidence-aware results.

## Stable browser/Node interface

`window.CircuitMindMentor` and `require('./mentor')` expose the same versioned API:

- `createProjectContext({ circuit, audit, simulation, registry })` — returns a versioned context snapshot. It does not mutate the project or transmit data.
- `extractRequirements(brief, registry)` — parses a bounded natural-language brief into named components, quantities, boards, voltages, currents, interfaces, goals and explicit unknowns.
- `recommendComponents(requirements, registry)` / `hardwarePurchasingRecommendations(brief, registry)` — matches requested parts to the supplied registry. Unmatched requests are returned as `discovery-needed`; no electrical rating or variant is invented.
- `planArchitecture(requirements, circuit, recommendations)` / `architectureProposal(context, requirements)` — groups controller, sensors, actuators, power and communication interfaces and identifies pending assignments.
- `pinSnapshot(circuit)` and `gpioRecommendations(circuit, snapshot)` — report occupied/free pins, conflicts, unassigned signals and candidate assignments. Candidates are marked `review` unless the circuit contains documented pin capabilities.
- `explainFindings(findings)` — converts CircuitGuard/dependency findings into beginner wording while retaining severity, rule, affected terminals, action and source evidence.
- `troubleshooting(context)` — combines those warnings with actual simulation or instrument results. Missing measurements remain `not-run` or `failed`; the mentor never fabricates readings.
- `wiringTable(circuit)` — emits a reusable wiring table for UI, export or documentation consumers.
- `approvedActions(context)` — returns only approval-gated proposals. Existing correction plans remain reversible and are not applied by this module.
- `buildMentorResponse({ prompt, circuit, registry, audit, simulation, correctionPlan })` — returns the complete local response: beginner explanation, architecture, recommendations, warnings, wiring/BOM/assembly artifacts, firmware preflight state, simulation state and approval-gated proposals.

## Evidence and security contract

- The local response is labelled `source: "local-rule-based"`.
- Unknown, conflicting or missing electrical evidence remains unresolved.
- Registry matches retain source, license, artwork and terminal counts where available.
- External AI is optional and is intentionally outside this module. The existing owner-scoped `/explain` route may consume a bounded summary supplied by a coordinated UI.
- Proposals are descriptive only. A UI must present the existing correction preview, obtain explicit approval and use its undo/persistence workflow.
- Inputs are bounded; the mentor does not store credentials, call external URLs or mutate project state.

## Integration boundary

The component-library importer, generated assets and shared visual layout are deliberately not modified by this milestone. A later UI thread can consume this API through the static `/mentor.js` resource and choose its own presentation.

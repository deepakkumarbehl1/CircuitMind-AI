# Smart Hardware Warning System integration handoff

Branch: `codex/smart-hardware-warning`  
Base: `f5d33d1`  
Frontend ownership: `codex/p2p3-integration`

## Backend contract

`warning-coordinator.js` exports:

- `createWarningCoordinator({advisor, evaluateCircuit?, evaluatePurchase?})`
- `normalizeWarning(item, lifecycle)`
- `warningId(item)`
- `severity(value)`
- `LIFECYCLES`

The coordinator accepts existing Advisor/CircuitGuard/power-tree reports and returns:

```js
{
  lifecycle,
  generation,
  warnings: WarningContract[],
  resolved: WarningContract[],
  report,
  counts: {active, resolved},
  coverage
}
```

Each warning contains a stable `id`, `ruleId`, normalized severity, affected components/terminals/nets/power domains, trigger data, explanation, corrective recommendations, evidence provenance, confidence, lifecycle source, verification and resolution state.

## Required frontend integration points

The frontend should instantiate one coordinator per project context and call:

- `evaluate(..., 'selection')` after a component is selected.
- `evaluate(..., 'pre-purchase')` for `analyzePurchase()` results.
- `evaluate(..., 'placement')` after committed placement.
- `evaluate(..., 'wiring')` after a committed wire edit, never on pointer movement.
- `evaluate(..., 'value-change')`, `'power-source-change'`, `'controller-change'` and `'removal'` after their respective committed edits.
- `evaluate(..., 'simulation-readiness')`, `'firmware-readiness'` and `'final-review'` before those workflows.

Use `schedule()` for debounced user edits and `evaluateAsync()`/`cancel()` when a newer project generation supersedes an in-flight evaluation. Render only results whose generation matches the current project state. Never apply a correction automatically; dispatch the existing approval-gated correction preview flow.

No breaking changes are required to `analyzePurchase()`. The coordinator is additive and can consume the current Advisor report. The frontend must preserve existing Mentor tabs and may expose the normalized warnings through the existing compatibility, BOM, troubleshooting and corrections surfaces.

## Load order and dependencies

Load `warning-coordinator.js` after `hardware-advisor.js`, `electrical-safety.js`, `power-tree.js` and dependency rules are available. It has no new npm dependency, persistence schema, database migration or network requirement.

## Known limits

The coordinator does not invent electrical data or add new component-specific rules. Coverage remains bounded by existing source-backed profiles and engine rules. Direct browser loopback and physical hardware acceptance remain separate environment limitations. Frontend browser acceptance is required after integration.

## Engine coverage audit

The underlying engines, rather than the coordinator, are authoritative for rule coverage. Existing source/test evidence covers MOSFET on-state conditions, motor running/startup/stall and driver limits, regulator input/output/efficiency/current/thermal checks, battery charging/protection/balancing, GPIO/ADC/PWM/mux/boot sensitivity, SPI/UART/I²C, common-ground uncertainty and recursive supporting dependencies. Servo transient, LED-strip peak-current and cable/connector current/polarity checks are generic power/terminal checks or remain evidence-limited; they are not claimed as dedicated manufacturer-specific rules. Unknown values remain `Unknown` and intentional isolation is accepted only when explicitly documented.

The coordinator tests separately verify that identical component models with different instance identities receive different warning IDs, stale asynchronous results cannot replace newer results, and incomplete wiring does not create an invented warning.

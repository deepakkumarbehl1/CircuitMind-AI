# Smart Hardware Warning System acceptance

Checkpoint: `codex/p2p3-integration` (post-portability integration)

The warning system is an orchestration boundary over the existing CircuitGuard,
power-tree, dependency and Smart Hardware Advisor engines. It does not invent a
second electrical validator and it never mutates a circuit without an existing
approval action.

| Lifecycle | User-facing integration | Evidence |
|---|---|---|
| Selection / placement | Studio schedules contextual evaluation after selecting or placing a generic physical component | `studio.js`, `canvas.js`; coordinator lifecycle tests |
| Wiring / value / power-source / controller changes | Physical terminal edits and inspector changes debounce evaluation and replace stale generations | `studio.js`; `warning-coordinator.test.js` stale/debounce test |
| Removal | Removing a component evaluates the changed circuit and exposes resolved findings | `tools/browser-warning-acceptance.cjs` |
| Pre-purchase | Advisor report is forwarded to the warning panel and Mentor context | `mentor-ui.js`; browser acceptance: 3 findings, 1 requirement |
| Simulation / firmware readiness | Existing simulation and firmware entry points request contextual evaluation | `studio.js`, `editor.js` |
| Final review | Scan and Review use the same coordinator and warning panel | `startup.js`, `studio.js` |

## Browser evidence

`node tools/browser-warning-acceptance.cjs` uses handler-routed Chromium (the
documented direct-loopback restriction remains unchanged). It placed the actual
HC-SR04 physical variant, connected its documented ECHO terminal to an ESP32-S3
GPIO through the production canvas, supplied source-backed operating evidence,
and obtained a real `CM-PIN-001` CircuitGuard critical finding. The panel showed
the count and severity, the Locate action focused the affected terminal, and
removing the physical wire produced one resolved warning. Pre-purchase analysis
was forwarded into Mentor, the saved circuit was reloaded and re-evaluated, and
the panel remained visible at 390×844. Page errors and failed requests were both
empty.

## Known limits

- Direct localhost socket acceptance and physical hardware remain in the
  external acceptance backlog.
- Incomplete wiring or unknown ratings stay explicit and are not certified safe.
- OCR, live external retrieval and component-specific rules not covered by the
  existing engines remain separate milestones.

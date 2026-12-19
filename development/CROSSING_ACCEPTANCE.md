# Explicit wire-crossing acceptance

Command: `node tools/browser-crossing-acceptance.cjs`

Handler-routed Chromium loaded a seeded diagonal two-wire fixture through the
production Studio canvas. The crossing initially rendered as a separate
crossing marker (`data-connected=false`). Activating that marker created one
explicit electrical junction (`virtualEdgesAfterConnect=1`), persisted it
through a full reload, and a second activation removed the junction
(`virtualEdgesAfterSeparate=0`). The run reported zero page errors and failed
requests.

The renderer remains generic: crossing identity is derived from the two wire
endpoint signatures, and `components.js` exposes the same virtual junction to
the shared netlist/CircuitGuard edge reader. No component-specific code or
automatic crossing connection is used.

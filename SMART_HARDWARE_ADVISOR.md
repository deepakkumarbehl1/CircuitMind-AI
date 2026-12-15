# Smart Hardware Advisor contract

`hardware-advisor.js` is an independent, offline-capable orchestration module. It does not register itself with Studio and does not edit the shared Mentor, UI, importer, registry, simulation, or electrical files.

## Integration boundary

Inject the existing `inspectElectricalSafety`, `analyzePowerTree`, `resolveDependencies`, registry, and profiles implementations into `createHardwareAdvisor`. The returned `advisor.adapter(context)` exposes the existing Mentor tabs: recommendations, architecture, compatibility, bom, troubleshooting, and corrections.

CircuitGuard and the power-tree solver remain authoritative. Unknown or conflicting evidence stays unknown; margins require finite numeric actuals and documented limits. Supplier links and alternatives appear only when source records provide them. Prices and stock are never fabricated. Corrections are previews only and must use the existing approval boundary.

The first thread can register this adapter with the Mentor dock when its engine integration is ready; no shared source edits are required.

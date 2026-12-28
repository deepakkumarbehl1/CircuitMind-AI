# Verified-profile registry browser audit

The deterministic runtime audit currently discovers 148 fully verified profiles: 140 manufacturer device profiles and 8 board profiles. The registry-driven browser harness is retained at `tools/browser-verified-profile-audit.cjs` so the entire set can be replayed without hand-selecting components.

## Browser status

The focused exact-profile browser batch remains verified: 23 profiles, ten manufacturer-review checks each, save/reload persistence and zero page errors (`tools/browser-exact-ic-batch.cjs`).

Two bounded attempts were made to run the registry-wide harness. Both stopped before the first profile because the served page never reached `document.documentElement.dataset.startup === "ready"`; Playwright timed out while waiting for the startup state. No profile is counted as browser-verified by this audit, and no failure is attributed to a component definition. The harness records this as an external browser-startup acceptance item rather than converting deterministic registry results into a browser claim.

## Current deterministic coverage

- Searchable records: 6,104
- Source-backed profiles: 1,216
- Fully verified profiles: 148 (140 devices, 8 boards)
- Partial profiles: 1,068
- Unverified profiles: 4,888
- Manufacturer package pinout matches: 141

The remaining queue is intentionally not promoted without exact source, variant, geometry and terminal evidence.

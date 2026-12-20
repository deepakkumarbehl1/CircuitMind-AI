# Engineering corrections integration handoff

## Isolated history

Integrate these commits in order after coordinating with the first frontend instance:

1. `0493c89` — engineering safety and firmware integration
2. `dead283` — content-discovered component libraries
3. `beeda50` — practical category coverage matrix
4. `3a7d5e7` — portable browser dependency resolution
5. `0dfda35` — physical component gaps and source collections
6. `d0beb29` — exact source-backed practical electrical profiles and capability matrix
7. pending local milestone — additive pre-purchase Advisor analysis and tests

The current pending milestone contains `hardware-advisor.js`, `hardware-advisor.test.js` and this updated handoff. The prior profile milestone is committed as `d0beb29`; the new pre-purchase tests pass 18/18 focused tests.

## Integration contracts

- Preserve the generic catalog/renderer/wiring path and the current frontend instance's protected files.
- Keep `imported-library.js` provenance and duplicate-search behavior unchanged.
- Load `electrical-profiles.js` only as an optional source-backed enrichment map; unmatched variants remain unknown.
- Retain `tools/registry-audit.cjs`'s separate electrically documented count.
- Keep `NODE_PATH`/portable dependency resolution behavior from `3a7d5e7`.
- The additive `createHardwareAdvisor(...).analyzePurchase(input)` API accepts `proposedComponents`, `intendedFunctionality`, `powerSource`, `controller` and `availableInventory`. It returns `mode:'pre-purchase'`, classified `requirements`, `prePurchaseFindings`, `inventoryGaps` and the existing `bom`/`compatibility`/`powerTree` fields. It does not claim supplier prices, stock or availability.
- Existing frontend contracts remain unchanged; a frontend may call `analyzePurchase` through the existing Advisor adapter and render the returned classifications. No frontend file was modified here.
- After integration, run `npm start` from the production checkout and use the existing handler-routed browser acceptance commands; do not claim direct localhost acceptance if the documented restriction remains.

## Remaining manual actions

- Coordinate the commit after Git index permissions are restored; do not delete or bypass a lock.
- Merge with the first instance only after its frontend milestone is complete, resolving shared documentation conflicts in favor of the latest canonical evidence.
- Re-run only the focused integration/browser checks required by the actual merge.
- Keep unavailable external collections, hardware validation and unsupported electrical models explicitly pending.
- The Advisor still needs broader source-backed profile coverage before it can make component-specific claims for the entire 8,732-variant registry.

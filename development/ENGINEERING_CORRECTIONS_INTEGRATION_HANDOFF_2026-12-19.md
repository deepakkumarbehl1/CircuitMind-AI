# Engineering corrections integration handoff

## Isolated history

Integrate these commits in order after coordinating with the first frontend instance:

1. `0493c89` — engineering safety and firmware integration
2. `dead283` — content-discovered component libraries
3. `beeda50` — practical category coverage matrix
4. `3a7d5e7` — portable browser dependency resolution
5. `0dfda35` — physical component gaps and source collections
6. pending local milestone — exact source-backed practical electrical profiles and capability matrix

The pending milestone currently contains `electrical-profiles.js`, `electrical-profiles.test.js`, `tools/registry-audit.cjs`, `development/SOURCE_BACKED_PROFILE_ENRICHMENT_2026-12-19.md`, this matrix and this handoff. It has passed 9 focused tests and the registry audit, but could not be committed because the worktree Git index lock path returned `Permission denied`.

## Integration contracts

- Preserve the generic catalog/renderer/wiring path and the current frontend instance's protected files.
- Keep `imported-library.js` provenance and duplicate-search behavior unchanged.
- Load `electrical-profiles.js` only as an optional source-backed enrichment map; unmatched variants remain unknown.
- Retain `tools/registry-audit.cjs`'s separate electrically documented count.
- Keep `NODE_PATH`/portable dependency resolution behavior from `3a7d5e7`.
- After integration, run `npm start` from the production checkout and use the existing handler-routed browser acceptance commands; do not claim direct localhost acceptance if the documented restriction remains.

## Remaining manual actions

- Coordinate the commit after Git index permissions are restored; do not delete or bypass a lock.
- Merge with the first instance only after its frontend milestone is complete, resolving shared documentation conflicts in favor of the latest canonical evidence.
- Re-run only the focused integration/browser checks required by the actual merge.
- Keep unavailable external collections, hardware validation and unsupported electrical models explicitly pending.

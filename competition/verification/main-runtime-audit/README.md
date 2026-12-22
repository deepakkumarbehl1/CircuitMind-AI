# Main runtime audit

Baseline `be8696fb`. The supplied historical component handoff and triage CSV were compared with the current source registry. The CSV SHA-256 is recorded in [external-triage.json](external-triage.json). Its 968 rows all matched source file, ID, name and terminal count. Flags overlap, and these matches do not prove correct artwork or electrical function. The ten priority cases in [browser-results.json](browser-results.json) were placed in the production canvas and their expected artwork paths and terminal counts checked. The historical 94 review-required cases are not certified by this sample.

## Reproduced issues and changes

- Production-only installation omitted `fflate`, although server startup resolves it. An isolated offline `npm ci --omit=dev` reproduced `MODULE_NOT_FOUND` before the dependency change and resolved it afterward. It is now a runtime dependency.
- Cold startup loaded the physical library and repair data before the dashboard. The files now load together on first opening the library, before the catalog is initialized. Failed loads can be retried.
- The Studio browser harness assumed the registry existed as soon as the drawer was visible. It now waits for initialization. Appearance, Review scan and Studio interactions passed in the actual interface.
- Static resources now negotiate gzip, revalidate by ETag and cache content-addressed artwork. Private API responses remain `no-store`. HTTP tests cover negotiation, exclusions, invalidation, HEAD and private responses.

## Measurements

See [before.json](before.json) and [after.json](after.json). Three Chrome contexts each performed a cold navigation and a same-context reload. Measurements are at the dashboard-ready marker, using Resource Timing and Navigation Timing. Cold and warm medians were 3,151 / 1,677 ms before and 974 / 467 ms after. Median transferred bytes were 20,073,899 / 20,073,899 before and 426,496 / 23,700 after. These are local observations; optional requests still in flight can affect the totals. The first library opening now pays its load cost on demand; its latency was not separately benchmarked.

The baseline used original server, HTML, startup and Studio files from `be8696fb` with the same remaining assets. The temporary baseline copies were removed after measurement. To reproduce on an independent checkout, run `node tools/browser-runtime-audit.cjs` with Chrome and the locked dependencies installed; copy that harness into the baseline checkout to measure the old version. Set `CIRCUITMIND_AUDIT_OUTPUT` to save results.

## Verification and limits

- `npm ci --offline` succeeded in an isolated dependency directory. The separate full baseline archive export failed for lack of disk space and was removed. The full regression and browser runs used the working repository, not a clean checkout.
- `node --test` passed 537/537. `node tools/verify-acceptance-gates.cjs` passed 109 gates and its 41 focused tests. `node tools/validate-evidence.cjs --mode development` passed with the existing unresolved submission warning.
- Production browser journeys passed for artwork priority cases, Studio placement/wiring/rotation/undo/redo/reload, release workspaces, pre-purchase advice and the wired demonstration including simulation, firmware view and export. See [browser-results.json](browser-results.json). Browser coverage is sampled and does not establish full electrical verification or exhaustive canvas placement.
- The supplied triage CSV is an external input. Run `node tools/compare-external-triage.cjs <path-to-CircuitMind-Audit-Triage.csv>` to repeat its source comparison. Source identity checks cannot resolve ambiguous artwork or missing manufacturer evidence by themselves.

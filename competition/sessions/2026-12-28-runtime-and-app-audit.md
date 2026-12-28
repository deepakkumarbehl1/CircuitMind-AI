# Runtime, startup and application audit

Date: 2026-12-28  
Branch: `main`

## Reproduced checks

- `require('./physical-assets.js')` succeeds and exposes `manifest`, `sanitizeSvg`, `assetRecord`, `fritzing` and `selectAsset`.
- `require('./virtual-lab.js')` succeeds and exposes the guarded Node-safe API.
- `require('./static-assets.js')` succeeds.
- `require('./account.js')` now succeeds from Node tooling; its browser-only DOM wiring is guarded and covered by `account-runtime.test.js`.

The broader import probe intentionally leaves `catalog.js`, `enrichment.js` and `enrichment-dashboard.js` as browser-only resources: they construct the DOM, `MutationObserver` and the browser registry at load time and are served as scripts, not Node modules. Their import failures under bare Node are therefore expected and were not “fixed” by adding artificial server-side shims.
- `node --test static-assets.test.js`: 4/4 passed, including compressed-buffer cache accounting.
- Root JavaScript syntax audit: 200 files checked, 0 failures.
- `tools/` JavaScript/CommonJS syntax audit: 210 files checked, 0 failures.
- Pre-built Studio focused tests: 3/3 passed.
- Isolated server startup: ephemeral-port request with the configured allowed Host returned HTTP 200 and 28,907 bytes.

## Evidence and limitations

The project records model/session usage only where evidence exists in `MODEL_USAGE.md` and its canonical `competition/MODEL_USAGE.md` record; model identity and reasoning effort remain unavailable for most historical sessions and are not fabricated here. There is no root `LICENSE` file in the current repository; license inventories and third-party notices remain under `competition/` and existing component directories. The project license was not changed.

The first full regression run reached 566 tests and exposed two stale expectations after the five Trinamic reviews were correctly promoted from partial to verified. Those assertions were updated to reflect the new source-backed behavior. The post-fix full regression then passed **567/567** tests, and the focused checks confirm all five Trinamic records are verified while intentionally corrupted surface-mount evidence remains partial. GitHub push remains subject to the previously documented DNS/network blocker and was not retried.

A registry-wide follow-up found only one remaining source-backed bare-IC record with a complete package pin match but no complete review: LM339DT. It retains a genuine conflicting operating-voltage statement, so it was deliberately not promoted. Other partial records lack exact package, artwork, board-position or assembled-condition evidence and remain explicitly partial rather than being guessed safe.

`npm audit --omit=dev` could not query the npm advisory service because `registry.npmjs.org` DNS is unavailable in this environment; no vulnerability result is claimed. The same outbound-network limitation covers the requested GitHub push.

The existing browser performance artifact remains the authoritative UI measurement: startup 1,382 ms, repeated searches stable, no page errors or failed requests, with long tasks concentrated in the intentional on-demand physical-library parse. A cooperative batch-loading experiment was tested against the browser harness, timed out while waiting for catalog completion, and was reverted; the passing lazy-load behavior was preserved rather than claiming an unverified optimization.

The runtime audit and committed `coverage.json` now agree exactly: 6,104 searchable records, 1,211 source-backed profiles and 59 fully verified profiles.

After the subsequent account portability guard, release-snapshot regression and URL-normalization fixes, the current full local regression suite completed **569/569 passing** with exit code 0 (about 313 seconds). This is the current verification result; earlier 567-test results remain historical.

Local `npm ls --depth=0` resolves all seven declared dependencies from the committed lockfile. The `npm ls --all` notices are expected cross-platform optional binaries for resvg, esbuild and sharp; the Windows-native packages required by this checkout are installed. No invalid dependency-tree error was reported.

The remaining LM339DT review was inspected directly. Its package pinout is complete, but the same ST datasheet gives 2–32 V in the operating table and 36 V in the feature/absolute-limit material. CircuitGuard therefore retains the narrower 32 V operating bound and keeps the profile partial; no promotion or fabricated resolution was made.

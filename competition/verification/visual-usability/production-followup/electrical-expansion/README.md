# Electrical evidence and rendering follow-up

The production registry now binds 28 manufacturer-guide profiles to exact variant, artwork and pin-signature combinations. The previous guide-bound count was 3. These are partial profiles covering supply ranges, interfaces and mapped pin functions. They do not establish complete electrical safety or a specific physical board revision. Current, absolute maximum and thermal limits remain unknown unless separately documented.

The browser renderer audit checked all 6,104 searchable records. It decoded 3,553 distinct declared images used by 5,674 records. The remaining 430 show a labelled fallback, including records with ambiguous or unavailable artwork. Decoding proves that an image loads, not that every image matches its physical revision. Existing source-pin and placement audits cover separate aspects of correctness.

Seven representative new profiles were placed, inspected and reopened in the production browser. The source links and exact IDs are in coverage.json and browser-report.json. Regression tests exercise all bound profiles through CircuitGuard, including out-of-range operating voltage and identity drift. Unknown I²C addresses and unreviewed address straps stay unknown.

The selected-component inspector now shows the actual artwork or an explicit unavailable state. The ideal virtual DC supply and user-declared passive models support the ADS1115 functional probe. This is an ideal conversion model, excluding noise, settling, real I²C timing and unmodeled loads.

Reproduce from the repository root with Node and Playwright plus Chrome.

- `node tools/audit-electrical-coverage.cjs`
- `node tools/browser-electrical-expansion.cjs`
- `node tools/browser-render-registry.cjs`
- `node tools/browser-adc-probe.cjs`
- `node --test`
- `node tools/verify-acceptance-gates.cjs`

Browser scripts use isolated loopback servers and close them on exit. Set CHROME_PATH to use a nonstandard Chrome executable.

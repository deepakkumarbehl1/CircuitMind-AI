# Manufacturer device-profile review

Five exact TI orderable devices have reviewed profiles: SN74HC00N, SN74HC04N, SN74HC08N, NE555P and LM358P. Each review binds the identity, package artwork hash and pin signature to manufacturer documentation. The package projection is checked for terminal spacing and against the actual SVG pad centers.

The review records operating limits, absolute limits, current, thermal metrics, function and supporting circuitry. The Studio inspector exposes the review sections and source links. CircuitGuard continues to assess actual wired operating conditions.

This verifies the documented device profile and generated terminal projection. It does not certify a manufactured assembly, a particular silicon lot, actual cooling, or circuit safety. Other profiles remain partial or unverified.

Reproduce with `node tools/verify-manufacturer-profiles.cjs`, `node tools/audit-electrical-coverage.cjs` and `node tools/browser-manufacturer-profile.cjs`. The browser report and screenshots are in the linked verification folder.

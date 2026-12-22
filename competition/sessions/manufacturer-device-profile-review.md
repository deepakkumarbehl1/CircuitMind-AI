# Manufacturer device-profile review

Eleven exact orderable devices have reviewed profiles: TI SN74HC00N, SN74HC04N, SN74HC08N, NE555P, LM358P, LM324AN, NE555DR, LM358DR and LM324ADR, ST L7805CV and onsemi BSS138LT1G. Each review binds the identity, package artwork hash and pin signature to manufacturer documentation. The package projection is checked for terminal spacing and against the actual SVG pad centers.

For the three SOIC variants, the measured PCB lands differ from TI's example layouts. The review calculates conservative centered lead overlap from the documented package dimensions. Placement tolerances, solderability and assembly suitability remain unverified.

The L7805CV review checks the linear TO-220 pin pitch and records separate input and output bypass guidance. Its thermal metrics depend on the actual heat sink and mounting.

The BSS138LT1G review checks the SOT-23 land projection against the onsemi case drawing. Its narrow calculated overlap assumes centered placement and does not certify assembly tolerances. Gate drive and transient protection remain application dependent.

The review records operating limits, absolute limits, current, thermal metrics, function and supporting circuitry. The Studio inspector exposes the review sections and source links. CircuitGuard continues to assess actual wired operating conditions.

This verifies the documented device profile and generated terminal projection. It does not certify a manufactured assembly, a particular silicon lot, actual cooling, or circuit safety. Other profiles remain partial or unverified.

Reproduce with `node tools/verify-manufacturer-profiles.cjs`, `node tools/audit-electrical-coverage.cjs` and `node tools/browser-manufacturer-profile.cjs`. The browser report and screenshots are in the linked verification folder.

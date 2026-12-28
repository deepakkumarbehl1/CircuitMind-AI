# TI and Microchip regulator profile batch

This batch follows the five-board terminal-map checkpoint. The larger manufacturer-profile Goal remains active.

## Source review and exact identity

| Variant | Manufacturer evidence | Package and terminal proof | Electrical evidence |
|---|---|---|---|
| TLV70018DCKR | [TI TLV700 datasheet, SLVSA00E](https://www.ti.com/lit/ds/symlink/tlv700.pdf), package addendum and DCK0005A drawing | Five SC70 pins: IN, GND, EN, NC, OUT. Generated package has 0.65 mm staggered pitch and 1.6 mm row center spacing. Artwork SHA-256 `e46d060954de459990cab379a39897c13e48786f473aade1aa66acf8b739aeb0`. | VIN 2–5.5 V recommended, 200 mA recommended load, 1.8 V nominal output, DCK reference thermal metrics, effective output capacitor ≥0.1 µF and ESR <200 mΩ. Input bypass is conditional. |
| MCP1700-3302E/TO | [Microchip MCP1700 datasheet, DS20001826F](https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf), order-code table and TO-92 drawing C04-101 | Three TO-92 pins: GND, VIN, VOUT; 0.050 inch (1.27 mm) lead pitch. Artwork SHA-256 `a2569bcd7bbefcec6526477a9661c143e539e14719c160c299ffabd4483ad0fd`. | VIN 2.3–6 V family operating range, 3.3 V nominal output requiring additional load-dependent dropout headroom, up to 250 mA continuous subject to thermal limits, TO-92 reference thermal metrics and ≥1 µF output capacitor with ESR 0–2 Ω. Input capacitance depends on the source. |

Each profile is bound to the exact registry identity, variant, asset hash, pin signature and generated-package geometry. Manufacturer package verification checks physical terminal positions; it does not certify a fabricated PCB. No manufacturer PDF was redistributed.

## Reproduction and measured result

- `node --test --test-name-pattern="TLV70018DCKR|MCP1700-3302E" semiconductor-evidence.test.js`: 2 pass, 0 fail. Tests reject wrong identity and changed coordinates, check supporting capacitor evidence, and show a source-backed CircuitGuard rail finding appear and disappear when the applied input voltage changes.
- `node tools/verify-manufacturer-profiles.cjs TLV70018DCKR MCP1700-3302E/TO`: 2 exact package projections verified, all artwork hashes and terminal coordinates matched.
- `node tools/browser-onsemi-regulator.cjs TLV70018DCKR MCP1700-3302E/TO`: both searched, placed, inspected and retained as verified after save/reload; 0 page errors. Its original local output path was `.review/onsemi-regulator/`; the later combined three-profile browser run is retained at `.review/regulator-batches/`.
- `node tools/audit-electrical-coverage.cjs`: 6,104 searchable records; 1,212 source-backed exact variants; 61 fully verified device profiles, 8 fully verified board profiles, 1,143 partial source-backed profiles and 4,892 unverified records. Source-backed is not synonymous with fully verified.
- `node tools/verify-acceptance-gates.cjs`: 111 unique gate records valid and 41 focused acceptance checks passed.
- `node --test --test-concurrency=1`: 578 tests passed, 0 failed in 475.8 seconds. The output log is retained locally at `.review/electrical-profile-batch/full-suite.log`.

The first default-concurrency `node --test` run failed in unrelated suites. It exposed a direct `window` reference in `module-electrical-evidence.js` when called from Node and an outdated test assertion that all 57 Adafruit module profiles were partial, despite eight verified board profiles. The runtime guard and test were corrected; focused retests and the serial full suite passed. No earlier evidence was overwritten.

Actual circuit input headroom, capacitor bias/ESR, thermal environment and hardware behavior still require project-specific validation. The five Adafruit boards from the preceding checkpoint remain partial because their secondary-port drawing positions are not all source-verified.

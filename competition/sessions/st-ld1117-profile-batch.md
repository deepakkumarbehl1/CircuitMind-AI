# ST LD1117V33 manufacturer profile batch

This is the next source-backed batch after checkpoint `f90443c8`. It reviews the exact standard-grade `LD1117V33` in TO-220, not the distinct C-grade order code.

The [ST LD1117 datasheet, DocID2572 Rev 38](https://www.st.com/resource/en/datasheet/ld1117.pdf) identifies `LD1117V33` as the 3.3 V TO-220 order code in Table 26. Figure 2 identifies pin 1 GND, pin 2 VOUT and pin 3 VIN, and states that the metal tab connects to VOUT. The generated package artwork SHA-256 is `99111b97c2edb081296369995ea5c2a4060720b62b7b04a1c710b10b3e4b5ea8`. Its measured 2.54 mm pin pitch lies within the datasheet TO-220 lead-pitch range of 2.40–2.70 mm. This is a terminal projection, not a certified fabricated assembly.

Table 6 characterizes 3.235–3.365 V output with VIN 4.75–10 V, IOUT 0–800 mA and standard-grade junction temperature 0–125 °C. Table 1 gives a 15 V input stress limit, with 18 V conditional on IOUT below 20 mA. Table 2 gives TO-220 reference thermal resistances of 50 °C/W junction-to-ambient and 5 °C/W junction-to-case. ST states that at least 10 µF output capacitance is needed for stability. The profile keeps actual cooling, capacitor characteristics and input filtering unknown until a circuit supplies that evidence.

Verification:

- `node --test --test-name-pattern=LD1117V33 semiconductor-evidence.test.js`: 1 pass, 0 fail. Exact variant/geometry drift is rejected; a 4.5 V input yields a source-backed CircuitGuard characterized-rail review that disappears when the input is corrected to 5 V.
- `node tools/verify-manufacturer-profiles.cjs LD1117V33`: all three package pads, artwork hash and physical distances matched.
- `CIRCUITMIND_EVIDENCE_DIR=.review/regulator-batches node tools/browser-onsemi-regulator.cjs TLV70018DCKR MCP1700-3302E/TO LD1117V33`: three regulator profiles were searched, placed, inspected and persisted through Studio reload in Chrome with zero page errors. The local report and screenshots are in `.review/regulator-batches/`; the earlier two-profile browser report was superseded by the combined run.
- `node tools/audit-electrical-coverage.cjs`: 6,104 searchable records, 1,213 source-backed exact variants, 62 fully verified device profiles, 8 fully verified board profiles, 1,143 partial source-backed profiles and 4,891 unverified records.
- `node tools/verify-acceptance-gates.cjs`: 112 unique gate records valid, 41 focused checks passed.
- `node --test --test-concurrency=1`: 579 tests passed, 0 failed in 463.3 seconds. The local log is `.review/st-regulator-batch/full-suite.log`.

The broader manufacturer-profile Goal remains open. The five earlier Adafruit board mappings still lack complete physical-position proof and remain partial.

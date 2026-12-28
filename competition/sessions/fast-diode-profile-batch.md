# Fast diode manufacturer-profile batch

This batch promotes six exact, source-backed diode variants through the shared electrical evidence and CircuitGuard path:

| Variant | Package | Source | Verified limits |
| --- | --- | --- | --- |
| 1N4148TA | DO-35 | onsemi 1N914-D | 100 V reverse, 0.15 A forward, 2 A / 1 µs surge |
| 1N4148W-7-F | SOD-123 | Diodes DS30086 | 100 V reverse, 0.15 A forward, 2 A / 1 µs surge |
| 1N4148WS | SOD-323F | onsemi 1N914BWS-D | 100 V reverse, 0.15 A forward, 2 A / 1 µs surge |
| 1N4148WS-7-F | SOD-323 | Diodes DS30097 | 100 V reverse, 0.15 A forward, 2 A / 1 µs surge |
| 1N4148X-TP | SOD-523 | Micro Commercial Co. 1N4148X | 100 V reverse, 0.15 A forward, 2 A / 1 µs surge |
| 1N5819HW-7-F | SOD-123 | Diodes DS30217 | 40 V reverse, 1 A forward, 25 A / 8.3 ms surge |

The profiles retain manufacturer URLs, revision text, cathode/anode pin roles, exact package artwork hashes and measured terminal geometry. Surge values remain nonrepetitive ratings; they are not treated as continuous current capacity. Package dissipation and assembled-board cooling remain explicitly conditional or unknown.

## Verification

- `node --test device-electrical-evidence.test.js` — 19/19 passed. The batch test checks exact identity, polarity, source binding, CircuitGuard reverse-voltage and forward-current findings, and rejection of variant drift.
- `$env:CIRCUITMIND_EVIDENCE_DIR='.review/fast-diode-batch'; node tools/browser-fast-diode-batch.cjs` — passed. All six variants were searched, placed, inspected, saved, reloaded and found again with ten review checks and zero page errors.
- `node tools/audit-electrical-coverage.cjs` — 6,104 searchable records; 1,215 source-backed variants; 105 verified device profiles; 8 verified board profiles; 113 fully verified profiles; 1,102 partial; 4,889 unverified.

This batch uses the existing universal renderer, inspector, electrical bridge and CircuitGuard. No component-specific canvas or wiring implementation was added. Actual current waveforms, reverse-recovery behavior, thermal rise and assembled hardware remain topology-dependent and are not claimed as verified.

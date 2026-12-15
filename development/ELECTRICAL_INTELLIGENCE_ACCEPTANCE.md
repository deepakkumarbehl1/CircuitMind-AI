# Universal electrical intelligence acceptance

Checkpoint `dd970f3` established secure document retrieval and PDF evidence flow. This milestone extends the reusable extraction engine.

Implemented:

- bounded extraction of voltage, current, impedance, resistance, capacitance, tolerance, power, switching frequency, temperature and thermal fields;
- normalized minimum/typical/maximum values with units, inequalities and test-condition evidence;
- page-labelled row evidence and explicit scanned/graphical-document limitations;
- variant identity preservation and rejection of cross-variant profile merges;
- separation of documented requirements from actual operating values in `electrical-bridge.js`;
- documented input limits may inform CircuitGuard, while operating voltage/current ratings never overwrite user/topology measurements;
- normalized range details are displayed in the Electrical Intelligence inspector;
- deterministic validation reports contradictory ranges, implausible negatives and operating values exceeding absolute maximums;
- row evidence records when a selected variant is not explicitly named in a family document, leaving applicability for review;
- generalized regression coverage across evidence extraction, variant conflicts and CircuitGuard semantics.

Verification: `node --test` — 104 passing tests.

Pending external acceptance remains unchanged: live manufacturer HTTPS retrieval and browser loopback verification require network/browser permissions unavailable in the current sandbox. These are not counted as passed.

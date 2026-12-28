# Combined electrical profile batch replay

Date: 2026-12-14

This batch replays nine exact manufacturer profiles through the same package verifier and browser harness rather than treating each profile as an isolated acceptance run:

- TI LM741CN/NOPB — PDIP-8
- TI TLV62569 — SOT23-5
- TI ULN2003AN — PDIP-16
- Central Semiconductor 2N2222A — TO-18-3
- onsemi BC547BTA — TO-92-3
- onsemi 2N7000 — TO-92-3
- onsemi FQP30N06L — TO-220-3
- onsemi LM7805CT — TO-220-3
- onsemi NCP1117ST33T3G — SOT-223 with duplicated output tab

## Batch verification

- Focused profile tests: 7 passed, 0 failed.
- `node tools/verify-manufacturer-profiles.cjs NCP1117ST33T3G LM7805CT 2N7000 FQP30N06L 2N2222A BC547BTA ULN2003AN TLV62569 LM741CN/NOPB` — 9 verified.
- Combined browser harness: 9 profiles × 10 checks; persisted true; zero errors.
- The SOT-223 tabbed geometry replay measured 2.29998 mm lead pitch, 6.30008 mm tab offset and zero midpoint error.
- All profiles use the existing universal renderer, physical wiring engine, inspector and persistence path.

## Updated coverage

The live audit now reports 6,104 searchable records, 1,214 source-backed variants, 80 fully verified profiles (72 devices and 8 boards), 1,134 partial profiles and 4,890 unverified records.

The full regression suite remains recorded in the preceding checkpoint; this batch’s focused and combined browser evidence is independent of that earlier run.

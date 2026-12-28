# Electrical profile follow-up audit

Date: 2026-12-28  
Branch: `main`

The registry-wide audit was rerun from the current source definitions. It reports:

- 6,104 searchable records
- 1,211 source-backed profiles
- 59 fully verified manufacturer-device profiles
- 1,152 partial profiles
- 4,893 unverified physical records
- 60 profiles with complete manufacturer package-pinout evidence
- 8 profiles with complete PCB-position evidence
- 0 conflict-free package-ready partial profiles eligible for safe promotion

The 60 package matches consist of the already verified set plus the intentionally partial LM339DT record. LM339DT remains unpromoted because its stored ST documentation has a genuine 2–32 V operating-table versus 36 V feature/absolute-limit conflict. No additional profile was promoted from a package match alone, and no electrical values were inferred.

This establishes the current evidence boundary: further increases in fully verified coverage require new authoritative manufacturer/package or assembled-board evidence, not additional registry code changes.

An additional local-cache review found 59 manufacturer-review entries—the same set reported as fully verified—and no unused cached datasheet/PDF evidence that can be applied to another exact variant. The remaining `.review` artifacts are audit JSON and discovery caches, not authoritative datasheets. No profile was promoted from those artifacts.

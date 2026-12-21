# Static findings review

The supplied report contains 176 entries. STATIC_FINDINGS_TRIAGE.json preserves their locations and initial triage. The classifications are screening results, and source line numbers may have shifted since the scan.

37 entries concern reference material, 61 tests or documentation and 23 tool output. The remaining 18 URL signals, 33 HTML signals, two logging signals, one maintenance signal and one accessibility signal require context-specific review.

Local addresses in browser harnesses, installation instructions and the local compiler are intentional. The server's origin checks and content security policy remain in force. A URL appearing in a report does not establish a production vulnerability.

The application review found an unresolved architecture link could dereference a missing circuit. The map now displays an unresolved-link message. Academy lesson text is escaped before insertion into markup. Firmware export now assigns unique sketch folders when controller names collide.

HTML insertion alone does not prove injection. Existing architecture and canvas escaping controls remain in place. The report's HTML signals include static templates and escaped values; individual data-flow verification remains necessary for any unreviewed dynamic path.

The focused triage script can be run with the original report path as its first argument. The report does not establish that all runtime paths are free of defects.

The full regression suite passed 341 tests on the working tree. Existing uncommitted changes were present during verification.
The startup browser smoke passed after updating its navigation to the current Review and Studio controls. Earlier attempts exposed stale locators and an open component drawer intercepting Undo. The final run includes startup degradation, migration, saved electrical evidence, safety/BOM and correction undo/redo scenarios.

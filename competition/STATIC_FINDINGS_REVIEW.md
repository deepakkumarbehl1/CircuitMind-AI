# Static findings review

The supplied report contains 176 entries. STATIC_FINDINGS_TRIAGE.json preserves their locations and initial triage. The classifications are screening results, and source line numbers may have shifted since the scan.

37 entries concern reference material, 61 tests or documentation and 23 tool output. The remaining 18 URL signals, 33 HTML signals, two logging signals, one maintenance signal and one accessibility signal require context-specific review.

Local addresses in browser harnesses, installation instructions and the local compiler are intentional. The server's origin checks and content security policy remain in force. A URL appearing in a report does not establish a production vulnerability.

The application review found an unresolved architecture link could dereference a missing circuit. The map now displays an unresolved-link message. Academy lesson text is escaped before insertion into markup. Firmware export now assigns unique sketch folders when controller names collide.

HTML insertion alone does not prove injection. Reviewed rendering paths include static templates and escaped text in Studio, Architect, the editor and the universal canvas. Physical artwork now accepts local asset paths only and no longer emits an inline error handler. Imported workspace definitions with invalid dimensions, duplicate pin IDs or nonnumeric terminal coordinates are rejected. These checks do not constitute a complete security audit of every HTML sink.

The focused triage script can be run with the original report path as its first argument. The report does not establish that all runtime paths are free of defects.

The full regression suite passed 343 tests on the working tree after artwork and embedded-definition validation. Existing uncommitted changes were present during verification.
The startup browser smoke passed after updating its navigation to the current Review and Studio controls. Earlier attempts exposed stale locators and an open component drawer intercepting Undo. The final run includes startup degradation, migration, saved electrical evidence, safety/BOM and correction undo/redo scenarios.
## Other reported signals

- Local URLs in test files are fixtures. Production loopback checks in account, discovery, firmware and cloud controls intentionally restrict local-only services. The optional Ollama endpoint uses its local service address. The server CSP and origin checks constrain these connections.
- The two command-line logging signals are progress/output messages in utility scripts. The PDF library TODO is third-party code and was not modified.
- Contact sheet image elements now include alternative text.
- Browser startup smoke passed all eight scenarios after the geometry and artwork changes. It exercises startup, optional failures, saved evidence, safety/BOM and divider undo. It does not establish exhaustive canvas or security coverage.
- The original scan was not rerun with its original scanner. Line numbers in the triage file refer to the supplied report. Remaining HTML signals should be reviewed as code changes introduce new data sources.

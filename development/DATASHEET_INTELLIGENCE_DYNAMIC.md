# Dynamic datasheet intelligence checkpoint

## Scope

This checkpoint connects binary PDF evidence to the existing electrical enrichment and CircuitGuard path. It does not create a second electrical engine.

The selected component remains the source of truth for hardware identity. A profile may be attached only when the evidence variant matches the selected manufacturer, part, revision and component kind. Similar names are not treated as interchangeable. Unknown artwork, terminals, dimensions and software dependencies remain explicit unknowns.

## Runtime path

1. Circuit Studio selects a placed component and loads the Electrical Intelligence inspector.
2. The inspector exposes the existing PDF upload control from `sheets.js`, a credential-free official PDF-link control, and accepts a bounded PDF under 25 MB.
3. PDF.js extracts selectable text page by page. Rows preserve page number, labels, values and evidence flags. Scanned or graphical-only pages are reported as unsupported rather than silently interpreted.
4. `/enrich-rows` passes bounded rows into `datasheet-engine.fromRows`. Rating classes distinguish recommended operating conditions from absolute maximum limits. Normalized values, source documents, page evidence, conflicts and unknown fields remain in the versioned profile.
5. `component-intelligence.js` verifies exact identity before attachment, including component kind where both sides document it. `electrical-enrichment.js` preserves provenance and unknown fields; user-created unknown parts are explicitly unverified and non-placeable.
6. The profile is stored on the selected load and in `cmElectricalProfiles`. `electrical-bridge.js` preserves validation/evidence metadata, maps only explicitly source-backed component ratings into the existing stress contracts, and projects documented operating-voltage bounds into existing power-tree limits without overwriting measured values. Studio reruns CircuitGuard, power/dependency consumers see the same profile, and the inspector reports before/after finding counts and a short reassessment summary.
7. `sheets.js` hashes validated PDF bytes and reuses a bounded recent extraction cache (count and byte limits). A repeated cached document does not reparse its pages; an already-attached identical profile does not trigger a second electrical reassessment.

## Safety and failure handling

- PDF size, signature, content type, extraction bounds and request body limits are enforced.
- Static resources are served only through the existing allowlist; PDF.js `.mjs` modules use an explicit JavaScript MIME type.
- Malformed files, unsupported scanned content, missing identity, variant mismatch, conflicting evidence and unavailable storage leave the circuit unchanged and remain visible as unknown or review states.
- No source-backed value is copied into actual circuit operating conditions unless the existing electrical bridge has a corresponding unknown field.
- Temporary browser fixtures are deleted after acceptance runs. Production local files are not uploaded by the browser path itself; extracted rows are bounded before enrichment.

## Verification evidence

- Focused datasheet/intelligence/bridge/server/startup checks plus cache regression: 35 passing tests.
- Full main-repository regression: 294 passing tests, 0 failures.
- Acceptance validator: 25 gates valid, including `APP-DATASHEET-INTELLIGENCE`.
- Handler-routed Chromium: `node tools/browser-datasheet-local.cjs` passed with `DATASHEET-TEST-REV-A.pdf`, one evidence page, exact variant attachment, the official-link control, persisted profile/reassessment across reload, CircuitGuard reassessment, zero page errors and zero failed requests. Evidence is recorded in `browser-datasheet-local.json`; the screenshot is stored under `.review/visual/`.

## Remaining limitations

OCR and graphical/table-only PDF interpretation are not claimed; those pages are explicitly reported for later OCR integration. Live manufacturer retrieval depends on the separately documented outbound-network restriction. Direct localhost browser socket acceptance remains in the external blocker backlog; the handler-routed browser check exercises the production DOM and server handler without bypassing application logic.

# Independent security, accessibility and code-quality audit - 2026-12-20

## Scope and baseline

Audited canonical `main` at checkpoint `e95de30ba707667d5544c0d7801496768692ee01`. Recovery reference `audit-recovery-e95de30` was created before edits. Existing release, UI and evidence worktrees were not modified and no network or GitHub operation was performed.

## Confirmed defect and correction

`architect.js` rendered imported/local architecture names, IDs, status, protocol, findings and registry candidate labels through `innerHTML`/`insertAdjacentHTML` without escaping. A portable project JSON containing a harmless string such as `<img src=x onerror=alert(1)>` could therefore become markup when the architecture workspace was rendered. The shared architecture renderer now escapes text and attribute contexts and builds candidate buttons with DOM APIs and `textContent`. Numeric SVG transforms are coerced to finite numeric output. `studio.js` now escapes project/circuit names in the architecture map before interpolation.

Regression coverage: `architect.test.js` verifies the escape contract with HTML metacharacters and confirms the underlying imported values remain unchanged. Existing architecture persistence and exact-variant transfer tests remain green.

## Other inspection results

- SVG ingestion is source-sanitized by `physical-assets.js`: executable/remote content, unsafe attributes, malformed XML, excessive depth and unsupported geometry are rejected. Existing `physical-assets.test.js` covers this.
- Project import is bounded to 5 MiB, requires a validated project/circuit/load/link shape, creates an independent copy and rejects malformed or oversized JSON. Existing Studio import/recovery tests cover these paths.
- Server responses set CSP (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'self'`), `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`; API requests require the exact local origin and JSON content type. Existing server/security tests pass.
- Accessibility review found labelled workspace navigation, dialogs, search fields, controls, status/live regions and keyboard-oriented canvas controls. Browser visual acceptance passed all desktop/tablet/mobile layouts without overflow. No new accessibility defect was confirmed in this audit.
- Performance review found bounded optional loaders and cached CircuitGuard evaluations. The production visual journey completed without page errors or failed requests; no new performance defect was confirmed.

## Classification

| Finding | Classification | Evidence |
| --- | --- | --- |
| Architecture/user-data HTML interpolation | Confirmed defect, fixed | `architect.js`, `studio.js`, `architect.test.js` |
| SVG executable/remote content | Intentional defensive control | `physical-assets.js`, `physical-assets.test.js` |
| Project import size/shape limits | Intentional defensive control | `studio.js`, import/recovery regression coverage |
| CSP, same-origin API and MIME controls | Intentional defensive control | `server.js`, `security.test.js`, `server.test.js` |
| Remaining static `innerHTML` with literals or already-escaped artwork | False positive after context review | `art.js`, `canvas.js`, `studio.js` |
| Direct localhost socket/browser isolation | External blocker, not an application defect | Existing blocker records; handler-routed browser journeys remain reproducible |

## Verification

- Focused security/accessibility set: `27/27` passed (`security.test.js`, `server.test.js`, `startup.test.js`, `architect.test.js`, `physical-assets.test.js`, `access.test.js`).
- Browser visual acceptance: passed all nine states, with zero image failures, page errors or layout overflow.
- Full regression: `339/339` passed, `0` failed. Root JavaScript syntax checks passed for every `.js`, `.cjs` and `.mjs` file. `node tools/browser-visual-acceptance.cjs` passed all nine states with zero image failures, page errors or overflow. `node tools/browser-artwork-triage.cjs` placed all 10 targets with zero errors. `node tools/browser-ide-acceptance.cjs` and `node tools/browser-release-acceptance.cjs` remain stale-harness failures (missing expected Appearance/Learn locators) and are not claimed as passes.

No secrets, user projects, worktrees or Git history were deleted or rewritten.

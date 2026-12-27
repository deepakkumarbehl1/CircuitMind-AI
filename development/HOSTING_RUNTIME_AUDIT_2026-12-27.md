# Hosting/runtime audit — 2026-12-27

## Findings and disposition

| Finding | Reproduction | Disposition |
|---|---|---|
| Iframe embedding policy | Inspect the root response headers | Intentional deny-by-default policy. CSP includes `frame-ancestors 'none'`; `X-Frame-Options: DENY` is now also emitted for legacy user agents. |
| Trusted-proxy handling | Send a permitted `Host` with a conflicting `X-Forwarded-Host`/`X-Forwarded-Proto` | Forwarded headers are ignored. The server requires an exact configured Host and documents `CIRCUITMIND_HOST` for a reverse proxy. This avoids client-controlled origin trust. |
| JSON charset | POST `application/json; charset=utf-8` | Fixed: routing now compares the media type before parameters, while still requiring JSON. |
| Query-string routing | GET `/index.html?rev=1`, `/assets/favicon.svg?v=2`, POST `/enrich?from=inspector` | Fixed: routing normalizes the URL pathname before static/API dispatch and rate-limit/auth checks. |
| Startup instructions | Read `README.md` and run the documented command | Updated with default URL, `CIRCUITMIND_HOST` examples for POSIX/PowerShell and reverse-proxy requirements. |
| `/document`, `/enrich`, `/enrich-rows` authentication | POST each endpoint without a session cookie | Preserved fail-closed 401 behavior. These endpoints remain owner-authenticated; `/discover` and `/datasheet` retain their intentionally bounded public local-document lookup behavior. |

## Verification

- `node --test server.test.js startup.test.js static-assets.test.js`: 18 passed.
- `node tools/browser-startup-smoke.cjs`: all normal, degraded and recovery scenarios passed.
- `node tools/browser-release-acceptance.cjs`: all six workspaces across five responsive viewports, dialog focus loop, export/reload and Mentor journey passed with zero page errors/failed requests.
- The existing full regression suite and static compression/ETag tests remain green.

The owner’s existing license and attribution choices were not changed. Direct localhost socket access remains the documented external blocker; handler-routed browser verification does not claim to replace it.

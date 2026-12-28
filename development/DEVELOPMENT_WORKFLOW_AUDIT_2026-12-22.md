# Development workflow and runtime audit — 2026-12-22

Scope: current `main` checkout at the start of the workflow audit. Claims below are classified from source inspection and focused regression tests, not inherited from an earlier report.

| Area | Result | Evidence | Limitation |
|---|---|---|---|
| Static cache LRU ordering | Verified | `static-assets.js:entryFor` removes/reinserts hits; `static-assets.test.js` covers compression, invalidation and accounting | No separate public key-order metric |
| Rate-limit cleanup | Partial / acceptable | `access.js:windows` has bounded route keys and resets expired windows; session expiry is cleaned on requests | No timer-based cleanup because routes are fixed and local-first |
| Cookies and auth limits | Verified | `access.js` uses HttpOnly, SameSite=Strict, Max-Age, bounded sessions and scrypt; `access.test.js` covers lifecycle, throttling and concurrent derivation | Secure cookies require TLS termination owned by deployment |
| scrypt memory settings | Verified | `access.js` uses N=131072, r=8, p=1 and maxmem 192 MiB; concurrency is serialized | Deliberately CPU/memory expensive by design |
| Server health/errors/shutdown | Fixed and verified | `server.js` adds `/health`, bounded request/header timeouts, error listener and SIGINT/SIGTERM close; `server.test.js` covers health | Full OS signal lifecycle is not exercised inside unit tests |
| IPv6 host parsing | Fixed and verified | `parseBindHost` handles `[::1]:port`; `server.test.js` checks bind and allowlist forms | Actual IPv6 browser socket remains environment-dependent |
| Environment-specific errors | Verified | `server.js` and `compiler.js` return bounded local/cloud/toolchain messages; no secrets are returned | External provider wording can change |
| Optional assets/dependencies | Verified | `fflate` is runtime dependency; static allowlist and fallback assets are tested | Manufacturer online sources remain optional |
| Ollama HTTPS behavior | Unproven / not a runtime dependency | No Ollama server call exists in the production mentor path; CSP permits only local HTTP Ollama | HTTPS Ollama deployment requires explicit proxy/configuration work |
| Arduino CLI detection | Verified | `compiler.js:toolchainStatus`, `validateCompilerInvocation`; compiler and firmware tests cover unavailable toolchain states | Compilation still needs a locally installed CLI/core |
| Silent catches | Partial | Security-sensitive paths return bounded errors; some optional UI cleanup catches intentionally degrade | A repository-wide catch cleanup would be a broad refactor |
| Unsafe HTML | Partial / reviewed | Architecture and interactive values use escaping/DOM APIs; remaining static templates are trusted UI strings | Future imported markup must continue through sanitizers/DOM APIs |
| License | Implemented | Root `LICENSE` now contains the standard Apache License 2.0 text; existing component/third-party notices remain | Component sources retain their own licenses and attribution requirements |
| Repository size/lint | Known limitation | `git count-objects -vH` reports ~139 MiB pack plus generated local artifacts; `package.json` has no lint script | Packaging improvements require a separate approval; no assets were deleted |

Focused verification: `node --test server.test.js static-assets.test.js access.test.js` — 25/25 passed. The pre-existing full suite and browser evidence remain linked from `competition/EVIDENCE_INDEX.md`; browser-only stale harnesses are not relabelled as passes.

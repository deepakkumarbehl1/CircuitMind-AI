# Hosting/runtime audit — 2026-12-27

The post-startup audit reviewed iframe policy, proxy trust, content-type parameters, query-string routing, startup instructions and authentication. Query-string dispatch and `application/json; charset=utf-8` were real defects and are fixed. Anti-framing is now explicit in both CSP and `X-Frame-Options: DENY`; forwarded proxy headers remain intentionally untrusted. The documentation endpoints `/document`, `/enrich` and `/enrich-rows` remain owner-authenticated and were verified to return 401 without a session.

See [`development/HOSTING_RUNTIME_AUDIT_2026-12-27.md`](../../development/HOSTING_RUNTIME_AUDIT_2026-12-27.md) for reproduction and evidence. Focused server/startup tests passed 18/18 and the responsive release browser journey passed with zero page errors or failed requests. No license or attribution choice was changed. Direct localhost socket acceptance remains separately blocked.

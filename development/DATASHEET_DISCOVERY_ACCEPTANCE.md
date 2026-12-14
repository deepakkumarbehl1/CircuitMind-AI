# Manufacturer documentation discovery acceptance

| Requirement | Evidence | State |
|---|---|---|
| Exact selected variant is sent to discovery | `enrichment.js` query uses selected load identity; `/discover` validates bounded part query | Implemented |
| Authoritative manufacturer candidates | `lookup.js` manufacturer PDF routing runs before community results | Implemented |
| Secure PDF retrieval | `manufacturer-docs.js`, `/document`: HTTPS-only, private-host rejection, no redirects, 25 MB bound, content type/signature checks, timeout and SHA-256 cache | Implemented |
| Existing PDF enrichment reused | `/document` feeds `sheets.js` PDF.js extraction, then `/enrich-rows` and `datasheet-engine.fromRows` | Implemented |
| Inspector action and progress | Find manufacturer datasheet button displays discovery/download/analysis states | Implemented |
| Persistence and audit refresh | Enriched profile is stored on the selected load and `cmElectricalProfiles`; `electrical-bridge.js` fills only unknown audit inputs and `edit()`/`draw()` rerun audit | Implemented |
| Negative and cache tests | `manufacturer-docs.test.js` covers cache, malformed/HTML, redirects and private URLs | Implemented |
| Browser acceptance | `tools/browser-datasheet-smoke.cjs` covers upload path; Chrome launch succeeded but this sandbox denied loopback navigation (`ERR_NETWORK_ACCESS_DENIED`) | Blocked by browser sandbox |
| Five live variants across three categories | Requires reachable manufacturer PDF sources; no claim made without live evidence | Pending external access |

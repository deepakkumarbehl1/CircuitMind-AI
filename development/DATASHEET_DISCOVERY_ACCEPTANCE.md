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

## Verified authoritative source map

The discovery routes include official manufacturer documents for ESP32-C3 (Espressif), LM2596 and DRV8833 (Texas Instruments), BME280 (Bosch Sensortec), and RP2040 (Raspberry Pi). URL availability and PDF retrieval remain environment-dependent; these routes are not counted as successful live ingestion until retrieval and enrichment are observed locally.

## Reproducible acceptance outside the restricted sandbox

```powershell
cd CircuitMind-AI
$env:DATASHEET_PDF = (Resolve-Path .review/physical/xl.pdf)
node server.js                         # keep running on 127.0.0.1:4178
node tools/browser-datasheet-smoke.cjs # requires Chrome and loopback access
```

For live discovery, open Circuit Studio, select an incompletely documented component, enable automatic discovery, and verify the exact-variant source link, PDF page evidence, persisted profile and changed CircuitGuard findings. If outbound access is unavailable, use the local PDF command above and record live discovery as pending.

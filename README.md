# CircuitMind AI

CircuitMind AI is an offline-first electronics workspace for building physical circuits, reviewing engineering findings, exploring supported simulations and generating firmware.

## Start

Install Node.js 22 or newer, then run from this folder

```sh
npm ci
npm start
```

Open [CircuitMind AI](http://127.0.0.1:4178). The default bind address is `127.0.0.1:4178`; choose another interface/port by setting `CIRCUITMIND_HOST` (for example `CIRCUITMIND_HOST=localhost:4179 npm start`, or `$env:CIRCUITMIND_HOST='localhost:4179'; npm start` in PowerShell). On Home, choose **Explore the guided demo** for links into the working workspaces. **Create the V4 sample** opens the project dialog and lets you choose a new project name. Existing projects are preserved.

When deploying behind a reverse proxy, preserve the public `Host` header and set `CIRCUITMIND_HOST` to that exact host and port. CircuitMind intentionally does not trust `X-Forwarded-Host` or `X-Forwarded-Proto` from clients.

See [installation](INSTALLATION.md), [security](SECURITY.md) and [competition submission records](competition/FINAL_SUBMISSION_PACKAGE.md).

## Cloud demo versus Local Mode

| Capability | Cloud/demo environment | Local Mode |
|---|---|---|
| Circuit Studio, physical library, CircuitGuard and supported simulations | Available offline after the app loads | Available offline |
| Search, placement, wiring, project export and Academy | Available | Available |
| Cloud Mentor and quota | Requires a user-configured OpenRouter key and network access | Optional; offline explanations remain available |
| PDF/document retrieval and online discovery | Requires outbound HTTPS | Optional; import local documents or use the offline registry |
| Arduino compilation | Not provided by the hosted demo | Requires Arduino CLI, board core and libraries installed locally |
| Hardware measurements and flashing | Never implied by the demo | Require the user's own hardware and tools |

Before: the same interface could appear to offer online tutoring, compilation and manufacturer evidence without stating which environment supplied them. After: each capability is labelled by its local or optional dependency, and unknown electrical values remain review items rather than safety claims.

## Workspaces

- **Circuit Studio** provides searchable physical components, placement, pin inspection, wiring, movement, rotation, undo and project export.
- **Build** provides architecture drafts and hardware advice. **Review** runs CircuitGuard against the current project and shows evidence and unresolved findings.
- **Simulate** provides virtual instruments for supported numerical models. Physical artwork alone does not imply simulation support.
- **Code** generates supported firmware. Local compilation requires an installed Arduino CLI and the corresponding board cores and libraries.
- **Academy** provides guided lessons. Optional Mentor services require local Ollama or a user-configured cloud key.

Component artwork and source pin mappings vary in verification coverage. Source-declared internal connections are not manufacturer verification. Unknown ratings and unverified physical mappings must be checked against the exact board documentation before hardware use.

## Verification

Run `node --test` for regression tests and `node tools/verify-acceptance-gates.cjs` for the acceptance gates. Browser tests require Playwright and an available Chromium or Chrome installation. For the guided workflow run `node tools/browser-readme-journey.cjs`.

For licensed local component archives, use `node tools/import-physical-archive.cjs path/to/library.zip "Source name" "revision" imported-library.js`. See [asset credits](ASSET_CREDITS.md) for source licensing and attribution.

Project storage is browser-origin specific. Export a project to move it between computers. Do not enter secrets into shared project data.


## Release evidence

The [integration audit](competition/RELEASE_INTEGRATION_AUDIT.md) links the verified production demonstration, security checks and current limitations. To render the evidence PDF locally, run `node tools/build-submission-evidence.cjs OUTPUT.pdf` with Chrome installed.

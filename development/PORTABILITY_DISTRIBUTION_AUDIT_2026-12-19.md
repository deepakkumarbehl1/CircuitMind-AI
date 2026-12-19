# CircuitMind AI portability and distribution audit

Audited checkpoint `f5d33d1` on branch `codex/p2p3-integration`. The audit
did not inspect or modify the independent `codex/smart-hardware-warning`
worktree.

## Repository boundary

`CircuitMind-AI` is the intended application repository. Its parent directory
contains a separate Sigma application (`package.json`, `src`, `public`,
`server.ts`, desktop bundles and market/study tools). Those files are not
CircuitMind dependencies and must not be copied into a CircuitMind release.

The following are local infrastructure or generated state, not distributable
application inputs:

| Location | Classification | Distribution decision |
|---|---|---|
| `CircuitMind-AI/.worktrees/` | H — Git worktree infrastructure | Exclude from ZIP/GitHub; each worktree has its own branch and is not runtime input |
| `node_modules/` | E — installable third-party dependencies | Exclude; recreate with `npm ci` |
| `.arduino/`, `.arduino-data/`, `CircuitMind-AI.arduino-data/` | D — optional local firmware/toolchain state | Exclude; install Arduino CLI/cores separately when compiling |
| `.review/`, `.build/`, `.private/` | G — generated/private state | Exclude; `.review`, `.build` and private data must never be used as runtime source |
| Parent `tools/`, `src/`, `public/`, Sigma bundles and logs | G/H — separate application artifacts | Exclude entirely |
| `.codex/worktrees/` | H — Codex infrastructure | Never distribute |

No symbolic links, submodules or nested `.git` directories were found in the
exported application. The application `academy.js` is tracked and included.

## Dependency classification

### A/B/C — mandatory local runtime, build and test inputs

- Tracked `index.html`, `glass.css`, application JavaScript, `server.js`,
  `package.json` and `package-lock.json`.
- Tracked component registries: `coreLibrary.js`, `adafruitLibrary.js`,
  `imported-library.js`, `kicadPackageLibrary.js`, `kicadLegacyInventory.json`,
  `symbol-data.js`, `components.js` and `registry.js`.
- Tracked artwork under `assets/components/` and `assets/parts/`, with the
  source-aware asset route in `server.js`.
- Tracked electrical, dependency, simulation, firmware, Academy, Mentor,
  datasheet and CircuitGuard modules.
- Tracked PDF.js browser bundles and `PDFJS-LICENSE.txt`.
- `tools/` browser/regression/importer scripts and tracked fixtures.

### E — standard installable dependencies

`package-lock.json` pins `@resvg/resvg-js`, `@xmldom/xmldom`, `fflate`,
`playwright` and `sharp`. A clean export installed them with `npm ci
--ignore-scripts --no-audit --no-fund`; no dependency was copied from a
personal directory. The package has no `engines` field, so a release should
document a supported Node.js/npm version explicitly.

### D/F — optional development and online services

- Arduino CLI and board cores are optional firmware-compilation dependencies;
  generated firmware and AVR/ESP/RP acceptance do not require them to open the
  application.
- Ollama is optional local Tutor support.
- OpenRouter is optional cloud Tutor support and requires the user’s own key;
  the key is read from an environment variable and is not stored in the repo.
- GitHub search, Adafruit product API and manufacturer PDF retrieval are
  optional online discovery/documentation services. Offline registry, Studio,
  validation and pre-purchase workflows remain local-first.

## Component and product coverage

`node tools/registry-audit.cjs --json` reports:

| Measure | Actual count | Meaning |
|---|---:|---|
| Source/imported/search-indexed definitions | 10,126 | Flattened records available to the app |
| Unique component variants | 8,732 | Deduplicated identity variants |
| Unique physical artwork | 8,125 | Hash-distinct artwork records |
| Valid graphics | 10,126 | Asset validation passed |
| Valid terminal mappings | 10,126 | Physical connector mappings passed |
| Placement eligible | 10,126 | Generic Studio can place the records |
| Preserved duplicate records | 1,394 | Audited duplicates, not counted as unique variants |
| Exact source-backed electrical profiles | 3 | Not inferred from artwork or supplier listings |

The flattened records and artwork are committed. The source manifest pins
Fritzing core and Adafruit revisions; SparkFun, Seeed, Arduino and KiCad
entries still have null revisions/awaiting-archive status. Their absent raw
archives are not required to run the current app, but a fully reproducible
future import requires lawful archives or pinned revisions supplied separately.
Physical availability is therefore much broader than electrical, simulation or
firmware support. Pricing, stock and unsupported specifications are not
fabricated.

## Clean-export verification

A temporary `git archive f5d33d1` export was created without copying any
personal files, worktrees or ignored state. It contained 16,968 tracked files.

- `npm ci --ignore-scripts --no-audit --no-fund`: passed; 11 locked packages
  installed.
- `node --test`: **316 passed, 0 failed**.
- Clean exported `server.js` returned HTTP 200 for `/` on an isolated port.
- Clean exported pre-purchase browser journey: **passed**, 3 components, 3
  findings, 1 requirement, 2 inventory gaps, zero page errors/failed requests.
- Clean exported six-workspace release journey: **passed** on the second
  bounded run, including Academy, Architect, Build, Simulate, Code, Review,
  project export/reload, Mentor, firmware view, CircuitGuard and zero page
  errors/failed requests.
- Temporary archive and checkout were removed after verification. No personal
  files were added to the repository.

## GitHub and ZIP readiness

Before publication:

1. Publish only the `CircuitMind-AI` source tree at `f5d33d1` or a reviewed
   descendant, not the parent Sigma directory and not `.worktrees/`.
2. Include tracked registries, assets, import manifests, licenses, PDF.js
   notices, `package.json`, `package-lock.json`, tests, tools, specifications,
   development records and competition evidence.
3. Exclude `node_modules`, `.arduino*`, `.build`, `.review`, `.private`, local
   browser screenshots/caches and all worktree directories.
4. Run `npm ci`, `node --test` and the documented browser acceptance commands
   on the receiving machine.
5. Preserve `ASSET_CREDITS`/third-party notices and the source manifest when
   redistributing component artwork.

No `.gitmodules` or Git LFS pointers were found. The largest tracked file is
`kicadLegacyInventory.json` at approximately 32.3 MB; the repository pack is
approximately 85.5 MiB before local garbage from worktree operations. Run a
reviewed Git garbage-collection/large-file policy pass before public GitHub
publication; no history rewrite or push was performed by this audit. Historical
records contain personal Windows paths as evidence text, but no credential
values or private-key material were found.

## Final distribution design

- **GitHub source repository:** the tracked `CircuitMind-AI` tree, licenses,
  manifests, tests, docs and evidence; no personal runtime state.
- **Source ZIP:** the same tree plus `README.md`, `INSTALLATION.md`,
  `THIRD_PARTY_NOTICES.md` and `package-lock.json`; users run `npm ci`.
- **Runnable package:** optional platform-specific package containing the
  installed Node runtime/dependencies only if a release process later creates
  one; it is not currently committed or claimed.
- **Offline operation:** registry, artwork, Studio, CircuitGuard, Mentor,
  Academy, simulation and pre-purchase analysis work from committed data.
- **Online/optional operation:** discovery, manufacturer documents, Ollama,
  OpenRouter and Arduino toolchains require separate network/install steps.

This audit establishes source-tree portability. It does not claim that every
component has a verified electrical profile, that every external library can be
re-imported without its source archive, or that physical hardware/toolchains
are bundled.

## Final combined checkpoint: `90f3cc3`

The audit was repeated from a fresh `git archive 90f3cc3` export containing
16,976 tracked files. No files from the parent Sigma project, another Codex
worktree or a personal directory were copied into the export.

- `npm ci --ignore-scripts`: passed; 11 locked packages installed.
- `node --test`: **326 passed, 0 failed**.
- `npm start` on isolated port `127.0.0.1:4287`: HTTP **200**.
- `node tools/browser-warning-acceptance.cjs`: passed; real physical terminal
  wiring, `CM-PIN-001` active/resolved lifecycle, pre-purchase Mentor handoff,
  reload reevaluation and 390×844 panel visibility; zero page errors/failed
  requests.
- `node tools/browser-release-acceptance.cjs`: passed from the clean export,
  including six workspaces, project export/reload, Mentor and responsive checks.

The warning coordinator, browser acceptance harness, warning evidence JSON and
acceptance records are tracked in the distributable tree. Direct localhost
socket navigation, physical hardware, OCR/live external retrieval and native
cross-family compiler setup remain separate limitations; they were not copied
from personal state and are not misreported as portable runtime dependencies.

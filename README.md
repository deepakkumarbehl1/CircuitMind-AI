# CircuitMind AI

CircuitMind AI is an offline-first engineering workspace for exploring circuits, placing physical component variants, reviewing deterministic electrical findings, generating firmware and documenting design evidence. Its differentiators are source-aware component identity, direct circuit manipulation, numerical virtual instruments, CircuitGuard safety findings, contextual Mentor guidance and reproducible evidence records.

## Recommended competition demonstration

1. Install Node.js 22 or newer and run `npm ci`.
2. Start the application with `node server.js`, then open `http://127.0.0.1:4178`.
3. Open the V4 rover sample, run the project scan and show the high-rail, overload and conflicting-pin findings.
4. Preview a deterministic correction, apply it, then undo it.
5. Open Build, search for a physical component, place it, wire terminals and show contextual properties.
6. Open Simulate and demonstrate calculated multimeter, supply, signal-generator and waveform readings.
7. Open Code, select an Uno circuit, generate BME280/SHT31-D firmware, inspect the source and export the project.
8. Show Review, the evidence records and the known limitations. Do not claim hardware verification.

For the exact fresh-checkout procedure, see [`INSTALLATION.md`](INSTALLATION.md). For release assets, licensing and submission preparation, see [`competition/FINAL_SUBMISSION_PACKAGE.md`](competition/FINAL_SUBMISSION_PACKAGE.md).

Open `index.html` directly only for a limited offline audit. The recommended demonstration uses the local server so project persistence, protected compilation and server-routed workflows are available. Optional local AI requires Ollama with a locally installed model; optional cloud tutoring requires the user's own OpenRouter key and is disabled by default.

Select a sensor on the map, edit the example inputs and watch findings change. Export JSON before resetting. Browser storage is specific to the origin and may be unavailable for file URLs.

The sample is hypothetical. Each row represents one dedicated signal and a load group on a single rail. Units multiply current only. Example values are not measured or verified specifications. No physical wiring, ground, pin capability, transient, battery or full-board checks yet.

Run node --test with Node 22 or newer. See EVIDENCE.md for progress.
Optional cloud tutor on Windows: stop the regular server and run .\Start-Cloud.ps1 from this folder. Enter your own OpenRouter key in the hidden terminal prompt. Open http://127.0.0.1:4178 and select Tutor. Check quota or send the previewed circuit summary. The server uses openrouter/free exclusively. Provider availability and quotas vary. Restart without the key to disable cloud access.
Circuit Studio opens first. Click Components to search or drag one of 18 single-signal blocks. Drag between a numbered example pin and a socket, or edit the GPIO field. Move nodes, pan the grid, use Fit and zoom, and undo or redo within the session. GPIO 1 through 10 are illustrative canvas ports only. Other numbers appear off map. This is a signal study, not a complete schematic or board pinout.
Circuit Architect supports Adafruit BME280 and SHT31-D breakouts. Draft offline matches names and counts. Optional Ollama uses the local Tutor model to select profiles. Example GPIO pairs and addresses require physical verification. Only SDA and SCL are modeled. Sensor power is excluded. See the linked Adafruit guides in the inspector.
Search works offline against product URL slugs from RoboCraze and QuartzComponents. Refresh with node refresh.mjs when online. Links may change and listings are not validated part profiles. Robu is search-link only. Missing part records persist per browser origin. A saved single-signal template creates an independent unverified snapshot on the canvas. Controller records remain references.
Stage 3 — Run node server.js and open http://127.0.0.1:4178. Search for a model and click Discover online. Only this action initiates live discovery. The term goes to GitHub repository search and matching manufacturer paths. The Adafruit catalog is downloaded and searched locally on the server. Successful searches are cached for ten minutes and the Adafruit catalog for an hour in server memory. No cloud key required. PDF checks use known URL conventions for some Espressif, TI, Analog Devices, Raspberry Pi and ST families. Redirects, alternate filenames and provider limits can prevent results. PDF headers show availability only. Review the revision and exact variant before saving. No pinouts or ratings are imported automatically.

## Datasheet Intelligence
Start node server.js and open http://127.0.0.1:4178. Select a local PDF or choose Analyze PDF on a manufacturer result. PDF.js 6.5.438 runs in the browser. See PDFJS-LICENSE.txt. Local documents are not uploaded. The server retrieves only known manufacturer paths for live PDFs. Limit 25 MB, first 400 pages, text PDFs only. No OCR. Select candidate lines, view PDF page numbers, and save unverified evidence under My parts or export JSON. The original file is not stored. Differing values can be due to unrelated operating conditions. Pin tokens do not constitute a validated pin map. No extracted number changes engineering limits automatically.

Evelta listing refresh uses node evelta.mjs separately from node refresh.mjs. Listings are URL-derived search references only.

## Project workspace

Use + Project to start empty or choose the V4 rover sample. Existing cmStudy data is copied on first use. The old record stays unchanged. Projects persist in this browser origin. Settings renames a project or circuit and edits its illustrative controller and GPIO map. Select + Circuit to add a controller to the current project. Each circuit has its own 5 V load estimate and unknown input limit and current budget until entered in Power.

System review creates directed UART pin reservations. GPIO numbers may repeat on different controllers. Circuit Architect avoids reserved pins. The audit flags overlap with dedicated loads, I2C lines and other UART endpoints. Links are logical only. No real UART assignment, board capability, grounding, level, timing or shared supply validation is implied. Controller labels and up to ten user-editable ports are schematic examples only. Changing circuits clears canvas undo history. Export project downloads one JSON report containing all circuits, links and audits. The report is not a restorable backup.

## From datasheet to symbol
Select PDF lines and choose Build symbol. Review up to 512 labels. Peripheral mode creates dedicated signal sockets, with separate GPIO fields. Controller mode starts a separate circuit from GPIO labels. Source evidence is included in the project export. Use the built-in bus profiles for shared I2C. Generated symbols exclude power rails, current, bus semantics, physical package layout and direction checks. These require independent review.
The ESP32-P4 Function EV v1.5.2 preset lists ten J1 positions from https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html under Header Block. Other ports remain unconfirmed.

## Engineering verification
Set the maximum controller input voltage, controller output high and 5 V current budget under Power. For output loads also enter the receiver maximum in Studio. CircuitGuard lists rating comparisons and source coverage. System review assigns UART level findings to the receiving circuit. CircuitGuard can preview dedicated signal reassignment and supported I2C address changes on the active circuit. These are proposals for the model only. Check pin suitability, bus configuration and physical address selection. Apply changes as one undoable edit before switching circuits. No supply or voltage rating is edited. The exported report includes coverage and unresolved findings. This does not validate logic thresholds, tolerances, transients, power wiring, battery protection or hardware safety.

## Local owner and firmware
Run node server.js and open http://127.0.0.1:4178 on a trusted computer. Choose Sign in to create the first local password. Owner access gates compilation and OpenRouter, including quota. Guests can read browser projects. See SECURITY.md.
Scan Entire Project reviews all circuits and exports dependency results via Export project. Enter return path and converter observations under Power. Mark a motor or pull-ups in the load editor. Reports are partial and depend on those observations.
Firmware generates Arduino sketches per circuit. Changes persist locally. Download edited sketches for IDE builds. Local compilation accepts unchanged generated code only. Install Arduino CLI on PATH or set ARDUINO_CLI. Reference versions include arduino:avr 1.8.8, Adafruit BME280 Library 2.3.0, Adafruit SHT31 Library 2.2.2, BusIO 1.17.4 and Unified Sensor 1.1.15. Install libraries in the CLI environment or .arduino/libraries. No automatic upload.

## Universal physical archive imports

The Studio registry is fed by `coreLibrary.js`, `adafruitLibrary.js`, KiCad package data and the optional `imported-library.js`. To add a licensed local collection without network access, run:

`node tools/import-physical-archive.cjs path/to/library.zip "Source name" "revision" imported-library.js`

The adapter accepts ZIP files or extracted library directories containing FZP/FZPZ parts and KiCad `.kicad_mod` footprints. It validates safe entries, maps documented terminals, writes hashed artwork, resumes from content-hash checkpoints and preserves rejected entries. The generated library is loaded by the same generic registry and renderer; schematic-only symbols and unpaired graphics are not counted as interactive components.

For several supplied collections at once, place each archive/directory under `.review/physical/sources/` using its manifest id and run `node tools/import-collections.cjs`. The report lists imported, reused, rejected, duplicate and unavailable sources separately.

# CircuitMind AI
Open index.html directly for a zero-install audit. For optional AI, run node server.js and visit http://127.0.0.1:4178 with Ollama running and a local chat model already downloaded. Click Find models, choose a local model and click Explain. The browser calls localhost:11434 only on request. Use a local-only Ollama configuration for private work. No API key or package installation required.

Select a sensor on the map, edit the example inputs and watch findings change. Export JSON before resetting. Browser storage is specific to the origin and may be unavailable for file URLs.

The sample is hypothetical. Each row represents one dedicated signal and a load group on a single rail. Units multiply current only. Example values are not measured or verified specifications. No physical wiring, ground, pin capability, transient, battery or full-board checks yet.

Run node --test with Node 22 or newer. See EVIDENCE.md for progress.
Optional cloud tutor on Windows: stop the regular server and run .\Start-Cloud.ps1 from this folder. Enter your own OpenRouter key in the hidden terminal prompt. Open http://127.0.0.1:4178 and select Tutor. Check quota or send the previewed circuit summary. The server uses openrouter/free exclusively. Provider availability and quotas vary. Restart without the key to disable cloud access.
Circuit Studio opens first. Click Components to search or drag one of 18 single-signal blocks. Drag between a numbered example pin and a socket, or edit the GPIO field. Move nodes, pan the grid, use Fit and zoom, and undo or redo within the session. GPIO 1 through 10 are illustrative canvas ports only. Other numbers appear off map. This is a signal study, not a complete schematic or board pinout.
Circuit Architect supports Adafruit BME280 and SHT31-D breakouts. Draft offline matches names and counts. Optional Ollama uses the local Tutor model to select profiles. Example GPIO pairs and addresses require physical verification. Only SDA and SCL are modeled. Sensor power is excluded. See the linked Adafruit guides in the inspector.

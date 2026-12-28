# Fresh-checkout installation

Use Node.js 22+ and npm. From the repository root run `npm ci`, then `node server.js`, and open `http://127.0.0.1:4178` in a modern Chromium browser. Playwright 1.66.0 is the documented acceptance dependency; browser binaries may require separate installation.

The application is offline-capable and requires no cloud key. Ollama and cloud tutoring are optional and must remain local/user-configured. Arduino CLI/IDE toolchains are optional; recorded versions are AVR 1.8.8, ESP32 4.0.0 and RP2040 6.5.0. Compilation is not hardware verification. Never submit credentials, `.env*`, Arduino data, caches, `node_modules`, worktrees or private archives.

The optional local Mentor uses `http://localhost:11434` by default. If Ollama runs on another local port, set `localStorage.cmOllamaEndpoint` to an `http://` or `https://` localhost, `127.0.0.1` or `::1` origin. Non-local endpoints are rejected by the client; the core application remains usable when Ollama is unavailable.

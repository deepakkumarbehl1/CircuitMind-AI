# Release ZIP reproduction — 2026-12-28

Archive tested: `CircuitMind-AI-main-e95de30.zip`

- SHA-256: `3244e227d5c8c8e6e72fbfe5bbe21832e7066fb3e8a7ab31deb6e5ba3a8e141d`
- Extractor: Windows PowerShell `Expand-Archive`
- Environment: Windows, Node.js 22+, npm lockfile install
- Archive contents: 17,055 entries; no `node_modules`, `.build` or `.arduino` payload was relied on

Reproduction commands:

```powershell
Expand-Archive .\CircuitMind-AI-main-e95de30.zip -DestinationPath .\clean-checkout
Set-Location .\clean-checkout
npm ci --no-audit --no-fund
node --test server.test.js startup.test.js
npm start
```

The clean extracted checkout installed dependencies and passed the focused server/startup suite: 11/11. The application printed `http://127.0.0.1:4178`. Cross-process localhost probing from this managed execution environment could not connect to that isolated server, so socket-level browser access is not claimed here; handler-routed Chromium evidence remains the reproducible browser path. The archive is an older `e95de30` release artifact, not a claim that it contains later commits.

The configured Git remote is `https://github.com/deepakkumarbehl1/CircuitMind-AI.git`, but GitHub DNS/network access was unavailable during this audit. No live deployment URL or GitHub release was reachable and none is claimed as tested. A future release should publish the checked source archive, `package-lock.json`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, component source manifests and the commands above.

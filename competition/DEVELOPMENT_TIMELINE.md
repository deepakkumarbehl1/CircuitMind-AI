Earlier repository checkpoints include 04241ef for projects, b15adc4 for evidence symbols and a0f4306 for verification. See daily-logs/2026-12-14.md for the current session.

## 2026-12-15 — Functional Studio and IDE integration checkpoint

The production script graph now includes the contextual Mentor adapter. Generic physical rendering keeps a labelled fallback visible when an asset request fails, and a transparent body hit target makes asset-backed parts movable without changing connector coordinates. Click placement uses a bounded two-column layout for readable multi-component circuits. The offline Chromium acceptance harness loaded the real DOM, production scripts and stylesheet, selected seven data-driven component categories (ESP32-S3, resistor, capacitor, HC-SR04, XL6009, battery and DRV8833), wired terminals, moved/rotated parts, exercised removal and undo/redo, and observed Mentor connected. Result: 252 regression tests and the offline lifecycle passed; localhost browser acceptance remains separately blocked and is not claimed.

The production IDE harness subsequently passed in Chromium through the server handler, verifying the shell, two physical placements, bounded movement, terminal wiring, localStorage persistence and two viewport screenshots with 0 page errors. Direct loopback and registry-wide random browser acceptance remain separate limitations.

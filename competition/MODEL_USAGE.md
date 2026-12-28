2026-12-14 Asia/Kolkata — Codex coding session. No independently measured token usage, cost or model configuration recorded.

2026-12-15 Asia/Kolkata — Evidence-only Goal on thread `01a273ad-d06e-78f2-bc8c-aa2a6ce6476e`. The Goal API exposed creation time, initial usage `0`, and a pre-closure snapshot of `28,850` tokens over `166` seconds; model name, reasoning configuration and a distinct session identifier remain unavailable. See [`sessions/2026-12-15-goal-evidence.md`](sessions/2026-12-15-goal-evidence.md).


## 2026-12-22 release session

Codex performed repository and branch inspection, source review, targeted fixes, browser automation, security checks and evidence packaging. A separately verifiable model configuration, reasoning setting and per-session token count were unavailable for this run.

## Forward task-to-model policy

This is a planning policy for future sessions, not historical usage evidence. Use a general coding model with standard reasoning for bounded UI, documentation and test maintenance. Use a high-reasoning coding model for security-sensitive server changes, electrical validation, importer correctness and migration work; require focused tests and an independent read-only diff review. Use a multimodal-capable model only when screenshots, diagrams or video comparison are part of acceptance. Keep deterministic calculations, CircuitGuard findings, identity/variant matching and approval decisions in code; an LLM may summarize evidence or propose actions but may not certify safety or silently mutate a project. Historical sessions whose model, reasoning effort or token telemetry was not captured remain explicitly unknown.

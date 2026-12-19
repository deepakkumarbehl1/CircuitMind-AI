# Approved-video UI transformation evidence

- Branch: `codex/ui-transformation` in the isolated P2/P3 worktree. Main and the evidence-pack branch were not modified or pushed.
- Owner reference: local `CircuitMind-AI-Design-Preview.mp4`, 30.5 seconds, 1440×810. The owner supplied and approved it. Its path is input to `tools/compare-design-video.cjs`; the video is not copied into the repository.
- Checkpoints: `0107550` separates Academy and Review; `bc9e9cc` makes Circuit Studio canvas-first and adds reproducible video-frame comparisons. The Review visual circuit card follows those checkpoints.
- Browser evidence: `node tools/browser-visual-acceptance.cjs` passed in handler-routed Chrome at 1366×768, 1280×720, 1024×768 and 390×844. It exercised the real Home, Academy evaluation, component search and placement, contextual inspector, Review disclosures and actual circuit drawing, instruments and all three approved themes. Screenshots are local under `.review/visual/`.
- Reference comparison: `node tools/compare-design-video.cjs <approved-video-path>` generated side-by-side Home, Studio, selected component, dark, Nature and Review images under `.review/visual/`. The comparison exposed a missing visual circuit card on Review, which was then implemented using the existing physical canvas SVG. Layout, artwork scale and theme details still need final comparison.
- Regression: `node --test` passed 335/335 after the Studio and Review changes. `git diff --check` found no whitespace errors.
- Limitation: `tools/browser-release-acceptance.cjs` still expects the former six-workspace layout, Academy on Home and permanently visible controls. It is not a valid final acceptance gate for the redesigned UI until its assertions are updated. No direct localhost socket or physical hardware result is claimed.
- Raw Codex transcript, model metadata, token counts and exact activity telemetry are unavailable as repository artifacts; they are not reconstructed here.

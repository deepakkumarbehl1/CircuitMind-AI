# Sequential wire replay

In Circuit Studio, connect physical terminals normally to see a wire draw along its route. To replay existing connections, open **Edit tools → Replay wire drawing**. Routes trace in connection order. Select **Stop wire replay** to stop early. The replay never changes electrical connections or the saved project.

The thin strokes retain the original terminal positions. Unresolved routes remain dashed. The animation respects the wire-motion toggle and the operating system's reduced-motion preference.

The [browser test](../../../..//tools/browser-wire-replay.cjs) uses real pointer connections in Chrome and checks successive path offsets, stop, automatic completion, unchanged wiring and disabled motion. Run `node tools/browser-wire-replay.cjs` from the repository root with Playwright and Chrome installed.

[Screenshot](sequential.png) · [Observed results](report.json)

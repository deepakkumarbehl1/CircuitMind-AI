# Live wire preview

Click a physical terminal and move toward another, or drag between terminals. The thin animated preview snaps to the same obstacle-aware route used for the finished wire. Away from a terminal it uses a temporary right-angle preview. Motion preferences still apply.

The [browser test](../../../../tools/browser-wire-replay.cjs) uses real mouse clicks and drags to compare preview paths with committed paths. It also verifies sequential replay and its controls. [Live preview](live-preview.png) · [Replay](sequential.png) · [Browser results](report.json)

Run `node tools/browser-wire-replay.cjs` with Chrome and Playwright installed. The [regression log](node-test.log) records 437 passing tests and the [gate log](acceptance-gates.log) records the acceptance checks.

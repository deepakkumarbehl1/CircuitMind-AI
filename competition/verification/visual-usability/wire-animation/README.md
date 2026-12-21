# Wire drawing animation

In Circuit Studio, connect two physical terminals by clicking each one or dragging between them. A newly connected wire draws along its routed path over 850 ms, then a subtle moving highlight indicates the wire. Use **Edit tools → Animate wires** to switch it off. The system reduced-motion preference also disables animation.

The [browser screenshot](wire-drawing.png) captures a real mouse-created wire during its reveal. [Browser results](browser.json) verify the animation and disabled mode. The [regression log](node-test.log) records 433 passing tests.

Reproduce with `node tools/browser-wire-animation.cjs` (Chrome and Playwright required). The test starts an isolated local server and closes it afterward.

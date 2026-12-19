# Physical junction-marker acceptance

Command:

```text
node tools/browser-junction-acceptance.cjs
```

Handler-routed Chromium placed three generic DS3231 physical modules, connected
two wires to the same documented terminal and verified the actual canvas state:

- 4 rendered parts (controller plus three modules)
- 2 physical wires
- 1 junction marker at the shared terminal
- marker screen box: `8.56 × 8.56` px
- zero page errors and zero failed requests

The marker is derived from the shared terminal net in `canvas.js`; no component-
specific junction renderer or random connection point is used. Wire crossings
remain terminal-connected only and are not treated as electrical junctions.
Multi-component touch movement and explicit crossing-editing acceptance remain
separate items.

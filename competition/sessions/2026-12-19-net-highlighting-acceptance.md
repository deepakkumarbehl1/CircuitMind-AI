# Net highlighting acceptance — 2026-12-19

## Scope

The generic canvas now exposes net-focused editing without changing physical
terminal coordinates or the electrical netlist. A user can use **Highlight
net**, shift-click a wire, or clear the focus with Escape. Connected wire
segments share the highlighted state; ordinary click-to-disconnect remains the
existing explicit edit action.

## Verification

- Command: `node tools/browser-ide-acceptance.cjs`
- Result: passed (exit code 0).
- Browser evidence: 9 visible physical parts, 84 terminals, 2 wires,
  `netHighlight=true`, zoom/pan, movement, rotation, alignment, undo/redo,
  save/reload and lazy XL6009 search/place/reload all passed.
- Page errors: 0.

## Boundaries

Junction markers are rendered only when multiple wires share a documented
endpoint. A dedicated dense-junction fixture, touch movement and explicit
crossing-vs-connected editing remain partial checklist items. Crossings do not
create electrical connections implicitly.

# Non-dialog keyboard acceptance

Checkpoint: `touch multi-select checkpoint`.

Command:

```text
node tools/browser-keyboard-acceptance.cjs
```

Handler-routed Chromium opened every non-dialog drawer in the production shell
and walked the global Tab order until every visible control in each drawer had
received focus. The run used the real six-workspace DOM and reported no page
errors or failed requests.

| Drawer | Visible controls reached |
| --- | ---: |
| Component library | 66 / 66 |
| Circuit Architect | 4 / 4 |
| Engineering Mentor | 7 / 7 |
| System connections | 1 / 1 |
| Datasheet Intelligence | 3 / 3 |
| Virtual laboratory | 16 / 16 |

Total Tab steps: 185. The generic Multi-select canvas control is included in
the Architect drawer traversal. Evidence is stored in
`browser-keyboard-acceptance.json`.
The dialog-specific focus trap remains covered by the release acceptance; this
gate covers non-dialog drawers only.

Direct localhost socket navigation remains in the external acceptance backlog;
this run uses the established server-handler transport.

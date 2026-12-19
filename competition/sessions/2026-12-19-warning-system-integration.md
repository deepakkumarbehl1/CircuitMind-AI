# Smart Hardware Warning System integration

Date: 2026-12-19  
Branch: `codex/p2p3-integration`  
Independent source branch: `codex/smart-hardware-warning`  
Integrated commits: `ef5593f` and `5a0147b` (original source checkpoints
`1ff0d3f` and `46ed198`)

## Evidence

- `node --test warning-coordinator.test.js mentor-ui.test.js hardware-advisor.test.js startup.test.js`: 24 tests passed after the object-terminal normalization regression was added.
- `node tools/browser-warning-acceptance.cjs`: handler-routed Chromium passed.
- The production canvas placed the real HC-SR04 physical variant and connected a documented ECHO terminal to an ESP32-S3 GPIO by clicking two terminal controls.
- CircuitGuard produced one source-backed `CM-PIN-001` critical finding. The warning panel displayed the severity and evidence, and Locate focused the affected terminal.
- Removing the physical wire caused one resolved warning. Pre-purchase analysis reported 3 findings and 1 requirement and reached Mentor. Reload reevaluated the saved circuit. The panel remained visible at 390×844.
- `pageErrors=[]` and `failedRequests=[]` in the browser report.

## Limitations

Transport was handler-routed because direct localhost socket navigation remains
the documented external blocker. This record does not claim physical hardware,
live external retrieval, OCR or complete component-specific warning coverage.

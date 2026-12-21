# Design proposal — awaiting approval

Seven workspace previews show a restrained navy navigation rail, teal actions, pale canvas, consistent cards and a compact contextual header. The images use the running application and its actual component artwork. The proposal stylesheet is injected by the capture tool only; it is not loaded by the production website.

- [Home](01-home.png)
- [Circuit Studio](02-studio.png)
- [Engineering Review](03-review.png)
- [Firmware Studio](04-firmware.png)
- [Build Planner](05-build.png)
- [Simulation Lab](06-simulation.png)
- [Academy](07-academy.png)

Reproduce with `node tools/capture-design-proposal.cjs` after installing dependencies and Chrome. The preview uses existing application controls and engines. Final production styling, theme behavior, responsive layouts and interaction acceptance remain subject to approval and implementation.

Additional approval previews cover [dark mode](08-dark-home.png), [mobile Home](09-mobile-home.png), [mobile Studio](10-mobile-studio.png), [component search and pin preview](11-component-library.png), [pin inspector](12-pin-inspector.png) and [mobile library](13-mobile-library.png). The Review breakdown uses actual finding counts. The Simulation preview groups advanced instrument controls, and Build uses spaced control cards. Preview-only JavaScript also separates the older reference-definition panel from the physical results. These treatments are not enabled in production.

## Approval recorded

The owner subsequently approved this design. The production implementation and fresh captures are recorded in [approved production](../approved-production/README.md). This proposal remains preserved as the original reference.

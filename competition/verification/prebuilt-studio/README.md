# Pre-built Studio verification

Pre-built Studio is an integrated CircuitMind workspace directly below Academy. The implementation was first verified in a separate development copy and then brought into main. Projects open as independent editable copies in Circuit Studio.

## Scope

Seven original project configurations span Beginner, Intermediate and Advanced. They use pinned existing physical artwork and terminal identities. Source links and component details are available in each project dialog. The divider uses an ideal virtual supply. Sensor projects are wiring exercises; the analog loopback is an unverified hardware bench design.

Firmware generation is supported for the climate, humidity and dual-climate Feather configurations. The distance, ranging hub and analog loopback projects explicitly report missing verified drivers. Firmware compilation and physical hardware operation are not established by these tests. The divider is supported by the existing DC simulator; the sensor projects are not full device simulations.

## Verification

- `node --test prebuilt-studio.test.js` checks identity, terminal mapping, wiring, independence, supported firmware and simulator behavior.
- `node tools/browser-prebuilt-studio.cjs` launches a local server on an available port and exercises navigation, search, level filters, artwork, all seven project imports, the physical divider wire interaction, simulation, persistence and theme selection. Chrome and Playwright are required. Set `CIRCUITMIND_EVIDENCE_DIR` to capture output in a chosen directory.
- [Browser results](browser.json), [gallery](gallery.png), [dark gallery](gallery-dark.png), [project details](project-details.png) are actual browser outputs. The browser report records unsupported firmware and simulation explicitly.

Artwork and pin mappings are checked against the existing library; this does not independently verify all electrical operating conditions or substitute for hardware testing. Check voltage, addresses and power requirements against the exact boards before assembly.

## Final local checks

The integrated main browser journey passed all seven projects with no page errors. The complete main regression suite passed 546/546. Main's focused origin and startup tests passed, including localhost, 127.0.0.1, a custom port, deployment-style host validation, same-origin API rejection, optional module failure and timeout degradation. A handler-routed browser request trace recorded zero large registry requests during startup and six registry/catalog requests only after the component library was opened. Direct route rendering was also checked at 375, 768 and 1440 pixels with three visible cards and no horizontal overflow. Unsupported firmware and simulation are reported explicitly.

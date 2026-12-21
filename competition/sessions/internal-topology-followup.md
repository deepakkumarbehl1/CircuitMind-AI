# Internal topology follow-up

On codex/visual-usability, the production topology now incorporates source-declared Fritzing internal bus groups. Circuit Studio keeps these links separate from drawn wires. CircuitGuard, the basic inspector and simulation netlist construction consume the same electrical edges. Unconnected bus groups do not create floating nets.

Verification

- `node --test internal-topology.test.js` passed three tests for transitive connections, independent nets, invalid references, persistence and an analytical 5 mA resistor circuit.
- `node tools/browser-internal-topology.cjs` passed actual mouse connections on the Arduino Nano Rev3 shared source board view and a resistor. The two source-declared terminals share a net; the canvas retains two drawn wires. The browser also rotates the board and verifies displayed pin labels remain upright. [Screenshot and result](../verification/visual-usability/internal-topology/).
- `node --test` passed 373 tests.
- `node tools/verify-acceptance-gates.cjs` passed 38 gates and 41 focused tests.

The browser test verifies connectivity, not the Nano's active electrical behavior. Internal bus data is only as complete as the imported source. Modules without validated simulation models remain partial in simulation. The full manufacturer-verified module goal remains open.

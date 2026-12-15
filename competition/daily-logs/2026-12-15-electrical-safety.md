# CircuitGuard electrical safety evidence

Codex added regression fixtures for fuse interrupt capacity, motor driver startup and stall thresholds, and direct battery charger compatibility. The full Node regression suite passed 130 tests and the acceptance validator ran seven safety behavior checks. The fixtures use synthetic specifications. Live Studio input binding and browser acceptance are pending. See the [acceptance matrix](../../development/ELECTRICAL_SAFETY_ACCEPTANCE_MATRIX.md) for rule identifiers and limits.

Follow-up work wired CircuitGuard to Studio's physical nets and added the inspector workflow for attributed ratings and operating inputs. Regression fixtures cover correction rollback and reload, UART/SPI wiring, PWM timer conflicts, and charging and balancing checks. The acceptance validator runs 25 behavior tests. Browser acceptance remains pending.

Routed Chrome integration now covers inspector-to-BOM reassessment and the divider approval, undo, redo and reload flow with synthetic fixtures. The browser test uses the real application server handler without loopback networking. Hardware acceptance remains pending.

Electrical checkpoint `63964c7` was integrated with the current Studio without replacing newer library, discovery, firmware or simulation work. The combined integration suite passed 80 tests with zero failures across CircuitGuard, power-tree analysis, startup/static serving, firmware/access, simulation and server compatibility. Browser, hardware and outbound-network limitations remain separately recorded.

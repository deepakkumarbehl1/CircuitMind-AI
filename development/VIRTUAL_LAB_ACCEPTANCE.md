# Virtual laboratory acceptance

The virtual laboratory is a bounded instrument layer over `simulation.js`. It does not create a second solver and it never treats an imported physical part as simulatable unless that part declares a validated model.

## Implemented behavior

- The multimeter supports DC voltage, current, resistance and continuity. Voltage reports polarity and range overruns. Current requires a selected simulated branch. Resistance and continuity refuse energized circuits and return explicit unknown/unsafe diagnostics when evidence is incomplete.
- The oscilloscope consumes transient history and reports frequency, period, amplitude range, peak-to-peak, duty cycle and RMS. It draws the calculated waveform, trigger line and grid in the Simulate drawer.
- The signal generator applies bounded frequency, amplitude, offset, duty-cycle and waveform overrides to a declared function-generator model without mutating the saved topology.
- The adjustable DC supply applies output enable, set voltage and current limit settings. Supported linear resistor loads are recomputed in constant-current mode; unsupported topologies remain an explicit unknown finding.
- Measurement diagnostics are passed to Mentor context and remain visible in the laboratory drawer. Runtime instrument settings persist separately from the saved circuit.

## Evidence

```text
node --test simulation.test.js virtual-lab.test.js startup.test.js
node tools/browser-virtual-lab.cjs
```

The focused suite covers independent reference circuits, polarity, range handling, safe and unsafe current/resistance configurations, an RC frequency-response reference, oscilloscope statistics, generator changes, current limiting and unsupported diagnostics. Handler-routed Chromium constructs two registry-selected physical loads, confirms saved project state, opens Simulate, attaches probes, measures the supported fixture and writes `browser-virtual-lab.json`, with a captured Simulate workspace screenshot at `.review/visual/virtual-lab-1366.png`; direct localhost socket acceptance remains in the external blocker backlog. No hardware measurement or unsupported nonlinear model is claimed.

The implementation was developed in the isolated `codex/virtual-lab` worktree from the latest committed `main` (`15ba104`) and does not modify firmware-generation code.

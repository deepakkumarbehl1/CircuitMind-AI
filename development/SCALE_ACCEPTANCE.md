# Registry and large-circuit scale acceptance

Checkpoint: UI transformation follow-up checkpoint (P2/P3 continuation from
`47460f1`).

The controlled browser fixture uses the production server request handler, the
real `catalog.js` bulk-registration API and the generic Studio renderer. Fixture
rows are created only inside a fresh browser page and are never written to the
physical library or counted as production components.

## Results

| Scenario | Result |
| --- | --- |
| Registry at 10,000 indexed definitions | 6,818 isolated rows added; batch 196.30 ms; exact variant search 13.80 ms; broad resistor search 16.90 ms |
| Registry at 25,000 indexed definitions | 21,818 isolated rows added; batch 438.80 ms; exact variant search 26.10 ms; broad resistor search 42.40 ms |
| 25 placed physical loads | 26 rendered parts including the controller; import 116.90 ms; 32,612-byte project fixture |
| 50 placed physical loads | 51 rendered parts including the controller; import 147.90 ms; 65,104-byte project fixture |
| 100 placed physical loads | 101 rendered parts including the controller; import 213.40 ms; 130,106-byte project fixture |
| 20 route/search cycles | 789.90 ms total; 1 residual part and 1 residual card; no page errors or failed requests |
| Heap observation | `performance.memory` available with precise-memory-info; 47,378,862 → 56,733,964 bytes reported used heap (9,355,102-byte delta) |

Command:

```text
node tools/browser-scale-acceptance.cjs
```

The machine run also recorded `browser-scale-acceptance.json`. Exact and broad
searches remained discoverable after bulk registration, while 25/50/100 loads
were rendered through `Parts.peripheral`, `CircuitMindStudio.importProject` and
the existing canvas; no component-specific renderer was added.

## Interpretation and limits

- The bulk path validates each row before one indexed-search rebuild. This is a
  performance boundary for import/discovery batches, not a claim that the
  production library already contains 25,000 physical variants.
- The synthetic rows reuse one real source-backed artwork to isolate registry
  and renderer costs. They are not supplier listings, electrical profiles or
  additional component records.
- The heap value is a Chromium measurement with precise memory reporting. It is
  evidence for this bounded session, not a multi-hour soak, GC proof or leak
  certification.
- Direct localhost socket navigation remains in the external acceptance
  backlog; this run uses the same handler-routed browser mechanism as the other
  verified local journeys.

# Power-tree acceptance handoff

These inputs cannot be derived by the current CircuitGuard net topology alone. Each gate starts **Not Started** for the dedicated power-tree Goal.

| ID | Required output | Acceptance scenario | CircuitGuard consumers |
|---|---|---|---|
| PT-SAFE-01 | Per-net voltage bounds with a reference and operating state | Two isolated rails remain distinct. An unresolved reference or conflicting source produces an unknown bound. A ripple fixture preserves positive and negative excursions independently. | CM-PIN-001, CM-ADC-002, CM-RESISTOR-001, CM-CAPACITOR-001–004, CM-DIODE-002 |
| PT-SAFE-02 | Branch current bounds and durations per operating scenario | Running, startup and sustained stall yield different current envelopes. A shared supply sees concurrent demand without duplicating a load. Unknown loads are explicit. | CM-MOTOR-001–004, CM-CURRENT-001, CM-MOSFET-002/003 |
| PT-SAFE-03 | Fault-current bounds and protection path coverage | Trace all sources reaching each fault, verify fuse bypasses, and retain unknown loop impedance rather than producing a zero-current fault. Report both the minimum and maximum fault-current envelope when evidence supports them. | CM-FUSE-003/004 and clearing curves, downstream withstand |
| PT-SAFE-04 | Active path and rail state during power-up, shutdown and charging | A powered driver feeding an unpowered receiver is detected during sequencing. Directional and switched paths follow their documented states; unsupported transitions stay unknown. | CM-SEQUENCE-001, CM-CHARGE-010/011, protection and reverse-current checks |
| PT-SAFE-05 | Time-domain voltage/current envelopes with source and scenario | Report pulse bounds and repetition separately from DC or RMS values. Missing waveform evidence stays unknown in switching, regenerative and thermal scenarios. | CM-MOSFET-004, CM-THERMAL-001, dynamic balancing and capacitor ripple |

For each gate, record the implementation function, focused test, actual verification result and limitations before changing its status. Keep component ratings independent of solver output.

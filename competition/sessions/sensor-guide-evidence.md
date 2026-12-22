# Sensor guide evidence

Exact SHT31-D and TSL2591 breakout variants now have source-linked pin roles, supply guidance and I²C addressing. The SHT31-D address strap is checked against actual nets. The [browser evidence](../verification/visual-usability/sensor-guide-batch/README.md) records selection, inspector and persistence.

The audit reports 66 partial profiles and zero fully verified profiles. Electrical and physical revision evidence remains incomplete.

A search ordering change exposed a firmware regression. The new SHT31-D variant now has a separately bound firmware mapping, while the original variant remains covered. Both address straps and reset handling are tested.

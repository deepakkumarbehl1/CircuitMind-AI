# Axial Schottky rectifier review

Reviewed exact onsemi 1N5817 and 1N5819 DO-41 records against [1N5817/D Rev 11](https://www.onsemi.com/pub/Collateral/1N5817-D.PDF), including the Case 59-10 polarity band and the distinct 20 V and 40 V reverse ratings. The generated footprint has 9.2 mm pad spacing. Lead forming and assembly suitability remain application dependent.

Circuit Studio binds the documented anode/cathode and 1 A average rectified rating to CircuitGuard. The rating is conditional on the datasheet mounting and temperature conditions. The 25 A surge is nonrepetitive and is not used as a continuous current rating. Reverse leakage, thermal runaway, and actual cooling still require application review.

Chrome wired both variants, detected excessive reverse voltage, corrected it and restored the saved circuit. The test also exposed and fixed an inspector save failure when a documented rating already carried a condition. The current input explicitly requests average rectified current.

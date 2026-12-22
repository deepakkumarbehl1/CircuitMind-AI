## Component audit for source checkpoint 8bcdb49

The corrected contact sheets use the production catalog profile at each source-row index and the production HardwareArt renderer. Search-by-name in the original generator could select a different duplicate. Each sheet adds documented terminal locations and the exact profile identifier. An independent Chromium page renders the sheets while Studio retains the catalog. The generator checks image decoding, fallback text, absence of image URLs on quarantined rows and marker counts.

The historical audit flagged 1,140 rows by comparing literal names per artwork hash. Production normalizes case, punctuation and spaces and quarantines 1,129 rows. The remaining 11 rows are identified individually in Artwork_Count_Reconciliation.json. Deduplication by production variant yields 938 quarantined search entries among 8,733 searchable variants. Total source rows are 10,126. Three exact electrical profiles and five unmatched references retain their earlier scope.

Sheet 97 contains 34 labelled quarantines in 40 cards. Ten actual Studio placements exercised four labelled quarantines and six decoded images. The 254 sheets cover all source rows. Mouse-placement coverage is limited to the ten-part sample. Review_Required.csv retains 94 open cases from the 968-row triage history.

Reproduce with Node and Chrome using the following commands from this worktree. The packaging step uses Python 3 standard-library ZIP and CRC checks.

```text
node tools/render-production-contact-sheets.cjs OUTPUT
node tools/reconcile-audit-artwork.cjs OUTPUT
node tools/browser-artwork-triage.cjs > OUTPUT/Browser_Artwork_Triage.json
node --test tools/registry-audit.test.cjs physical-assets.test.js
python tools/package-audit-evidence.py PREVIOUS_REPORT_DIRECTORY OUTPUT NEW_ARCHIVE.zip
```

Focused verification passed all five tests. The versioned evidence package has SHA-256 `a7215736870163bf38f165cf4cd40e192fb870d12a43c9348575ee4f646b34df` and contains 254 PNGs. Historical investigation timestamps in preserved reports date those earlier measurements. Report_Checkpoint.txt and Audit_Metadata.json apply to the accompanying CSVs.

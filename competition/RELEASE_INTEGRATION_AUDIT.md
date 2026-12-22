# Release integration audit

## Scope and preservation

The release candidate descends from local main `6e619b52` and the remote visual branch `a087a299`. The checked-out integration branch was `codex/visual-usability` at `aaae16c2`. Remote `main` did not exist at the pre-push inspection. Existing recovery references and all other worktrees were retained.

The Architect worktree has an uncommitted `studio.js`; the visual-redesign worktree has uncommitted package files. The main working directory also contains an edited live-wire report and untracked user archives, PDF and smoke output. Other worktrees contain untracked audit output. These files were left untouched and excluded from the release commit. They are not part of the distributable.

## Contributions

The canonical [evidence pack](CODEX_EVIDENCE_PACK.md) and [index](EVIDENCE_INDEX.md) contain both instances' historical sections. Patch-equivalence checks found no missing commits from the unified-evidence or release-candidate branches. The virtual-lab implementation is present and has subsequently been extended. The historical UI audit contribution `54b9361d` was preserved by copying its unique audit report and tooling. Its renderer and count assertions target historical checkpoint `8bcdb49`; run those tools on that checkpoint, not against the current catalog. Earlier implementation commits and integration commits remain distinct in the evidence records.

## Verification

- The full regression suite on `aaae16c2` passed 534/534. Subsequent changes are release documentation, audit tools and evidence files.
- The IDE, release, Studio and Virtual Lab browser journeys passed, with the transport and limitations recorded in [the visual report](FINAL_VISUAL_AND_MANUFACTURER_CHECK.md).
- A fresh production-interface [demonstration](verification/final-release-demo/report.json) used a BME280, SHT31-D, ESP32-S3 Feather and virtual supply. It exercised eight mouse-wired connections, animated wire replay, engineering review, the ideal BME280 register probe, generated firmware, project export and reload. The sketch and project are included with the screenshots. This demonstrates software behavior; physical hardware and compilation are not established by the demo.
- `npm audit --json` returned zero known vulnerabilities for the locked dependency tree at the time of review. The [npm notice manifest](../third_party/npm-notices/manifest.json) lists 82 locked packages and the 19 installed on this Windows platform, including companion upstream notices for three packages that omit their own license file.
- The [secret scan](verification/final-release-demo/final-secret-audit.json) checked tracked text under 2 MiB and searched the release history for high-confidence credential patterns. No matches remained. Two earlier broad matches were embedded supplier identifiers, confirmed by their word context. Pattern scanning does not detect every possible secret.

## Remaining limitations

Full manufacturer verification remains incomplete. The latest audit reports 33 verified bare-device profiles, 58 partial profiles and zero fully verified assembled boards. Generic footprints and provisional artwork are labelled. Simulation covers supported models only. The owner must confirm competition eligibility, attendance and final submission details. No competition form was submitted.

The project has no owner-approved open-source license. Third-party terms and exclusions are recorded in [the license inventory](THIRD_PARTY_LICENSE_INVENTORY.md) and [notices](../THIRD_PARTY_NOTICES.md). Publication beyond the requested existing private repository requires owner approval and resolution of outstanding permissions. The source archive excludes local worktrees, private archives and untracked files.


## Clean checkout

The isolated checkout of `5e27da51` completed `npm ci --offline` with 19 packages and zero reported vulnerabilities. npm warned about the esbuild postinstall script. Real HTTP startup returned 200 for the application and two scripts. All 21 notice hashes matched. The [clean browser release journey](verification/final-release-demo/clean-browser-release.json) passed across five viewport checks with no page errors or failed requests. Browser requests used the production handler; direct HTTP startup was checked separately. See [the checkout result](verification/final-release-demo/clean-checkout.json). Subsequent changes are documentation and evidence only.

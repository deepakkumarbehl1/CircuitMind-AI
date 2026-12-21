# Source pin agreement follow-up

Historical snapshot at 9cc891ec. See the [latest source recovery](../../../sessions/fritzing-cross-folder-source-recovery.md) for current counts and results.

The production library currently exposes 6,104 default searchable definitions.
The browser audit compared the displayed registry identity, artwork hash and
terminal signature with a pinned-source index. It found 5,395 matches and 709
without an indexed agreement. The [per-record results](source-pin-records.jsonl)
and [browser summary](source-pin-browser.json) are the current evidence.

| Kind | Searchable | Source agreement | No indexed agreement |
| --- | ---: | ---: | ---: |
| Complete module | 891 | 720 | 171 |
| Controller | 118 | 99 | 19 |
| Bare IC | 1,442 | 1,382 | 60 |
| Module package | 108 | 108 | 0 |
| Discrete component | 2,368 | 1,954 | 414 |
| Other physical component | 1,177 | 1,132 | 45 |
| Total | 6,104 | 5,395 | 709 |

Of the matches, 2,555 use pinned Fritzing drawings and 2,840 use KiCad
symbol-to-footprint mappings. The source replay also retains raw matches that
are not distinct default searchable variants. These are comparisons against
source definitions. They do not establish the correctness of a manufacturer's
physical board, voltage limits, or working simulation. Manufacturer board
position evidence is separate and is reported per record where available.

The 709 unmatched records include 363 ambiguous artwork records, 187 other
source-backed physical artworks without an indexed match, 67 requiring source
review, 58 illustrations, 29 package adapters, four shared module artworks and
one provisional illustration. The inspector shows the absence of a matching
comparison. Do not treat these as verified pinouts. Generic footprint templates
remain separate from the default component count.

The source index contains 12 pinned archive/library entries and 7,173 raw
matches before registry deduplication and filtering. These entries do not
represent 12 fully verified manufacturers. The [requested library inventory](../../../REQUESTED_LIBRARY_INTEGRATION.md)
records eight requested collections, five with additions, one with no new
identities and two excluded for unclear redistribution terms.
Four board variants have separate manufacturer PCB evidence covering 52
physical positions. Their other six net-only contacts remain unverified.

KiCad overbar notation is displayed as a readable overline while the original
label remains available in the detailed mapping. See the [pin map](active-low-pin-map.png)
and [production inspector](source-pin-agreement.png). The inspector compares
saved snapshots against the current registry before displaying a match.

Run `node tools/browser-pin-agreement.cjs` with Playwright and Chrome to repeat
the registry comparison and six-category inspector journey over loopback HTTP.
The pinned-source replay commands are `node tools/audit-source-artwork.cjs
.review/physical .review/source-pin-agreement-audit.json --write-pin-agreement`
followed by `node tools/verify-kicad-source-replay.cjs` with the three pinned
archives and `--append-pin-agreement source-pin-agreement.json`. The archives
and their SHA-256 values are recorded in the index; they are not fetched by
the website. Rebuilding the Fritzing index alone replaces the KiCad entries.

The full `node --test` run passed 402 tests. The acceptance validator passed
38 gates and 41 focused tests. The IDE and release browser journeys passed;
the release journey used the server-handler transport. The final visual
journey used loopback HTTP and exercised placement, wiring, Fit All, zoom,
deletion, undo, redo, pin inspection and supported firmware generation.
The mixed simulation remains partial; module-wide numerical simulation,
10,000 fully verified modules and complete electrical profiles remain open.

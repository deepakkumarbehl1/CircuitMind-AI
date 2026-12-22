"""Assemble the 8bcdb49 evidence from preserved reports and a fresh production render."""
import csv
import hashlib
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED

baseline, dest, archive = map(Path, sys.argv[1:])
checkpoint = "8bcdb497f0de3b24fdf9962213a87734a0ef5c49"
def read(name):
    return json.loads((dest / name).read_text(encoding="utf-8-sig"))
def write(name, value):
    (dest / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

for src in baseline.iterdir():
    if src.is_file() and src.suffix in (".csv", ".json", ".txt", ".html") and src.name not in (
        "ARCHIVE_CHECKSUM.txt", "Browser_Artwork_Triage.json", "PRODUCTION_RENDERER_CONTACT_SHEETS.json"
    ):
        (dest / src.name).write_bytes(src.read_bytes())
assert read("Artwork_Count_Reconciliation.json")["productionNormalizedNameComparison"] == 1129
sheets = read("PRODUCTION_RENDERER_CONTACT_SHEETS.json")
assert sheets["checkpoint"] == checkpoint
assert [sheets[k] for k in ("sourceDefinitions","normalizedDefinitions","quarantinedSourceRecords","quarantinedSearchableDefinitions","sheets","fallbacksOnSheet97")] == [10126,8733,1129,938,254,34]
assert len(list((dest/"Contact_Sheets_PNG").glob("*.png"))) == sheets["sheets"]
with (dest / "Triage_Resolution_Report.csv").open(encoding="utf-8-sig", newline="") as stream:
    review = [r for r in csv.DictReader(stream) if r["status"] == "review-required"]
assert len(review) == 94
with (dest / "Review_Required.csv").open("w", encoding="utf-8", newline="") as stream:
    writer = csv.DictWriter(stream, fieldnames=review[0].keys())
    writer.writeheader()
    writer.writerows(review)
browser = read("Browser_Artwork_Triage.json")
assert browser["placed"] == len(browser["targets"]) == 10 and not browser["errors"]
assert all(r["actual"] == r["expected"] for r in browser["targets"])
assert sum(r["actual"]=="labelled quarantine" for r in browser["targets"]) == 4
for name in ("Artwork_Validation_Report.json","Registry_Integrity_Report.json","Terminal_Mapping_Report.json","Electrical_Evidence_Report.json","Rocker_Switch_Findings.json","Browser_Artwork_Triage.json","Audit_Metadata.json"):
    value = read(name)
    value["checkpoint"] = checkpoint
    if name in ("Audit_Metadata.json","Registry_Integrity_Report.json","Artwork_Validation_Report.json"):
        value["countInterpretation"] = "1,140 historical literal-name flags; 1,129 production source rows quarantined; 938 searchable variants quarantined. See Artwork_Count_Reconciliation.json."
    write(name, value)
write("Fallback_State_Reconciliation.json",{
    "checkpoint":checkpoint, "rawNameFlags":1140, "sourceRowsQuarantined":1129,"searchableVariantsQuarantined":938,
    "sheet97Fallbacks":34,"browserPlacements":browser["targets"],
    "interpretation":"A backup SVG group can sit behind a successfully decoded source image. A quarantined part instead has a labelled backup and no image URL."
})
summary = ("10,126 source rows produced 8,733 searchable variants from 8,732 raw variant identifiers. "
           "The catalog retains both documented terminal counts for one conflicting identity. "
           "1,140 source rows were flagged by the raw-name audit. Production ignores case, spacing and punctuation in names and quarantines 1,129 rows. Variant normalization leaves 938 searchable entries with that state. "
           "All 254 PNG sheets use normalized source-order profiles, including terminal positions. "
           "Sheet 97 contains 34 labelled quarantines in 40 cards. "
           "Ten fresh Studio placements verified four labelled quarantines and six source images with a successful decode. "
           "The placement sample does not imply registry-wide browser interaction coverage. "
           "94 triage cases still require review and are listed in Review_Required.csv. "
           "Three profiles match exact registry variants. Five additional reference profiles have no exact match.")
(dest/"Coverage_Statement.txt").write_text(checkpoint+"\n"+summary+"\n",encoding="utf-8")
(dest/"AUDIT_SUMMARY.html").write_text('<!doctype html><meta charset="utf-8"><title>CircuitMind component audit</title><h1>Component audit</h1><p>Source checkpoint '+checkpoint+'</p><p>'+summary+'</p><a href="Contact_Sheets_PNG/contact-sheet-097.png">Sheet 97</a> · <a href="Review_Required.csv">94 open cases</a>',encoding="utf-8")
manifest=read("AUDIT_MANIFEST.json")
manifest.update(checkpoint=checkpoint,archive=archive.name,reviewRequiredCases=94,quarantinedSearchableVariants=938,sourceRowsQuarantined=1129,rawNameFlags=1140)
write("AUDIT_MANIFEST.json",manifest)
with ZipFile(archive,"x",compression=ZIP_DEFLATED,compresslevel=6) as z:
    for item in sorted(dest.rglob("*")):
        if item.is_file():
            z.write(item,item.relative_to(dest).as_posix())
with ZipFile(archive) as z:
    assert z.testzip() is None
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix(".sha256").write_text(digest+"  "+archive.name+"\n",encoding="ascii")
print(archive, digest)

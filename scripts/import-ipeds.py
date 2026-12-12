"""Rebuild the US catalogue from NCES 2024 CSVs and the Nov 2026 Scorecard institution file."""
import csv
import json
import re
import subprocess
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlsplit


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        yield from csv.DictReader(stream)


def name_key(name):
    plain = unicodedata.normalize("NFKD", name.lower()).replace("&", "and")
    return "".join(c for c in plain.strip().removeprefix("the ") if c.isalnum())


def domain(url):
    return ".".join(urlsplit(url).hostname.lower().split(".")[-2:])


def website(value):
    value = re.sub(r"^https?://", "", value.strip(), flags=re.I)
    if re.fullmatch(r"[a-zA-Z0-9.-]+\.edu(?:/[a-zA-Z0-9._/-]*)?", value, re.I):
        return "https://" + value


def build(folder, score_file):
    scores = {r["UNITID"]: r for r in rows(score_file) if r["CURROPER"] == "1"}
    counts = defaultdict(lambda: [0, 0, 0])
    for row in rows(folder / "C2024_a.csv"):
        code = row["CIPCODE"]
        if (row["MAJORNUM"], row["AWLEVEL"], row["XCTOTALT"]) != ("1", "5", "R"):
            continue
        if re.fullmatch(r"(?:11\.\d{4}|14\.\d{4}|30\.7[01]\d{2})", code):
            index = {"11": 0, "14": 1, "30": 2}[code[:2]]
            counts[row["UNITID"]][index] += int(row["CTOTALT"])

    profiles = json.loads(subprocess.check_output([
        "node", "--import", "tsx", "-e",
        "const {universities}=require('./data/universities');"
        "console.log(JSON.stringify(universities.filter(u=>!u.id.startsWith('ipeds-')).map(({name,website})=>({name,website}))))",
    ]))
    names = {name_key(p["name"]) for p in profiles}
    domains = {domain(p["website"]) for p in profiles}
    records = []
    schools = sorted(rows(folder / "HD2024.csv"),
                     key=lambda row: (-sum(counts[row["UNITID"]]), row["UNITID"]))
    for row in schools:
        score = scores.get(row["UNITID"])
        if not score or score["TUITIONFEE_OUT"] == "NA" or score["OPENADMP"] == "NA":
            continue
        diplomas = counts[row["UNITID"]]
        if not sum(diplomas) or row["SECTOR"] not in ("1", "2") or row["ACT"] != "A":
            continue
        if any(row[key] != "1" for key in ("CYACTIVE", "UGOFFER", "DEGGRANT", "OPENPUBL")):
            continue
        url = website(row["WEBADDR"])
        name = row["INSTNM"].strip()
        if not url or name_key(name) in names or domain(url) in domains:
            continue
        names.add(name_key(name))
        domains.add(domain(url))
        records.append(dict(id=int(row["UNITID"]), name=name, website=url,
                            city=row["CITY"].strip(), state=row["STABBR"],
                            public=score["CONTROL"] == "1",
                            tuitionFees=int(score["TUITIONFEE_OUT"]),
                            admissionRate=None if score["OPENADMP"] == "1" else float(score["ADM_RATE"]),
                            openAdmission=score["OPENADMP"] == "1",
                            computing=diplomas[0], engineering=diplomas[1], data=diplomas[2]))
        if len(records) == 850:
            break
    if len(records) != 850:
        raise ValueError(f"Only {len(records)} distinct records qualified")
    return sorted(records, key=lambda item: item["name"])


if __name__ == "__main__":
    score_file = Path(sys.argv[2])
    records = build(Path(sys.argv[1]), score_file)
    # Retain the reviewed UNITID crosswalk for the original US profiles.
    path = Path("data/scorecard-existing.json")
    existing = json.loads(path.read_text(encoding="utf-8"))
    scores = {int(row["UNITID"]): row for row in rows(score_file)}
    for school in existing.values():
        row = scores[school["id"]]
        school.update(tuitionFees=int(row["TUITIONFEE_OUT"]), admissionRate=float(row["ADM_RATE"]))
    path.write_text(json.dumps(existing, indent=2) + "\n", encoding="utf-8")
    Path("data/ipeds-directory.json").write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

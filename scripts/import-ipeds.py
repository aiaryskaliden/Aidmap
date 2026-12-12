"""Rebuild the discovery index from the two extracted NCES 2024 CSV files."""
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


def build(folder):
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
        "console.log(JSON.stringify(universities.map(({name,website})=>({name,website}))))",
    ]))
    names = {name_key(p["name"]) for p in profiles}
    domains = {domain(p["website"]) for p in profiles}
    records = []
    schools = sorted(rows(folder / "HD2024.csv"),
                     key=lambda row: (-sum(counts[row["UNITID"]]), row["UNITID"]))
    for row in schools:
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
                            computing=diplomas[0], engineering=diplomas[1], data=diplomas[2]))
        if len(records) == 850:
            break
    if len(records) != 850:
        raise ValueError(f"Only {len(records)} distinct records qualified")
    return sorted(records, key=lambda item: item["name"])


if __name__ == "__main__":
    records = build(Path(sys.argv[1]))
    Path("data/ipeds-directory.json").write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

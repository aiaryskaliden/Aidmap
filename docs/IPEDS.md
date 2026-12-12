# US degree directory

The directory at `/explore/directory` is a discovery tool. A record means an institution reported bachelor's awards in a selected field in 2023–24. Confirm current programs, tuition, deadlines and international eligibility with the university. Directory entries have separate bookmarks and do not participate in eligibility scoring, admission estimates or automated plans.

Ask Maple about a university by its full name or institutional domain. For a directory match, Maple shows the reported degree counts, a direct link to the university and the directory entry. It keeps admissions and funding data separate from these historical counts.

## Reproduce the import

Download [HD2024](https://nces.ed.gov/ipeds/datacenter/data/HD2024.zip) and [C2024_A](https://nces.ed.gov/ipeds/datacenter/data/C2024_A.zip) from the [NCES IPEDS Data Center](https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx?gotoReportId=7&year=2024), accessed 2026-12-12. Extract both into one folder with filenames `HD2024.csv` and `C2024_a.csv`. With project dependencies installed, run from the repository root using Python 3.10+ and Node 24.

```sh
python scripts/import-ipeds.py /path/to/extracted-files
pnpm validate:data
```

The script joins the files by UNITID, also used in the individual College Navigator links. HD supplies each name, location and website. The importer selects active, open public or private nonprofit four-year degree-granting institutions offering undergraduate study with an institutional .edu website. The website uses HTTPS and may have changed since the survey.

Completions are reported first majors (MAJORNUM 1, AWLEVEL 5, XCTOTALT R), using detailed CIP codes for computing (11), engineering (14) and [data science or analytics](https://nces.ed.gov/ipeds/cipcode/cipdetail.aspx?cip=30.70&y=56) (30.70 and 30.71). Only positive counts appear. The snapshot selects up to 850 schools by combined award volume, breaking ties by UNITID, and displays them alphabetically. This favors larger institutions. It excludes repeated normalized names and shared institutional domains across the directory and admissions profiles, which may also exclude distinct campuses. The importer stops if the snapshot target cannot be met.

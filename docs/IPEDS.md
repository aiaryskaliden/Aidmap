# US institutions in Explore

The catalogue includes 850 institutions selected from IPEDS and linked by UNITID to the [College Scorecard](https://collegescorecard.ed.gov/data/). The original 44 US profiles also have a reviewed UNITID mapping. Profile research takes precedence over the Scorecard fallback. All 1,000 institutions share search, filters, Maple, profile links, comparison and saved lists. Old directory searches redirect to Explore. Seven old bookmarks for inactive institutions or incomplete records are retained as archived NCES links in Explore.

The November 2, 2026 institution release was checked on December 12, 2026 against the [annual data](https://ed-public-download.scorecard.network/downloads/College_Scorecard_Raw_Data_11022026.zip). ADM_RATE is fall 2024 first-year admission. OPENADMP distinguishes open admission from a numeric rate. TUITIONFEE_OUT covers out-of-state tuition with required fees for 2025–26. Living expenses and additional international charges can change the total. These figures do not predict a student's outcome. University website icons are cached locally with source URLs in data/university-marks.json. Some campuses share artwork.

## Reproduce the import

Download [HD2024](https://nces.ed.gov/ipeds/datacenter/data/HD2024.zip) and [C2024_A](https://nces.ed.gov/ipeds/datacenter/data/C2024_A.zip) from the [NCES IPEDS Data Center](https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx?gotoReportId=7&year=2024), accessed 2026-12-12. Extract both into one folder with filenames `HD2024.csv` and `C2024_a.csv`. Also extract the CSV from [Most Recent Cohorts](https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_11022026.zip). With project dependencies installed, run from the repository root using Python 3.10+ and Node 24.

```sh
python scripts/import-ipeds.py /path/to/extracted-files /path/to/institution.csv
pnpm validate:data
```

The script joins the files by UNITID, also used in the individual College Navigator links. HD supplies each name, location and website. The importer selects active, open public or private nonprofit four-year degree-granting institutions offering undergraduate study with an institutional .edu website. The website uses HTTPS and may have changed since the survey.

Completions are reported first majors (MAJORNUM 1, AWLEVEL 5, XCTOTALT R), using detailed CIP codes for computing (11), engineering (14) and [data science or analytics](https://nces.ed.gov/ipeds/cipcode/cipdetail.aspx?cip=30.70&y=56) (30.70 and 30.71). Only positive counts appear. Only operating institutions with reported tuition and an open-admission policy or a reported rate qualify. The snapshot selects up to 850 schools by combined award volume, breaking ties by UNITID, and displays them alphabetically. This favors larger institutions. It excludes repeated normalized names and shared institutional domains throughout the catalogue, which may also exclude distinct campuses. The importer stops if the snapshot target cannot be met.

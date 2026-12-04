# AidMap — weekly development report
**Checked:** 2026-12-04  
**Scope:** GitHub default branch `main`, current research documents, previous data review, and official university pages found in this run.

## Executive status

- The current catalogue release document says the catalogue has **150 universities**, **1,325 source-linked field records** and **110 funding options**. These are repository-reported totals, not independently recomputed from the production UI in this run.
- The machine-readable `docs/DATA_REVIEW.json` and `docs/DATA_REVIEW.md` still describe the **2026-11-22 snapshot of 100 universities**, 1,105 field-evidence records and 89 funding opportunities. They are stale relative to `docs/research/CATALOGUE_150.md` and must not be presented as current.
- Compared with the November 22 snapshot, the newer catalogue document claims +50 institutions, +220 source-linked field records and +21 funding opportunities. The underlying change history and per-field freshness were not fully audited in this run.
- The existing UK expansion PR remains open, not merged: https://github.com/aiaryskaliden/Aidmap/pull/3. The PR describes 25 UK research records, while the 150-catalogue research document says Edinburgh, Manchester and Bristol were already present and counts 22 net-new UK institutions. Do not count the PR as merged additions.

## New work saved

A separate research queue of **25 distinct candidate institutions** has been saved at `data/research-queue-25-2026-12-04.json` on this branch. These are not yet catalogue profiles and do not increase the public university count.

1. ETH Zurich — Switzerland
2. EPFL — Switzerland
3. University of Zurich — Switzerland
4. University of Geneva — Switzerland
5. University of Lausanne — Switzerland
6. Technical University of Munich — Germany
7. RWTH Aachen University — Germany
8. Heidelberg University — Germany
9. TU Berlin — Germany
10. University of Freiburg — Germany
11. University of Stuttgart — Germany
12. University of Bonn — Germany
13. University of Helsinki — Finland
14. Uppsala University — Sweden
15. University of Oslo — Norway
16. University of Bergen — Norway
17. Lund University — Sweden
18. Chalmers University of Technology — Sweden
19. University of Gothenburg — Sweden
20. Aarhus University — Denmark
21. University of Copenhagen — Denmark
22. University of Padua — Italy
23. University of Milan — Italy
24. Sapienza University of Rome — Italy
25. University of Trento — Italy

**Count:** 25 candidate records saved; **0 added to the production catalogue**. The queue marks every unverified admissions, cost, test, scholarship, renewal, document, score-report and deadline field as unknown. The official URLs are research starting points, not proof of a suitable English-taught programme or an award.

## Official findings verified in this run

- University of Helsinki's English-taught Bachelor's Programme in Science includes computer and data science, lists a €13,000 annual tuition fee for fee-liable non-EU/EEA students, and publishes 2027 application windows of 5–19 January or 9–23 March depending on the applicant's prior qualification. The programme page says there are no scholarships for applicants to this bachelor's programme; a separate 2027 tuition-waiver page refers to master's applicants and must not be misapplied to bachelor's. Sources: https://www.helsinki.fi/en/degree-programmes/science-bachelors-programme/admissions and https://www.helsinki.fi/en/admissions-and-education/apply-bachelors-and-masters-programmes/tuition-fees-and-scholarship-programme
- Uppsala's listed Bachelor's Programme in Computer Science is taught in Swedish, so it is not evidence of an English-taught CS option for an international applicant. The page shows Autumn 2027 information, including a 15 April 2027 deadline and tuition figures, but the language restriction must be prominent. Source: https://www.uu.se/en/study/programme/bachelors-programme-computer-science.html
- The University of Oslo states that most bachelor's programmes are taught in Norwegian and that it does not offer scholarships for full bachelor's or master's degree programmes. A separate English-taught bachelor's programme, Technology Systems: Science and Engineering, has its own requirements and 2027/28 fee; do not generalize its conditions to every degree. Sources: https://www.uio.no/english/studies/admission/ and https://www.uio.no/english/studies/programmes/technology-systems/admission/admission-no-norwegian.html
- TUM's Informatics BSc page lists German as the required language and distinguishes international tuition from student fees. This should not be marketed as an English-taught option without a verified alternative pathway. Source: https://www.tum.de/en/studies/degree-programs/detail/informatics-bachelor-of-science-bsc
- Aarhus University states that non-EU applicants generally pay tuition/application fees and that it does not offer scholarships for bachelor's programmes. Source: https://bachelor.au.dk/en/international-applicants/moreinfo/tuition-fees-and-application-fee

These findings are useful for the queue, but no new complete university profile was promoted into the live catalogue.

## Claims not officially confirmed / unresolved

- No verified Kazakhstan-specific equivalency, document translation, SAT/ACT score-report or IELTS/TOEFL score-report instructions have been established for the 25 candidates.
- No 2027/28 total cost of attendance including living expenses has been confirmed for the 25 candidates.
- No 2027 undergraduate scholarship coverage, continuation GPA/credit conditions or separate scholarship application has been confirmed across the queue. Explicit no-scholarship statements above are institution-specific and programme-level where stated.
- Admission statistics, applicant/offer denominators and official publication dates remain unverified for the candidate institutions.
- A URL being reachable is not equivalent to a claim being verified; access errors (403/400/timeouts) must be labeled as access limitations, not as evidence that a policy does not exist.

## Problems requiring attention

1. The November 22 JSON and Markdown review still state 100 universities while the later catalogue report states 150. This creates conflicting dashboard/report metrics.
2. The UK PR #3 remains open. Its 25 research rows should be reconciled against existing IDs before merge; Edinburgh, Manchester and Bristol are existing records, leaving 22 net-new institutions according to the 150-catalogue report.
3. The November 22 review identifies only 10 dated cost baselines and 37 universities with current dated deadlines in its 100-university snapshot. Those figures are historical snapshot metrics, not current 150-catalogue coverage.
4. The candidate queue intentionally contains no unsupported score, fee, award or deadline assertions; it is not ready for public display.

## Next 3 priorities

1. **Reconcile and regenerate the data review:** derive counts from the exact current production data source; update both JSON and Markdown together, with a generated-at timestamp and per-cycle coverage counts.
2. **Complete a 5-university pilot from the candidate queue:** prioritize English-taught bachelor's programmes and verify programme language, Kazakhstan qualification route, 2027/28 tuition, scholarship eligibility/coverage/renewal, documents, score reporting and separate deadlines from official sources.
3. **Resolve PR #3 and deployment evidence:** deduplicate its UK profiles against the 150-catalogue IDs, run validation/build/E2E on the exact head commit, then publish only after a Ready Preview and route checks.

## Branch and file

Research branch: `research/aidmap-25-universities-2026-12-04`  
Queue: `data/research-queue-25-2026-12-04.json`  
This work has not been merged into `main` and has not changed the public Vercel deployment.

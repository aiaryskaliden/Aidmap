# AidMap

AidMap helps international undergraduate applicants find universities, research funding, and prepare applications. It connects published admissions and aid sources with a browser-local workspace for shortlists, comparisons, essays, tasks, and deadlines.

**1,000 universities · 27 countries and territories · 110 funding options · 3,139 source-linked evidence records**

See the [December evidence review](docs/CATALOGUE-2026-12.md) for admissions coverage, fee qualifications and unresolved data gaps.

Explore combines 150 individually researched profiles with 850 [US institutions](docs/IPEDS.md) in one search, shortlist, comparison and planner. The 850 profiles cover historical subject areas, tuition with fees and admissions data. Confirm international eligibility, current programmes and aid with each institution.

UCAS, UC, MIT and Common App have section editors with local drafts, profile suggestions, a contextual Maple panel and printable review. Each suggestion requires acceptance. The workspace is for preparation only. Submit through the official portal.

For local AI chat and draft revision on Windows, see [Run Maple with Qwen](docs/AI_ADVISOR.md#run-maple-with-qwen).

## Live Demo

[Open AidMap](https://aidmap-aiaryskaliden.vercel.app/) to explore the public Vercel preview. Start in [University Explorer](https://aidmap-aiaryskaliden.vercel.app/explore), save a university, then open [Deadline Planner](https://aidmap-aiaryskaliden.vercel.app/planner) to organize its application. The core workspace requires no account.

![Application Studio overview with UCAS, University of California, Common App, and MIT preparation cards](docs/screenshots/workspace/application-studio.png)

## Features

| Tool                                                                      | What you can do                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Application Studio](https://aidmap-aiaryskaliden.vercel.app/studio)      | Build an applicant profile, prepare essays and activities, record honors, and track preparation for UCAS, the University of California, Common App, and MIT. Import résumé or essay text from PDF, DOCX, TXT, or Markdown in the browser. |
| [University Explorer](https://aidmap-aiaryskaliden.vercel.app/explore)    | Search by university and filter by destination, subject, funding, testing, intake, and published acceptance rate. Open a profile for the scope, cycle, and sources behind its admissions and cost figures.                                |
| [Scholarship Explorer](https://aidmap-aiaryskaliden.vercel.app/funding)   | Search and save institutional aid policies, competitive scholarships, government awards, and fee reductions. Review eligibility, coverage, and separate aid deadlines where documented.                                                   |
| [Ask Maple AI Advisor](https://aidmap-aiaryskaliden.vercel.app/advisor)   | Ask about programmes, costs, funding, or next steps in English, Russian, or Kazakh. Use catalogue evidence or opt in to Qwen3 Next 80B on cloud-enabled deployments.                                                                   |
| [University Fit](https://aidmap-aiaryskaliden.vercel.app/studio?view=fit) | Check an applicant profile against published programme, test, budget, and application evidence. Results explain which criteria match and which details need review.                                                                       |
| [Compare](https://aidmap-aiaryskaliden.vercel.app/compare)                | Compare up to four universities side by side across costs, funding, eligibility, and application requirements. Select differences-only to focus on where they diverge.                                                                    |
| [Deadline Planner](https://aidmap-aiaryskaliden.vercel.app/planner)       | Track tasks, notes, dates, and statuses. Use the timeline, status board, requirements matrix, or calendar, and export selected dates as an iCalendar file.                                                                                |
| [Cost Calculator](https://aidmap-aiaryskaliden.vercel.app/calculator)     | Estimate annual cost and the remaining funding gap in one currency. Model hypothetical aid separately from confirmed awards.                                                                                                              |

The screenshot examples use a disposable browser workspace and synthetic applicant inputs.

|                                                                                                                           |                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| ![University Explorer showing catalogue filters and university cards](docs/screenshots/workspace/university-explorer.png) | ![Scholarship Explorer showing eligibility and aid deadlines](docs/screenshots/workspace/scholarship-explorer.png)            |
| ![Ask Maple answering a question about undergraduate financial aid](docs/screenshots/workspace/ask-maple.png)             | ![University Fit showing an evidence-based readiness review for MIT](docs/screenshots/workspace/university-fit.png)           |
| ![Compare showing funding policy differences across three universities](docs/screenshots/workspace/compare.png)           | ![Deadline Planner showing saved universities and a sample application task](docs/screenshots/workspace/deadline-planner.png) |

<details>
<summary>Application Studio on mobile</summary>

![Application Studio on a 390-pixel-wide mobile viewport](docs/screenshots/workspace/application-studio-mobile.png)

</details>

## Run Locally

Use Node.js **24.x** with pnpm **11.25.0**. If pnpm is missing, install the pinned version with `npm install --global pnpm@11.25.0`.

```sh
git clone https://github.com/aiaryskaliden/Aidmap.git
cd Aidmap
pnpm install --frozen-lockfile
pnpm dev --webpack
```

Open <http://127.0.0.1:3000>. The catalogue, workspace, and public Maple mode run with no environment variables. Optional services are described in the [Advisor guide](docs/AI_ADVISOR.md) and [.env.example](.env.example).

To run the production build locally, stop the development server and run `pnpm build` followed by `pnpm start`.

## Architecture

| Layer                                                                                           | Responsibility                                                                                                                                         |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`app/`](app) and [`components/`](components)                                                   | Next.js App Router pages and responsive workspaces. Discovery filters use shareable URL parameters.                                                    |
| [`data/`](data), [`types/`](types), and [`lib/validation/`](lib/validation)                     | Checked-in research, typed domain records, and schema, cycle, and source-reference validation.                                                         |
| [`lib/funding/`](lib/funding), [`lib/matching/`](lib/matching), and [`lib/studio/`](lib/studio) | Cost calculations, explainable fit checks, application checklists, and draft reviews.                                                                  |
| [`lib/storage/`](lib/storage)                                                                   | Versioned browser storage for the applicant workspace, with JSON backup and restore plus CSV shortlist export.                                         |
| [`app/api/advisor/`](app/api/advisor) and [`lib/advisor/`](lib/advisor)                         | Catalogue answers, optional cloud or local Qwen coaching, and a separate protected Groq demo. |

The optional Pro workspace adds a university-specific checklist, funding and deadline views, and essay drafts. The repository includes Stripe checkout and customer portal integration for configured deployments, plus a no-charge local preview. See [.env.example](.env.example).

## Technology Stack

- **Application** — Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Zod
- **Verification** — ESLint, Vitest, and Playwright
- **Hosting** — Vercel Preview

See [package.json](package.json) and the [lockfile](pnpm-lock.yaml) for dependencies.

## Data Sources

The catalogue draws on official university admissions, programme, tuition, and financial aid pages, institutional Common Data Sets, and official government scholarship pages where applicable. The [methodology](docs/DATA_METHODOLOGY.md) explains attribution and evidence labels. The [150-university research record](docs/research/CATALOGUE_150.md) lists the original expansion and their programme sources.

- University records carry source URLs, review dates, and intake or cohort labels where available. Historical SAT distributions and admission rates describe specific cohorts. Current entry requirements are recorded separately.
- The 110 funding entries comprise 45 institutional policies, 56 competitive scholarships, 5 government scholarships, and 4 fee reductions. Full tuition and full cost of attendance are distinct. Individual awards and affordability depend on the institution’s assessment and the applicant’s circumstances.
- The evidence total counts field-level records in the [normalized catalogue](data/universities.ts), including entries that refer to the same source URL. The data validator reports that total. The live [university catalogue](https://aidmap-aiaryskaliden.vercel.app/explore) and [funding catalogue](https://aidmap-aiaryskaliden.vercel.app/funding) display their respective record counts.

## Testing

```sh
pnpm lint
pnpm typecheck
pnpm validate:data
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

Vitest covers catalogue rules, funding arithmetic, fit checks, advisor logic, and workspace state. Playwright starts its own development server on port 3100 and exercises desktop, tablet, and mobile layouts in Chromium. It uses the public catalogue and no-charge billing preview. To use Edge on Windows, set `$env:PLAYWRIGHT_CHANNEL = 'msedge'` before running `pnpm test:e2e`.

GitHub Actions runs these checks on pushes and pull requests to `main`. Public releases use the separate [Vercel Preview procedure](docs/VERCEL_PREVIEW.md).

## Limitations

- Coverage varies by institution and intake. Some Fall 2027 costs, deadlines, eligibility rules, and requirements remain incomplete. Check the linked official sources before making decisions.
- Fit checks and essay feedback are preparation aids. AidMap provides no admissions probability, award decision, or guarantee of affordability.
- AidMap does not submit applications, send reminders, or sync across devices. Clearing site data removes the local workspace. Use JSON export to keep a backup.
- The public Maple mode uses catalogue logic. External model coaching requires a configured, authorized demo.

## Roadmap

- Verify more Fall 2027 admissions and aid deadlines, applicant-specific requirements, and dated cost breakdowns.
- Improve the editorial workflow for refreshing sources and broadening coverage of affordable programmes.
- Expand real-device and assistive-technology testing, and evaluate opt-in deadline reminders.

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution instructions.

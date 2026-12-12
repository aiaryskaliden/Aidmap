# AidMap Admissions Advisor

Maple, the Advisor at /advisor, uses AidMap’s source-linked undergraduate catalogue. It recognizes admissions, funding and writing questions in English, Russian and Kazakh. It uses the language of each question and the workspace language for ambiguous short queries. A turn opens with a focused reply plus expandable comparison, next steps and grouped official sources. Each fact carries a verification status, cycle and scope when available. University names and source excerpts may use their original language.

## Cloud Qwen on Vercel

An explicit `ADVISOR_AI_MODE=cloud` on the Vercel deployment enables [Qwen3 Next 80B Instruct](https://vercel.com/ai-gateway/models/qwen3-next-80b-a3b-instruct) through [Vercel OIDC](https://vercel.com/docs/ai-gateway/authentication-and-byok). The server reads the request token and sends it only to the fixed Gateway endpoint. Keep OIDC and provider credentials out of source control and browser code.

Cloud chat starts unchecked. When enabled, Maple shares the current question, at most one previously enabled exchange, the selected academic context and relevant catalogue or application evidence. Draft editing has its own consent control and sends a passage of up to 1,600 characters plus a prompt of up to 500 characters. Contact-pattern filtering can miss identifiers. Remove personal information before sending. Provider retention may apply. No AI response changes a draft or planner without a click.

Cloud requests have a 12 KiB body limit, a 28-second inference timeout and per-instance burst limits of five calls per IP and 35 total per minute. Set a project budget in AI Gateway for a shared cap and check the team's [credit balance and tier](https://vercel.com/docs/ai-gateway/pricing). Free credits may require account verification. Keep auto top-up disabled for free use. The model label on an answer appears only after output validation. Quota, transport and validation failures preserve the catalogue answer or leave the draft untouched.

## Run Maple with Qwen

The optional Windows x64 runtime runs on the same computer as the AidMap server. It requires no paid API or account. Keep the runtime and model outside the repository.

1. Extract the [llama.cpp CPU build b13171](https://github.com/ggml-org/llama.cpp/releases/download/b13171/llama-b13171-bin-win-cpu-x64.zip) to `%LOCALAPPDATA%\AidMap\Maple\llama-b13171` so that it contains `llama-server.exe`. The archive SHA-256 is `5d91f747a77f5418ba825ec7f6b7a51c31fdbada720a51ad6ba3c3982525fbef`.
2. Save [Qwen3 4B Instruct 2507 Q4_K_M](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/a06e946bb6b655725eafa393f4a9745d460374c9/Qwen3-4B-Instruct-2507-Q4_K_M.gguf) under its original filename in `%LOCALAPPDATA%\AidMap\Maple`.
3. Run `pnpm maple` in one terminal. It checks the model digest and binds to 127.0.0.1 on port 11439. In a second PowerShell window run the following.

```powershell
$env:ADVISOR_AI_MODE = "device"
pnpm dev --webpack --port 3141
```

Open [Maple](http://127.0.0.1:3141/advisor) and check the Qwen label. The server first streams a catalogue answer. A validated local reply can add tailored guidance and prioritize an existing planner action. Saving a school, adding to Compare or adding tasks requires a click. Repeated additions retain existing task status. If the model fails, the catalogue remains available. Refresh after restarting the model. This mode is disabled on Vercel.

The local chat uses the question, one prior exchange, shared profile fields and selected evidence. Device requests are capped at 12 KiB. The separate revision action sends up to 1,600 characters and a short prompt to the loopback server. The proposed edit must match the original span and retain its numbers. Read edits before applying them. A language model can still misinterpret a personal detail or policy.

## How matching works

A university name can answer Maple’s clarifying question about a test or deadline. In the same conversation, a follow-up about ACT, TOEFL, IELTS or Duolingo uses the last university. TOEFL figures retain the source’s scale, test date and distinction between minimum and recommended scores. A score explicitly typed in the current question takes precedence over the attached profile for that turn.

Questions asking for published student profiles or essay examples open the corresponding reading library. The chat supplies a navigation link; the library checks access when the reader opens a guide.

Each application checklist and Studio section can open Maple with that step or tool already selected. In catalogue mode Maple can explain the fields, show a localized example and link the relevant official instructions. Its replies in this mode come from the curated guides and catalogue.

- Explicitly selected universities are shown even when a fact or funding category is missing. Otherwise the search filters by programme, destination and requested funding type. A new school or country in a question can take precedence. A follow-up can reuse the previous intent, focused topic and university IDs.
- The budget check compares documented annual cost in the same currency. Published tuition alone can establish a lower bound, and last cycle’s prices are shown as historical references. Unpublished costs and scholarship contributions leave the final amount open. Funding distinguishes full tuition, full cost of attendance and demonstrated need.
- Reach flags a published SAT gap and may refer to a historical cohort. Target requires a programme match, a comparable published test minimum and an annual cost within budget. Safety candidates have verifiable programme and budget evidence and a published SAT policy that does not use SAT. Schools remain unclassified when those signals are unavailable. Qualification, GPA, selection and award outcomes require review of the institution’s terms.
- The chat streams the guide or catalogue answer first. An authorized demo can replace that prose with a longer answer through Groq while keeping the same official links and structured evidence. The prompt includes the selected guide, the requested language and a limited set of verified catalogue facts. The server checks the response format, language, links and unsupported numbers before displaying it.
- The API validates request shape and checks the browser origin. Catalogue-only and Groq demo requests have a 6 KiB body limit. The chat uses a saved academic profile only when the applicant selects it in Context. Groq receives the explicitly shared demo question and at most one previous consented question, with common contact details removed. Saved profile fields, CVs, essays and activities stay out of the Groq request. Demo chat replies are not cached. The plan-only API uses a five-minute cache for non-personalized requests.
- Default AidMap budgets are 60 Groq attempts and 100,000 reserved tokens per 24-hour window plus six attempts per minute per caller (IP-based). Each attempted fallback consumes the same quota budget. Local development tracks limits in memory. Preview requires a shared Upstash Redis quota and cooldown. A provider-wide or ambiguous 429 stops the chain and observes Retry-After when supplied. Unavailable models, model-only limits, invalid model output and timeouts can try the next model. Authentication failures stop the chain. Adjust budgets using the limits of your own Groq organization.

## Groq review

As checked on 2026-11-22, Groq lists openai/gpt-oss-120b and openai/gpt-oss-20b as production models, and qwen/qwen3.8-27b as a Preview model for evaluation. AidMap uses them in the requested order for demos. Configure a Groq account that is on its free plan and check the model permissions and limits in that account. [Groq model catalogue](https://console.groq.com/docs/models) · [Groq rate limits](https://console.groq.com/docs/rate-limits)

Groq documents processing and retention separately for customer data. Inference inputs and outputs may be retained for up to 30 days for reliability or abuse investigations unless the applicable Zero Data Retention setting is enabled. Its privacy policy states that Groq’s own services are not directed to children. Groq inference is limited to authorized adults using synthetic profiles. Review the agreements and the intended audience before widening access. [Groq Services Agreement](https://console.groq.com/docs/legal/services-agreement) · [Groq Privacy Policy](https://groq.com/privacy-policy) · [Groq data controls](https://console.groq.com/docs/your-data)

## Local demo

1. Create a key in the [Groq Console](https://console.groq.com/keys) for a free-plan project with access to the listed models.
2. Copy the Advisor variables from [.env.example](../.env.example) into the existing .env.local, preserving existing app configuration. Set GROQ_API_KEY and ADVISOR_AI_MODE=demo. The three model variables may be omitted to use the defaults. Keep secrets server-side.
3. Run **pnpm dev --webpack** and open **http://127.0.0.1:3000/advisor**. In **Authorized AI demo**, confirm that you are an adult and allow Groq to process synthetic questions. Ask how to complete an application step or get feedback on a fictional essay outline. A validated model response displays **Maple AI**.

## Vercel deployment

1. Deploy the existing project with `vercel deploy --target preview --env ADVISOR_AI_MODE=cloud`. Verify the mode at `/api/advisor`, then enable cloud AI and ask an actual question. A mode check alone only confirms routing. For catalogue-only deployments leave the mode unset or choose `catalogue`.
2. For a private demonstration use a separate **Preview deployment** and enable **Automatically expose System Environment Variables** if needed. Scope variables to Preview and, where available, only to the demo branch. Add ADVISOR_AI_MODE=demo, GROQ_API_KEY, and ADVISOR_DEMO_TOKEN (at least 32 random characters). Generate the token locally with **node -p "require('node:crypto').randomBytes(32).toString('hex')"**. Use Vercel’s secret type for credentials. Keep these values off the production environment and out of Git.
3. Add ADVISOR_REDIS_REST_URL and ADVISOR_REDIS_REST_TOKEN from an Upstash Redis free-plan database with a write-capable REST token. Leave its paid upgrades disabled. The preview shares its provider budget across instances through atomic Redis operations. Without working Redis the demo still provides catalogue answers. [Upstash free plan](https://upstash.com/pricing/redis) · [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)
4. Redeploy the Preview so it picks up the variables. Share access only with authorized adult testers and have them enter the demo token in **Authorized AI demo** after confirming the checkbox. Use synthetic examples. Confirm the **Maple AI** label and official links. If absent, check account model permissions, API key validity, Redis connectivity and quota.
5. Redeploy with catalogue mode or remove the Preview secrets to close the Groq demo. [Vercel environment settings](https://vercel.com/docs/environment-variables/managing-environment-variables) · [Vercel system variables](https://vercel.com/docs/environment-variables/system-environment-variables)

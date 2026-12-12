import existingScorecard from "./scorecard-existing.json";
import institutions from "./ipeds-directory.json";
import original from "../research-universities.json";
import existingUpdates from "./research-existing-v2.json";
import followupUpdates from "./research-followup-v2.json";
import usExpansion from "./research-us-v2.json";
import europeanExpansion from "./research-europe-v2.json";
import testingUpdates from "./research-testing.json";
import asiaExpansion from "./research-asia-v1.json";
import needExpansion from "./research-expansion-need.json";
import meritExpansion from "./research-expansion-merit.json";
import internationalExpansion from "./research-expansion-international.json";
import catalogueExpansion from "./research-expansion-100.json";
import ukExpansion from "./research-uk-2027.json";
import additionalInternationalExpansion from "./research-expansion-150.json";
import { getTuition, annualTuition, quoteLabel } from "@/lib/tuition";
import profileRechecks from "./research-rechecked-2026-11.json";
import {
  emptyCosts,
  type EvidenceSource,
  type Fact,
  type Scholarship,
  type Currency,
  type University,
  type AdmissionDeadline,
} from "@/types/domain";
import { validateUniversities } from "@/lib/validation/universities";
import { normalizeMajor } from "@/lib/admissions";
import { withCoreResearch } from "@/lib/core-catalogue";
import { findDossier } from "./core-admissions";
import type { IeltsGuidance } from "@/types/test-scores";
type Finding = {
  field: string;
  value: unknown;
  sourceUrl: string;
  title: string;
  checkedAt: string;
  cycle: string | null;
  note?: string;
  scope?: Fact<unknown>["scope"];
};
type ResearchAward = {
  name: string;
  kind: Scholarship["kind"];
  fundingType: Scholarship["fundingType"];
  eligibleCitizenships: string[] | null;
  coverage: string;
  amount: number | null;
  currency: Currency;
  renewal: string | null;
  separateApplication: string | null;
  sourceUrl: string;
  title: string;
  cycle: string | null;
  note: string;
  deadline: string | null;
  deadlineCycle: string | null;
  checkedAt?: string;
};
type Research = {
  slug: string;
  name: string;
  initials: string;
  city: string;
  state: string;
  country?: string;
  region?: University["region"];
  costCurrency?: Currency;
  type?: string;
  website: string;
  color: string;
  findings: Finding[];
  scholarships?: ResearchAward[];
  unknowns?: string[];
};
const scorecardBySlug = new Map(Object.entries(existingScorecard));
function tuitionFinding(school: {id:number;tuitionFees:number}):Finding {
  return { field: "tuition", value: school.tuitionFees, checkedAt: "2026-12-12", cycle: "2025–26",
        title: "College Scorecard · out-of-state tuition and required fees",
        sourceUrl: "https://collegescorecard.ed.gov/school/?" + school.id,
        note: "Annual published out-of-state tuition including required fees. Additional international charges and living costs may apply." };
}
const scorecardSchools: Research[] = institutions.map((school) => {
  const subjects = [
    ...(school.computing ? ["Computing"] : []),
    ...(school.engineering ? ["Engineering"] : []),
    ...(school.data ? ["Data Science / Analytics"] : []),
  ];
  const checkedAt = "2026-12-12";
  return {
    slug: "ipeds-" + school.id,
    name: school.name,
    initials: school.name.split(/\s+/).filter(word => /^[A-Z]/.test(word)).slice(0,4).map(word => word[0]).join(""),
    city: school.city, state: school.state, website: school.website,
    costCurrency: "USD", color: "#205c80",
    type: school.public ? "Public institution" : "Private institution",
    findings: [
      { field: "programs", value: subjects, checkedAt, cycle: "2023–24",
        title: "NCES IPEDS · bachelor's completions by subject",
        sourceUrl: "https://nces.ed.gov/collegenavigator/?id=" + school.id + "#programs",
        note: "Historical first-major bachelor's degrees in broad subjects. Confirm current courses and international entry with the institution." },
      tuitionFinding(school),
    ],
  };
});

const researchedUnknowns = new Map(
  [...catalogueExpansion, ...ukExpansion, ...profileRechecks].map((r) => [r.slug, r.unknowns]),
);
const research: Research[] = (
  [
    ...original.map((r) => ({
      ...r,
      findings: [
        ...r.findings,
        ...(existingUpdates.find((x) => x.slug === r.slug)?.findings ?? []),
        ...(followupUpdates.find((x) => x.slug === r.slug)?.findings ?? []),
      ],
    })),
    ...(usExpansion as Research[]),
    ...(europeanExpansion as Research[]),
    ...(asiaExpansion as Research[]),
    ...(needExpansion as Research[]),
    ...(meritExpansion as Research[]),
    ...(internationalExpansion as Research[]),
    ...(catalogueExpansion as Research[]),
    ...(ukExpansion as Research[]),
    ...(additionalInternationalExpansion as Research[]),
    ...scorecardSchools,
  ] as Research[]
).map((r) => ({
  ...r,
  findings: [
    ...r.findings,
    ...tuitionEvidence(r.slug),
    ...(scorecardBySlug.has(r.slug) && !r.findings.some(f=>f.field==="tuition") ? [tuitionFinding(scorecardBySlug.get(r.slug)!)] : []),
    ...((testingUpdates.find((x) => x.slug === r.slug)?.findings ??
      []) as Finding[]),
    ...((profileRechecks.find((x) => x.slug === r.slug)?.findings ??
      []) as Finding[]),
  ],
}));
function tuitionEvidence(id: string): Finding[] {
  const fee = getTuition(id);
  if (!fee) return [];
  return [{
    field: "tuition", sourceUrl: fee.url, title: quoteLabel(fee) + " · undergraduate",
    value: annualTuition(fee), checkedAt: fee.checkedAt, cycle: fee.cycle, note: fee.note,
  }];
}
const baseUniversities = research.map((r): University => {
    const sources: EvidenceSource[] = r.findings.map((f, i) => ({
      id: `${r.slug}-${i + 1}`,
      title: f.title,
      url: f.sourceUrl,
      checkedAt: f.checkedAt,
      cycle: f.cycle,
      type: "official",
      status: f.value === null && !(f.field === "tuition" && getTuition(r.slug)?.url === f.sourceUrl) ? "needs-rechecking" : "verified",
      fields: [
        f.field,
        ...(f.field === "aidFormsDetail" ? ["aidForms"] : []),
        ...(f.field === "needBlindException" ? ["needBlind"] : []),
        ...(f.field === "satPolicy" ? ["testPolicy"] : []),
        ...(f.field === "englishTests" ? ["englishPolicy"] : []),
        ...(f.field === "ielts" ? ["englishMinimums"] : []),
      ],
      note: f.note,
    }));
    const get = <T>(field: string): Fact<T> => {
      const indices = r.findings.flatMap((f, i) =>
        f.field === field ? [i] : [],
      );
      const index = indices.at(-1);
      if (index === undefined)
        return { value: null, sourceIds: [], cycle: null };
      const f = r.findings[index];
      const extras = r.findings.flatMap((x, i) =>
        x.field ===
        (field === "aidForms"
          ? "aidFormsDetail"
          : field === "needBlind"
            ? "needBlindException"
            : "__none")
          ? [i]
          : [],
      );
      return {
        value: (field === "aidForms" && Array.isArray(f.value)
          ? [...f.value, ...extras.map((i) => r.findings[i].value)].join("; ")
          : f.value) as T | null,
        sourceIds: [sources[index].id, ...extras.map((i) => sources[i].id)],
        cycle: f.cycle,
        note: [f.note, ...extras.map((i) => r.findings[i].note)]
          .filter(Boolean)
          .join(" "),
        scope: f.scope,
      };
    };
    const programs = get<string[]>("programs");
    const programIndices = r.findings.flatMap((f, i) =>
      f.field === "programs" && Array.isArray(f.value) ? [i] : [],
    );
    if (programIndices.length) {
      programs.value = [
        ...new Set(
          programIndices.flatMap((i) =>
            (r.findings[i].value as string[]).map(normalizeMajor),
          ),
        ),
      ];
      const extraProgramSources = r.findings.flatMap((f, i) =>
        f.field === "programsDetail" ? [i] : [],
      );
      extraProgramSources.forEach((i) => sources[i].fields.push("programs"));
      programs.sourceIds = [...programIndices, ...extraProgramSources].map(
        (i) => sources[i].id,
      );
      programs.note = [...programIndices, ...extraProgramSources]
        .map(
          (i) =>
            `${Array.isArray(r.findings[i].value) ? (r.findings[i].value as string[]).join(", ") + ". " : ""}${r.findings[i].note ?? ""}`,
        )
        .join(" ");
    }
    const satPolicy = get<University["satPolicy"]["value"]>("satPolicy");
    let testPolicy = get<string>("testPolicy");
    if (satPolicy.value !== null)
      testPolicy = {
        ...satPolicy,
        value:
          satPolicy.value === "required"
            ? "SAT or ACT required"
            : satPolicy.value === "optional"
              ? `Test optional${satPolicy.cycle ? ` for ${satPolicy.cycle}` : ""}`
              : satPolicy.value === "not-accepted"
                ? "SAT not considered"
                : "SAT or other testing alternatives; check conditions",
      };
    const englishTests = get<string[]>("englishTests");
    const ielts = get<IeltsGuidance>("ielts");
    if (ielts.value) {
      ielts.value = { ...ielts.value, scores: ielts.value.scores.map((score) => ({
        ...score, comparison: score.comparison ?? "at-least",
      })) };
    }
    const englishMinimums = ielts.value
      ? {
          ...ielts,
          value: ielts.value.scores.length
            ? ielts.value.scores.flatMap((s) =>
                s.kind === "minimum" || s.kind === "recommended"
                  ? [
                      {
                        test: "IELTS",
                        score: s.score,
                        kind: s.kind,
                        condition: `${s.condition} English evidence: ${ielts.value!.requirement}.`,
                      },
                    ]
                  : [],
              )
            : null,
        }
      : get<NonNullable<University["englishMinimums"]["value"]>>(
          "englishMinimums",
        );
    let englishPolicy = get<string>("englishPolicy");
    if (
      englishTests.value !== null &&
      (!englishPolicy.value ||
        englishTests.sourceIds.some(
          (id) =>
            sources.find((s) => s.id === id)!.checkedAt >
            (sources.find((s) => englishPolicy.sourceIds.includes(s.id))
              ?.checkedAt ?? ""),
        ))
    )
      englishPolicy = {
        ...englishTests,
        value: `Accepted evidence: ${englishTests.value.join(", ")}. ${englishTests.note ?? "Check applicant-specific requirements and exemptions."}`,
      };
    const deadlines = get<AdmissionDeadline[]>("deadlines");
    const deadlineIndices = r.findings.flatMap((f, i) =>
      f.field === "deadlines" && Array.isArray(f.value) ? [i] : [],
    );
    if (deadlineIndices.length) {
      deadlines.value = deadlineIndices.flatMap((i) =>
        (r.findings[i].value as AdmissionDeadline[]).map((d) => ({
          ...d,
          sourceIds: [sources[i].id],
        })),
      );
      deadlines.sourceIds = deadlineIndices.map((i) => sources[i].id);
    }
    const annualCost = get<number>("annualCost");
    const tuition = get<number>("tuition");
    const region = r.region ?? "United States";
    return {
      id: r.slug,
      name: r.name,
      shortName:
        r.costCurrency ? r.name : r.slug === "mit"
          ? "MIT"
          : r.slug === "cuhk-shenzhen" ? "CUHK-Shenzhen" : r.slug === "mbzuai" ? "MBZUAI" : r.slug === "nazarbayev-university" ? "NU" : r.slug === "university-of-hong-kong" ? "HKU" : r.name.replace(/^University of /, "").split(" ")[0],
      initials: r.initials,
      country: r.country ?? "United States",
      region,
      city: r.city,
      state: r.state,
      type:
        r.type ??
        (["amherst", "bowdoin"].includes(r.slug)
          ? "Liberal arts college"
          : "Private university"),
      website: r.website,
      color: r.color,
      degree: "Undergraduate",
      programs,
      internationalAid: get<boolean>("internationalAid"),
      needBlind: get<boolean>("needBlind"),
      meetsFullNeed: get<boolean>("meetsFullNeed"),
      meritAid: get<boolean>("meritAid"),
      fullTuition: get<boolean>("fullTuition"),
      fullCost: get<boolean>("fullCost"),
      aidForms: get<string>("aidForms"),
      testPolicy,
      englishPolicy,
      ielts,
      satPolicy,
      satMinimum: get("satMinimum"),
      satMedian: get("satMedian"),
      satMiddle50: get("satMiddle50"),
      actPolicy: get("actPolicy"),
      englishTests,
      englishWaiver: get("englishWaiver"),
      englishMinimums,
      admissionEligibility: get("admissionEligibility"),
      citizenshipEligibility: get("citizenshipEligibility"),
      requirements: get("requirements"),
      deadlines,
      annualCost,
      admissionDeadline: get<string>("admissionDeadline"),
      aidDeadline: get<string>("aidDeadline"),
      applicationPlatform: get<string>("applicationPlatform"),
      applicationPlans: get<string[]>("applicationPlans"),
      feeWaiver: get<boolean>("feeWaiver"),
      applicationFee: get<number>("applicationFee"),
      costs: { ...emptyCosts, tuition: tuition.value },
      costCurrency: (tuition.value !== null ? getTuition(r.slug)?.currency : undefined) ?? r.costCurrency ?? (region === "United States" ? "USD" : region === "Europe" ? "EUR" : r.country === "China" ? "CNY" : r.country === "Hong Kong" ? "HKD" : r.country === "Kazakhstan" ? "KZT" : r.country === "United Arab Emirates" ? "AED" : "USD"),
      costCycle: tuition.cycle ?? annualCost.cycle,
      costSourceIds: tuition.sourceIds,
      sources,
      unknowns: [
        ...(researchedUnknowns.get(r.slug) ?? []),
        ...(get("requirements").value === null
          ? [
              "Application documents and program-specific requirements need checking.",
            ]
          : []),
        ...(deadlines.value?.some((d) => d.cycle === "Fall 2027" && d.date &&
          (d.category ? d.category === "admission" : !/aid|scholarship/i.test(d.label)))
          ? []
          : ["Fall 2027 admission dates need checking."]),
        ...(annualCost.value === null
          ? ["A dated total annual cost baseline is not yet verified."]
          : []),
        "Individual aid eligibility and award amounts depend on your circumstances.",
      ],
    };
});
const catalogue = baseUniversities.map((u) => withCoreResearch(u, findDossier(u.id)));
// The server and the standalone validator check the same bundled research before release.
export const universities = typeof window === "undefined" ? validateUniversities(catalogue) : catalogue;
const universityById = new Map(universities.map((u) => [u.id, u]));
export const findUniversity = (id: string) => universityById.get(id);
export const academicFields = [
  ...new Set(universities.flatMap((u) => u.programs.value ?? [])),
].sort();
export const opportunities: Scholarship[] = [
  ...universities
    .filter((u) => u.internationalAid.value === true)
    .map((u): Scholarship => ({
      id: `${u.id}-need-based`,
      name: `${u.shortName} need-based financial aid`,
      provider: u.name,
      universityId: u.id,
      level: "Undergraduate",
      kind: "Institutional policy",
      fundingType: "Need-based",
      eligibleCitizenships: [
        "Eligible international applicants; check conditions",
      ],
      eligibleMajors: null,
      coverage: u.meetsFullNeed.value
        ? "Meets institution-calculated demonstrated need. Your contribution and award are assessed individually."
        : u.internationalAid.note ||
          "Need-based support is available; verify coverage and conditions.",
      amount: null,
      currency: u.costCurrency,
      renewal: findDossier(u.id)?.funding.renewal ?? null,
      deadline: u.aidDeadline,
      separateApplication: u.aidForms.value,
      source: u.sources.find((s) =>
        u.internationalAid.sourceIds.includes(s.id),
      )!,
      eligibilityUnknown: false,
    })),
  ...research.flatMap((r) =>
    (r.scholarships ?? []).map((s, i): Scholarship => ({
      id: `${r.slug}-award-${i + 1}`,
      name: s.name,
      provider: r.name,
      universityId: r.slug,
      level: "Undergraduate",
      kind: s.kind,
      fundingType: s.fundingType,
      eligibleCitizenships: s.eligibleCitizenships,
      eligibleMajors: null,
      coverage: s.coverage,
      amount: s.amount,
      currency: s.currency,
      renewal: s.renewal,
      deadline: {
        value: s.deadline,
        sourceIds: [`${r.slug}-award-${i + 1}`],
        cycle: s.deadlineCycle,
        note: s.note,
      },
      separateApplication: s.separateApplication,
      source: {
        id: `${r.slug}-award-${i + 1}`,
        title: s.title,
        url: s.sourceUrl,
        checkedAt: s.checkedAt ?? "2026-10-19",
        cycle: s.cycle,
        type: "official",
        status: "verified",
        fields: ["scholarship"],
        note: s.note,
      },
      eligibilityUnknown: s.eligibleCitizenships === null,
    })),
  ),
];

import { universities } from "../data/universities";
import { institutionDomain, normalizedName, validateUniversities } from "../lib/validation/universities";
import { feeQuotes, annualTuition } from "../lib/tuition";
import directory from "../data/ipeds-directory.json";
import { coreAdmissions } from "../data/core-admissions";
import { programTaxonomy } from "../lib/admissions";
import { admissionRates, openAdmissionIds } from "../lib/admission-rates";
import { existsSync } from "node:fs";
import universityMarks from "../data/university-marks.json";
const checked = validateUniversities(universities);
const names = new Set(checked.filter(u=>!u.id.startsWith("ipeds-")).map(u => normalizedName(u.name)));
const domains = new Set(checked.filter(u=>!u.id.startsWith("ipeds-")).map(u => institutionDomain(u.website)));
const units = new Set<number>();
for (const row of directory) {
  const name = normalizedName(row.name);
  const domain = institutionDomain(row.website);
  const counts = [row.computing, row.engineering, row.data];
  if (!checked.some(u => u.id === "ipeds-" + row.id && u.name === row.name) || row.openAdmission !== (row.admissionRate === null) || !name || !row.city || !/^[A-Z]{2}$/.test(row.state) ||
      !/^https:\/\/[a-z0-9.-]+\.edu(?:\/|$)/i.test(row.website) ||
      !/^\d{6}$/.test(String(row.id)) || units.has(row.id) ||
      domains.has(domain) || names.has(name) ||
      counts.some(n=>!Number.isInteger(n) || n < 0) || !counts.some(n=>n>0))
    throw new Error(`Invalid or duplicate NCES institution: ${row.id} ${row.name}`);
  units.add(row.id);
  names.add(name);
  domains.add(domain);
}
console.log(`Validated ${units.size} IPEDS records within the catalogue of ${names.size} unique institutions.`);
console.log(`Tuition or tuition with fees: ${checked.filter(u => u.costs.tuition !== null).length}. Annual cost only: ${checked.filter(u => u.costs.tuition === null && u.annualCost.value !== null).length}.`);
const universityIds = new Set(checked.map((university) => university.id));
for (const [id, quote] of Object.entries(feeQuotes)) {
  const profile = checked.find(u => u.id === id);
  if (!profile || profile.costs.tuition !== annualTuition(quote) ||
      (profile.costs.tuition !== null && profile.costCurrency !== quote.currency) ||
      !profile.sources.some(s => profile.costSourceIds.includes(s.id) && s.url === quote.url && s.checkedAt === quote.checkedAt && s.cycle === quote.cycle)) {
    throw new Error("Invalid tuition evidence for " + id);
  }
}
const scoped = checked.filter(u => u.costs.tuition === null && Object.hasOwn(feeQuotes, u.id)).length;
console.log("Separate rate, range or example:", scoped, "Without a quote:", checked.filter(u=>u.costs.tuition === null).length - scoped);
for (const id of universityIds) {
  if (!Object.hasOwn(universityMarks, id)) {
    throw new Error(`Missing catalogue logo: ${id}`);
  }
}
for (const id of Object.keys(admissionRates)) {
  if (!universityIds.has(id)) throw new Error(`Acceptance rate has no catalogue profile: ${id}`);
}
for (const [id, mark] of Object.entries(universityMarks)) {
  if (!universityIds.has(id) || !existsSync(`public/university-marks/${id}.webp`)) {
    throw new Error(`Invalid university mark: ${id}`);
  }
  if (new URL(mark.source).protocol !== "https:" || new URL(mark.officialPage).protocol !== "https:") {
    throw new Error(`Invalid source for university mark: ${id}`);
  }
}
const expected=["harvard","yale","princeton","mit","amherst","dartmouth","bowdoin","brown"];
if(coreAdmissions.length!==8 || expected.some(id=>!coreAdmissions.some(d=>d.universityId===id)))throw new Error("The eight core dossiers must be present exactly once.");
for(const d of coreAdmissions){
  if(!d.programs.length || !d.rounds.length || !d.funding.renewal.trim() || !d.selection.text.trim() || d.costs.total===null)throw new Error(`Incomplete core record: ${d.universityId}`);
  if(d.programs.some(p=>!programTaxonomy.includes(p.category)))throw new Error(`Noncanonical subject: ${d.universityId}`);
  for(const stage of ["admission","aid","enrollment"])if(!d.requirements.some(r=>r.stage===stage))throw new Error(`Missing requirement stage: ${d.universityId}.${stage}`);
  for(const r of d.requirements)if(!r.submission.trim() || !r.due.trim())throw new Error(`Missing action context: ${d.universityId}.${r.id}`);
  if(d.scores.satComposite && (d.scores.satComposite[0]<400 || d.scores.satComposite[1]>1600))throw new Error(`Invalid SAT range: ${d.universityId}`);
}
console.log(
  `Validated ${checked.length} university records and ${checked.reduce((n, u) => n + u.sources.length, 0)} field-level evidence records.`,
);
console.log(
  "Field evidence, academic-year costs, deadline cycles and source references passed validation. Unknown values remain null.",
);
console.log(`Validated ${coreAdmissions.length} core dossiers, ${coreAdmissions.reduce((n,d)=>n+d.requirements.length,0)} sourced requirements and ${coreAdmissions.reduce((n,d)=>n+d.deadlines.length,0)} dated, recurring or relative events.`);
console.log(`Validated ${Object.keys(admissionRates).length} sourced admission or offer rates and ${openAdmissionIds.size} open-admission policies. ${checked.length - Object.keys(admissionRates).length - openAdmissionIds.size} lack comparable figures.`);
console.log(`Validated ${Object.keys(universityMarks).length} locally stored university marks with source references.`);

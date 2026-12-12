import { describe, expect, it } from "vitest";
import { findUniversity, universities } from "@/data/universities";
import {
  getTuition,
  quoteAmount,
  annualTuition,
  feeQuotes,
} from "@/lib/tuition";
import { getAdmissionRate } from "@/lib/admission-rates";
import { evaluateUniversity } from "@/lib/search";

describe("Tuition and applicant populations", () => {
  it("binds each fee to the correct university, cycle and currency", () => {
    for (const [id, fee] of Object.entries(feeQuotes)) {
      const u = findUniversity(id)!;
      expect(u.costs.tuition).toBe(annualTuition(fee));
      expect(
        u.sources.filter((s) => u.costSourceIds.includes(s.id)),
      ).toContainEqual(
        expect.objectContaining({
          url: fee.url,
          cycle: fee.cycle,
          checkedAt: fee.checkedAt,
          note: fee.note,
        }),
      );
      if (u.costs.tuition !== null) expect(u.costCurrency).toBe(fee.currency);
    }
  });

  it("never counts conditional amounts or price ranges as annual charges", () => {
    for (const fee of Object.values(feeQuotes)) {
      if (
        [
          "range",
          "semester",
          "credit",
          "example",
          "conditional",
          "eea",
          "reduced",
        ].includes(fee.kind)
      ) {
        expect(annualTuition(fee)).toBeNull();
      }
      if (fee.upper)
        expect(quoteAmount(fee)).toContain(fee.upper.toLocaleString("en"));
    }
    expect(getTuition("constructor")).toBeUndefined();
    expect(findUniversity("mbzuai")!.costCurrency).toBe("AED");
    expect(getTuition("mbzuai")!.currency).toBe("USD");
  });

  it("keeps offers and restricted groups out of the overall admit-rate filter", () => {
    for (const u of universities) {
      const rate = getAdmissionRate(u.id);
      if (rate?.metric === "offer" || rate?.shortLabel) {
        expect(evaluateUniversity(u, { maxAdmitRate: "100" }).state).toBe(
          "unknown",
        );
        if (rate.shortLabel) expect(rate.scopeNote).toBeTruthy();
      }
    }
  });
});

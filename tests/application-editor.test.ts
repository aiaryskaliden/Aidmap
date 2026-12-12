import { it, expect } from "vitest";
import { applicationRoutes } from "@/lib/studio/application-routes";
import {
  applicationSections,
  draftKey,
  draftProgress,
} from "@/lib/studio/application-draft";
import { emptyState, parseStoredData } from "@/lib/storage/state";
import { blankProfile } from "@/types/domain";
import { applicationGuide } from "@/lib/studio/application-guides";
import { findUniversity } from "@/data/universities";
import { openAdmissionIds, getAdmissionRate } from "@/lib/admission-rates";

it("merges existing bookmarks once and retains otherwise inaccessible records", () => {
  const raw = { ...emptyState(), directoryBookmarks: [243744, 218238] };
  const migrated = parseStoredData(JSON.stringify(raw)).state;
  expect(migrated.saved.map((s) => s.universityId)).toEqual(["ipeds-243744"]);
  expect(migrated.directoryBookmarks).toEqual([218238]);
  expect(parseStoredData(JSON.stringify(migrated)).state).toEqual(migrated);
});
it("keeps annual fees and open admissions distinct from cost of attendance and a rate", () => {
  for (const id of openAdmissionIds) {
    expect(findUniversity(id)?.costCycle).toBe("2025–26");
    expect(findUniversity(id)?.annualCost.value).toBeNull();
    expect(getAdmissionRate(id)).toBeUndefined();
  }
  expect(findUniversity("aalto-university")?.costs.tuition).toBe(12000);
});
it("keeps draft keys independent across intakes and maps every editor section to instructions", () => {
  const keys = new Set<string>();
  for (const route of applicationRoutes) {
    const state = {
      ...emptyState(),
      profile: { ...blankProfile, major: "Physics" },
    };
    keys.add(draftKey(route, state));
    keys.add(
      draftKey(route, {
        ...state,
        profile: { ...state.profile, entryYear: 2028 },
      }),
    );
    const sections = applicationSections(route, state, []);
    const ids = sections.flatMap((s) => s.fields.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const section of sections) {
      expect(
        applicationGuide(route.id, section.step, "ru", section.id)?.how,
      ).toBeTruthy();
      expect(draftProgress(section, { name: "   " }).done).toBe(0);
    }
    expect(
      sections.flatMap((s) => s.fields).find((f) => f.id === "major")
        ?.suggestion,
    ).toBe("Physics");
  }
  expect(keys.size).toBe(applicationRoutes.length * 2);
});

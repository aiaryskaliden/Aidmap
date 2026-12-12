import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import { findUniversity } from "@/data/universities";
import { tutorContext } from "@/lib/advisor/contracts";
import { guideForContext } from "@/lib/advisor/tutor-context";
import { studioOptions } from "@/lib/studio/catalogue";

export const metadata: Metadata = {
  title: "Admissions Advisor",
  description:
    "Compare undergraduate programmes, check official requirements and plan your application with AidMap.",
};

export default async function AdvisorPage({
  searchParams,
}: {
  searchParams: Promise<{
    university?: string | string[];
    question?: string | string[];
    application?: string | string[];
    step?: string | string[];
    tool?: string | string[];
  }>;
}) {
  const { university, question, application, step, tool } = await searchParams;
  const context = tutorContext.safeParse(
    application
      ? { kind: "application", route: application, step }
      : { kind: "studio", view: tool },
  );
  const selected =
    typeof university === "string" && findUniversity(university)
      ? university
      : undefined;
  return (
    <StudioWorkspace
      view="chat"
      schools={studioOptions.schools}
      countries={studioOptions.countries}
      selected={selected}
      tutor={
        context.success && guideForContext(context.data, "en")
          ? context.data
          : undefined
      }
      initialQuestion={
        typeof question === "string" ? question.slice(0, 700) : undefined
      }
    />
  );
}

import { toggleSaved, updateSaved } from "@/lib/storage/state";
import type { ApplicationTask, LocalState } from "@/types/domain";
import type { Action, AdvisorCard, AdvisorResult, Language } from "./contracts";
import { label, stepCopy } from "./copy";

export function plannerTasks(
  school: AdvisorCard,
  result: AdvisorResult,
  language: Language,
  priority?: Action,
): ApplicationTask[] {
  const refs = new Set([
    ...school.facts.flatMap((fact) => fact.refs),
    ...school.funding.map((award) => award.ref),
  ]);
  return result.plan
    .toSorted(
      (a, b) => Number(b.action === priority) - Number(a.action === priority),
    )
    .map((step) => {
      const source = result.evidence.find(
        ({ id }) => refs.has(id) && step.refs.includes(id),
      );
      return {
        id: "maple:" + school.id + ":" + step.action,
        text: label(language, stepCopy[step.action]),
        done: false,
        kind: "research",
        sourceUrl: source?.url,
      };
    });
}

export function addAdvisorTasks(
  state: LocalState,
  id: string,
  tasks: ApplicationTask[],
) {
  const item = state.saved.find((school) => school.universityId === id);
  const next = item ? state : toggleSaved(state, id);
  const existing = item?.tasks ?? [];
  const added = tasks.filter(
    (task) => !existing.some((current) => current.id === task.id),
  );
  return updateSaved(next, id, { tasks: [...existing, ...added] });
}

import { blankProfile, type LocalState } from "@/types/domain";
import { tr, type Copy } from "./reviews";
import type { ApplicationRoute } from "./application-routes";

export type DraftField = {
  id: string;
  label: string;
  suggestion?: string;
  multiline?: boolean;
  revision?: "essay" | "activity" | "honor";
};
export type Section = {
  id: string;
  step: string;
  title: string;
  fields: DraftField[];
};
export function draftKey(route: ApplicationRoute, state: LocalState) {
  return (state.profile?.entryYear ?? blankProfile.entryYear) + ":" + route.id;
}
export function applicationSections(
  route: ApplicationRoute,
  state: LocalState,
  schools: string[],
): Section[] {
  const studio = state.studio,
    p = state.profile;
  const language = studio?.language ?? "en";
  const t = (...copy: Copy) => tr(language, copy);
  const uc = route.id === "university-of-california",
    uk = route.id === "ucas",
    mit = route.id === "mit";
  const academic = uk ? "qualifications" : mit ? "testing" : "academics";
  const choice = uk
    ? "choices"
    : uc
      ? "campuses"
      : mit
        ? "account"
        : "colleges";
  const writing = uk ? "statement" : uc ? "insight" : "writing";
  const sections: Section[] = [];
  function add(
    id: string,
    step: string,
    title: string,
    ...fields: DraftField[]
  ) {
    sections.push({ id, step, title, fields });
  }
  const field = (
    id: string,
    label: string,
    value?: string | number | null,
    multiline = false,
    revision?: DraftField["revision"],
  ): DraftField => ({
    id,
    label,
    suggestion: value?.toString().trim(),
    multiline,
    revision,
  });
  add(
    "personal",
    "account",
    t("Personal details", "Личные данные", "Жеке деректер"),
    field("name", t("Full name", "Полное имя", "Аты-жөні"), studio?.name),
    field(
      "preferred",
      t("Preferred name", "Как к вам обращаться", "Қалаған атыңыз"),
    ),
    field(
      "email",
      t("Contact email", "Электронная почта", "Электрондық пошта"),
    ),
  );
  add(
    "residence",
    "account",
    t(
      "Citizenship & residence",
      "Гражданство и проживание",
      "Азаматтық және тұрғылықты жер",
    ),
    field(
      "citizenship",
      t("Citizenship", "Гражданство", "Азаматтық"),
      p?.citizenship,
    ),
    field(
      "residence",
      t("Country of residence", "Страна проживания", "Тұратын ел"),
    ),
    field(
      "residencyNotes",
      t(
        "Residency or visa questions to check",
        "Вопросы о резидентстве или визе",
        "Виза немесе резиденттік сұрақтары",
      ),
      null,
      true,
    ),
  );
  add(
    "courses",
    choice,
    t(
      uk
        ? "Course choices"
        : uc
          ? "Campuses & majors"
          : mit
            ? "Field of study"
            : "College choices",
      "Выбор программы",
      "Бағдарлама таңдау",
    ),
    field(
      "major",
      t("Intended subject", "Специальность", "Мамандық"),
      p?.major,
    ),
    ...(mit
      ? []
      : [
          field(
            "schools",
            t(
              uk
                ? "Universities and course codes"
                : uc
                  ? "Campuses and alternate majors"
                  : "Colleges and admission rounds",
              "Вузы, программы и варианты подачи",
              "Университеттер мен бағдарламалар",
            ),
            schools.join("\n"),
            true,
          ),
        ]),
    field(
      "why",
      t(
        "What draws you to this subject?",
        "Чем вас привлекает эта специальность?",
        "Бұл пән несімен қызықтырады?",
      ),
      null,
      true,
      "essay",
    ),
  );
  add(
    "education",
    academic,
    t("Education", "Образование", "Білім"),
    field("school", t("School", "Школа", "Мектеп"), studio?.school),
    field(
      "qualification",
      t("Qualification", "Аттестат или диплом", "Біліктілік"),
      studio?.qualification,
    ),
    field(
      "year",
      t("Graduation year", "Год выпуска", "Бітіру жылы"),
      studio?.graduationYear,
    ),
    field(
      "grades",
      t("Grades and scale", "Оценки и шкала", "Бағалар мен шкала"),
      [p?.grades, p?.gradingScale].filter(Boolean).join(" / "),
      true,
    ),
  );
  add(
    "tests",
    academic,
    t("Exams", "Экзамены", "Емтихандар"),
    field(
      "english",
      t("English proficiency", "Английский язык", "Ағылшын тілі"),
      [p?.englishTest, p?.englishScore].filter(Boolean).join(" "),
    ),
    ...(!uc && !uk
      ? [field("sat", "SAT", p?.sat), field("act", "ACT", p?.act)]
      : []),
    field(
      "pending",
      t(
        "Pending results and dates",
        "Ожидаемые результаты и даты",
        "Күтілетін нәтижелер мен күндер",
      ),
      null,
      true,
    ),
  );
  add(
    "experience",
    uk ? "statement" : "activities",
    t("Activities & work", "Активности и работа", "Белсенділік пен жұмыс"),
    field(
      "activities",
      t(
        "Your role, time and impact",
        "Роль, время и результат",
        "Рөліңіз, уақытыңыз және нәтиже",
      ),
      studio?.activities
        .map((a) =>
          [
            a.title,
            a.role,
            a.hours ? a.hours + " h/week" : "",
            a.action,
            a.impact,
          ]
            .filter(Boolean)
            .join(" · "),
        )
        .join("\n"),
      true,
      "activity",
    ),
  );
  add(
    "awards",
    uk ? "statement" : "activities",
    t(
      "Honors & achievements",
      "Награды и достижения",
      "Марапаттар мен жетістіктер",
    ),
    field(
      "honors",
      t(
        "Award, level, date and issuer",
        "Награда, уровень, дата и организатор",
        "Марапат, деңгей, күн және ұйым",
      ),
      [...(studio?.honors ?? []), ...(studio?.achievements ?? [])]
        .map((a) =>
          [a.title, a.levels?.join(", "), a.date, a.context, a.description]
            .filter(Boolean)
            .join(" · "),
        )
        .join("\n"),
      true,
      "honor",
    ),
  );
  const prompts = uk
    ? [
        t("Why this course?", "Почему эта программа?", "Неге осы бағдарлама?"),
        t(
          "How have your studies prepared you?",
          "Как вас подготовила учёба?",
          "Оқуыңыз қалай дайындады?",
        ),
        t(
          "What have you done outside school to prepare?",
          "Что вы делали для подготовки вне школы?",
          "Мектептен тыс қалай дайындалдыңыз?",
        ),
      ]
    : uc
      ? Array.from(
          { length: 4 },
          (_, i) =>
            t("Personal insight", "Личный опыт", "Жеке тәжірибе") +
            " " +
            (i + 1),
        )
      : mit
        ? [
            t(
              "Academic interests",
              "Академические интересы",
              "Академиялық қызығушылықтар",
            ),
            t("Community", "Сообщество", "Қоғам"),
            t("Challenges", "Трудности", "Қиындықтар"),
          ]
        : [
            t("Personal essay", "Личное эссе", "Жеке эссе"),
            t("College supplement", "Дополнительное эссе", "Қосымша эссе"),
          ];
  add(
    "writing",
    writing,
    t(
      uk
        ? "Personal statement"
        : uc
          ? "Personal insight"
          : mit
            ? "Short responses"
            : "Writing",
      "Письменные ответы",
      "Жазбаша жауаптар",
    ),
    ...prompts.map((label, i) =>
      field("essay" + i, label, undefined, true, "essay"),
    ),
  );
  if (!uc)
    add(
      "reference",
      uk ? "reference" : mit ? "references" : "academics",
      t("References", "Рекомендации", "Ұсынымдар"),
      field(
        "referee",
        t(
          "Recommender and subject",
          "Рекомендатель и предмет",
          "Ұсыным беруші және пән",
        ),
      ),
      field(
        "referenceNotes",
        t(
          "Request date and follow-up",
          "Дата запроса и следующий шаг",
          "Сұрау күні мен келесі қадам",
        ),
        null,
        true,
      ),
    );
  add(
    "review",
    "review",
    t("Funding & review", "Финансы и проверка", "Қаржы және тексеру"),
    field(
      "budget",
      t("Annual budget", "Годовой бюджет", "Жылдық бюджет"),
      p?.budget != null ? p.budget + " " + p.currency : undefined,
    ),
    field(
      "followup",
      t(
        "Funding forms, deadlines and final checks",
        "Формы помощи, сроки и финальные проверки",
        "Қаржы құжаттары, мерзімдер мен соңғы тексеру",
      ),
      null,
      true,
    ),
  );
  return sections;
}
export function draftProgress(
  section: Section,
  answers: Record<string, string>,
) {
  const missing = section.fields.filter((f) => !answers[f.id]?.trim());
  return {
    missing,
    done: section.fields.length - missing.length,
    total: section.fields.length,
  };
}

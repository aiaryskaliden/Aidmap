import { applicationGuide } from "@/lib/studio/application-guides";
import { tr, type Copy } from "@/lib/studio/reviews";
import type { Language, TutorContext } from "./contracts";

const studio: Record<
  Extract<TutorContext, { kind: "studio" }>["view"],
  { title: Copy; how: Copy; example: Copy }
> = {
  profile: {
    title: ["Academics and profile", "Учёба и профиль", "Оқу және профиль"],
    how: [
      "Enter your current school, qualification, graduation year and grades as shown on your records. Select the original GPA scale and enter only tests you have taken.",
      "Укажите школу, квалификацию, год выпуска и оценки по документам. Выберите исходную шкалу GPA и внесите результаты только сданных тестов.",
      "Мектепті, біліктілікті, бітіру жылын және құжаттағы бағаларды енгізіңіз. GPA бастапқы шкаласын таңдап, нақты тапсырған тесттерді көрсетіңіз.",
    ],
    example: [
      "If your school reports 4.6 out of 5, record 4.6 and the 5-point scale together.",
      "Если в документах 4,6 из 5, внесите 4,6 и выберите шкалу 5.",
      "Мектеп 5-тен 4,6 көрсетсе, 4,6 мәні мен 5 балдық шкаланы бірге енгізіңіз.",
    ],
  },
  essays: {
    title: ["Essay draft", "Черновик эссе", "Эссе жобасы"],
    how: [
      "Save the exact prompt and word limit. Pick one experience that answers the question. Point to the decision you made and show what you learned through its consequences.",
      "Сохраните точный вопрос и лимит. Выберите один опыт, который отвечает на вопрос. Покажите своё решение и чему научились на его последствиях.",
      "Нақты сұрақ пен сөз шегін сақтаңыз. Сұраққа жауап беретін бір тәжірибені таңдаңыз. Қандай шешім қабылдағаныңызды және одан не үйренгеніңізді көрсетіңіз.",
    ],
    example: [
      "Sketch a scene where your experiment failed, name the change you made, then explain what the next test revealed.",
      "Набросайте сцену, где эксперимент не удался. Назовите изменение, которое внесли, и объясните, что показал следующий тест.",
      "Тәжірибе сәтсіз болған көріністі жазыңыз. Не өзгерткеніңізді және келесі сынақ нені көрсеткенін түсіндіріңіз.",
    ],
  },
  activities: {
    title: [
      "Activity description",
      "Описание активности",
      "Іс-шара сипаттамасы",
    ],
    how: [
      "Separate your role from the team’s overall result. Include time, what you personally built or organised, and a real effect you can explain.",
      "Отделите свою роль от общего результата команды. Добавьте время, что вы лично сделали или организовали и какой результат можете объяснить.",
      "Рөліңізді топтың жалпы нәтижесінен бөліңіз. Уақытты, өзіңіз жасаған не ұйымдастырған істі және түсіндіре алатын нәтижені жазыңыз.",
    ],
    example: [
      "Tutoring volunteer · Prepared weekly reading exercises and tracked which exercises students could complete independently.",
      "Волонтёр-репетитор · Готовил еженедельные упражнения и отмечал задания, которые ученики уже выполняли самостоятельно.",
      "Ерікті репетитор · Апталық оқу тапсырмаларын дайындап, оқушылар өздері орындай бастаған жаттығуларды белгілеп отырдым.",
    ],
  },
  honors: {
    title: [
      "Honors and achievements",
      "Награды и достижения",
      "Марапаттар мен жетістіктер",
    ],
    how: [
      "Record the exact award title, issuer, date and grade. Select the level of recognition the organiser can confirm and state whether it was individual or team-based.",
      "Укажите точное название, организатора, дату и класс. Выберите уровень признания, который подтверждает организатор, и уточните, личная это награда или командная.",
      "Марапаттың нақты атауын, ұйымдастырушыны, күнді және сыныпты жазыңыз. Расталатын деңгейін таңдап, жеке не топтық екенін белгілеңіз.",
    ],
    example: [
      "Regional science fair · Team finalist · Our project tested water quality. I designed the sampling plan.",
      "Региональная научная ярмарка · Команда-финалист · Изучали качество воды. Я разработал план отбора проб.",
      "Өңірлік ғылыми жәрмеңке · Финалист топ · Су сапасын тексердік. Сынама алу жоспарын мен жасадым.",
    ],
  },
  fit: {
    title: ["University fit", "Готовность к вузу", "Университетке дайындық"],
    how: [
      "Select a university and compare your qualification, testing and budget against its published requirements. Separate programme-specific rules from university-wide rules.",
      "Выберите вуз и сопоставьте квалификацию, тесты и бюджет с опубликованными требованиями. Проверьте, относится ли каждое правило к выбранной программе или ко всему вузу.",
      "Университетті таңдап, біліктілік, тест пен бюджетті жарияланған талаптармен салыстырыңыз. Бағдарламаға тән және жалпы университет талаптарын ажыратыңыз.",
    ],
    example: [
      "For a gap in language evidence, check whether your qualification qualifies for a waiver and how to document it.",
      "Если не хватает подтверждения английского, выясните, даёт ли ваша квалификация освобождение и как его подтвердить.",
      "Тіл дәлелі жетіспесе, біліктілігіңіз тесттен босата ма және оны қалай растауға болатынын тексеріңіз.",
    ],
  },
  final: {
    title: [
      "Final application review",
      "Финальная проверка заявки",
      "Өтінімді соңғы тексеру",
    ],
    how: [
      "Open your selected school’s portal and match every attachment, application field and deadline to the correct programme and round. Verify submission before assuming a task is complete.",
      "Откройте портал вуза. Сверьте документы, поля и сроки с нужной программой и раундом. Перед отметкой о завершении проверьте статус отправки.",
      "Университет порталын ашып, құжаттар, өрістер мен мерзімдерді дұрыс бағдарлама және кезеңмен салыстырыңыз. Аяқталды деп белгілемей тұрып жіберу күйін тексеріңіз.",
    ],
    example: [
      "For a reference, confirm the recommender was assigned to the right school and check for a received status.",
      "Для рекомендации проверьте, что рекомендатель назначен нужному вузу, а письмо отмечено как полученное.",
      "Ұсыным беруші дұрыс университетке тағайындалғанын және хат алынғанын тексеріңіз.",
    ],
  },
};

export function guideForContext(context: TutorContext, language: Language) {
  if (context.kind === "application")
    return applicationGuide(context.route, context.step, language,context.section);
  const guide = studio[context.view];
  return {
    title: tr(language, guide.title),
    how: tr(language, guide.how),
    example: tr(language, guide.example),
    href: "/studio?view=" + context.view,
    route: undefined,
    source: undefined,
  };
}

export function inferApplicationTutor(
  question: string,
): TutorContext | undefined {
  const filling =
    /\b(?:fill|enter|report|upload|submit|invite|word limit|character limit)\b|заполн|внести|куда.*пис|загруз|как.*отправ|символ|қалай.*(?:толтыр|енгіз|жібер)|таңба/iu;
  if (!filling.test(question)) return undefined;
  const routes = [
    {
      id: "common-app",
      match: /common\s*app|коммон\s*апп?|коман\s*апп?/iu,
      steps: {
        activities: /activit|honors?|активност|наград|іс.?шара|марапат/iu,
        writing: /essay|supplement|reference|эссе|рекомендац|ұсыным/iu,
        academics: /scores?|tests?|grade|transcript|балл|оценк|тест|баға/iu,
      },
    },
    {
      id: "mit",
      match: /\bMIT\b|(?:^|\s)МИТ(?:\s|[?!.,]|$)/iu,
      steps: {
        testing: /\b(?:sat|act|toefl|ielts)\b|score|тест|балл/iu,
        activities: /activit|активност|іс.?шара/iu,
        writing: /essay|short answer|эссе|қысқа жауап/iu,
        references: /recommend|transcript|school report|рекомендац|ұсыным/iu,
      },
    },
    {
      id: "ucas",
      match: /\bUCAS\b/iu,
      steps: {
        statement: /statement|essay|эссе|символ|уәждеме|таңба/iu,
        qualifications: /qualification|grade|квалификац|оценк|баға/iu,
        reference: /reference|referee|рекомендац|ұсыным/iu,
      },
    },
    {
      id: "university-of-california",
      match:
        /university of california|\bUC (?:application|PIQ|grades|activities)\b|калифорнийск.*университет|Калифорния университет/iu,
      steps: {
        insight: /personal insight|\bpiq|essay|эссе/iu,
        activities: /activit|award|наград|активност|іс.?шара|марапат/iu,
        academics: /grade|course|transcript|оценк|баға/iu,
      },
    },
  ];
  const matched = routes.filter(({ match }) => match.test(question));
  if (matched.length !== 1) return undefined;
  const route = matched[0];
  const steps = Object.entries(route.steps).filter(([, match]) =>
    match.test(question),
  );
  if (steps.length === 1)
    return { kind: "application", route: route.id, step: steps[0][0] };
  return undefined;
}

export function tutorHref(
  context: TutorContext,
  question?: string,
  university?: string,
) {
  const params = new URLSearchParams(
    context.kind === "application"
      ? { application: context.route, step: context.step }
      : { tool: context.view },
  );
  if (question) params.set("question", question);
  if (university) params.set("university", university);
  return "/advisor?" + params;
}

export const tutorQuestions: Copy[] = [
  [
    "How do I fill this in?",
    "Как заполнить этот шаг?",
    "Бұл қадамды қалай толтырамын?",
  ],
  [
    "Can you show an example?",
    "Можешь показать пример?",
    "Мысал көрсете аласыз ба?",
  ],
  [
    "What should I check before moving on?",
    "Что проверить перед следующим шагом?",
    "Келесі қадамға дейін нені тексеремін?",
  ],
];

import { applicationRoutes } from "./application-routes";
import { tr, type Copy } from "./reviews";
import type { Language } from "@/lib/advisor/contracts";

type Guide = {
  how: Copy;
  example: Copy;
  source?: string;
  tool?: "profile" | "essays" | "activities" | "honors" | "final";
};

const mit = "https://mitadmissions.org/apply/firstyear";
const guides: Record<string, Record<string, Guide>> = {
  "common-app": {
    account: {
      how: [
        "Choose First-year and use an email you will retain after school. Enter your legal name and address as requested.",
        "Выберите First-year и почту, доступную после выпуска. Укажите официальное имя и адрес в соответствующих полях.",
        "First-year таңдаңыз және мектептен кейін де қолжетімді поштаны қолданыңыз. Ресми аты-жөніңіз бен мекенжайыңызды енгізіңіз.",
      ],
      example: [
        "Compare your name with your passport and school records. Ask your school how to handle spelling differences.",
        "Сверьте имя с паспортом и школьными документами. Если написание различается, уточните у школы, как это указать.",
        "Аты-жөніңізді паспортпен және мектеп құжаттарымен салыстырыңыз. Жазылуы өзгеше болса, оны қалай көрсету керегін мектептен сұраңыз.",
      ],
      tool: "profile",
    },
    colleges: {
      how: [
        "Find your exact college and campus in College Search. Open My Colleges and record the round, deadline, testing policy and writing requirements for each choice.",
        "Найдите нужный вуз и кампус в College Search. В My Colleges запишите раунд, срок, правила тестирования и требования к эссе для каждого вуза.",
        "College Search бөлімінен нақты университет пен кампусты табыңыз. My Colleges бөлімінде әр таңдау үшін кезеңді, мерзімді, тест пен эссе талаптарын жазып алыңыз.",
      ],
      example: [
        "For each college, record the round you selected and whether its writing supplement has a separate submission.",
        "Для каждого вуза запишите выбранный раунд и выясните, нужно ли отправлять Writing Supplement отдельно.",
        "Әр университет үшін таңдаған кезеңіңізді және Writing Supplement бөлек жіберіле ме, соны белгілеңіз.",
      ],
    },
    academics: {
      how: [
        "In Education, use your school records for school history and current courses. If a college asks for Courses & Grades, copy the transcript using the original grading scale. Check its rules for test self-reporting and official reports.",
        "Заполните Education по школьным документам. Если вуз просит Courses & Grades, перенесите оценки в исходной шкале. Проверьте правила самостоятельного указания баллов и отправки официальных отчётов.",
        "Education бөлімін мектеп құжаттарына сүйеніп толтырыңыз. Courses & Grades сұралса, бағаларды бастапқы шкаламен көшіріңіз. Тест балдарын көрсету және ресми есеп жіберу ережелерін тексеріңіз.",
      ],
      example: [
        "If your transcript uses a five-point scale, use that scale where allowed. Convert only when the field gives specific instructions.",
        "Если в табеле пятибалльная шкала, укажите её там, где это разрешено. Переводите оценки по инструкции к конкретному полю.",
        "Табельде бес балдық шкала болса, рұқсат етілген жерде сол шкаланы көрсетіңіз. Бағаны өрістегі нұсқау бойынша ғана аударыңыз.",
      ],
      tool: "profile",
    },
    activities: {
      how: [
        "In Activities, enter your role, organisation, grades, time commitment and contribution. Include work or family responsibilities when relevant. Add academic honors in Education → Honors.",
        "В Activities укажите роль, организацию, классы, время и личный вклад. При необходимости добавьте работу или семейные обязанности. Учебные награды внесите в Education → Honors.",
        "Activities бөлімінде рөліңізді, ұйымды, сыныптарды, жұмсаған уақытты және өз үлесіңізді жазыңыз. Қажет болса, жұмыс пен отбасы міндеттерін қосыңыз. Академиялық марапаттарды Education → Honors бөліміне енгізіңіз.",
      ],
      example: [
        "Robotics club · Testing lead · Built a calibration routine and trained three teammates to use it. Use numbers you can support.",
        "Клуб робототехники · Ответственный за тестирование · Сделал калибровку датчиков и научил трёх участников её проводить. Используйте цифры, которые можете подтвердить.",
        "Робототехника клубы · Сынақ жетекшісі · Датчиктерді калибрлеу әдісін жасап, үш топтасқа үйреттім. Растай алатын сандарды ғана қолданыңыз.",
      ],
      tool: "activities",
    },
    writing: {
      how: [
        "Open each college's Questions and Writing Supplement. Draft against the exact prompt and limit. Check whom the college accepts as recommenders and assign the right people in Recommenders and FERPA.",
        "Откройте Questions и Writing Supplement каждого вуза. Пишите под конкретный вопрос и лимит. Проверьте, чьи рекомендации принимает вуз, и назначьте этих людей в Recommenders and FERPA.",
        "Әр университеттің Questions және Writing Supplement бөлімін ашыңыз. Нақты сұрақ пен көлемге сай жазыңыз. Кімнің ұсынымы қабылданатынын тексеріп, Recommenders and FERPA бөлімінде тағайындаңыз.",
      ],
      example: [
        "For a why-major question, connect something you actually built or studied to a question you want to pursue at the college.",
        "В ответе «Почему эта специальность?» свяжите то, что уже сделали или изучили, с вопросом, над которым хотите работать в вузе.",
        "Неліктен осы мамандық деген сұрақта жасаған не зерттеген ісіңізді университетте жалғастырғыңыз келетін мәселемен байланыстырыңыз.",
      ],
      tool: "essays",
    },
    review: {
      how: [
        "Preview each college application before submitting. Check the round, major and supplements, then confirm submission and use the college portal to track missing materials.",
        "Откройте предпросмотр заявки для каждого вуза. Проверьте раунд, программу и дополнения. После отправки отслеживайте недостающие документы в портале вуза.",
        "Әр университетке арналған өтінімді алдын ала қараңыз. Кезеңді, бағдарламаны және қосымшаларды тексеріңіз. Жіберген соң жетіспейтін құжаттарды университет порталынан бақылаңыз.",
      ],
      example: [
        "Open the preview and verify the college name inside the supplement. Then check whether that supplement has its own submit button.",
        "В предпросмотре проверьте название вуза внутри эссе. Уточните, есть ли у анкеты с дополнениями отдельная кнопка отправки.",
        "Алдын ала қарауда эсседегі университет атауын тексеріңіз. Қосымшаны бөлек жіберу түймесі бар-жоғын қараңыз.",
      ],
      tool: "final",
    },
  },
  mit: {
    account: {
      how: [
        "Start a first-year application in MIT’s own portal. Use a personal email and check your round against MIT’s published deadlines.",
        "Начните заявку first-year в собственном портале MIT. Используйте личную почту и сверьте срок выбранного раунда с сайтом MIT.",
        "MIT-тің өз порталында first-year өтінімін бастаңыз. Жеке поштаңызды пайдаланып, кезең мерзімін MIT сайтынан тексеріңіз.",
      ],
      example: [
        "After choosing Early Action or Regular Action, check deadlines for your application and supporting materials.",
        "После выбора Early Action или Regular Action проверьте сроки заявки и дополнительных документов.",
        "Early Action не Regular Action таңдаған соң өтінім мен қосымша құжаттар мерзімін тексеріңіз.",
      ],
      tool: "profile",
    },
    testing: {
      how: [
        "Use the testing section to self-report SAT or ACT scores from actual test sittings. Enter each sitting as the portal requests and check the separate English proficiency guidance.",
        "В разделе тестов самостоятельно внесите баллы реальных сдач SAT или ACT. Укажите каждую сдачу по полям портала и отдельно проверьте рекомендации по английскому.",
        "Тест бөлімінде нақты тапсырған SAT не ACT балдарын өзіңіз көрсетіңіз. Әр тапсыруды портал сұрағандай енгізіп, ағылшын тілі нұсқаулығын бөлек қараңыз.",
      ],
      example: [
        "Use the date and section scores from one actual score report. MIT verifies official scores when admitted students enroll.",
        "Переносите дату и баллы по разделам из одного реального отчёта о сдаче. MIT проверяет официальные результаты при зачислении.",
        "Нақты бір есептегі күн мен бөлім балдарын енгізіңіз. MIT ресми балдарды қабылданған студент оқуға тіркелгенде тексереді.",
      ],
      source: mit + "/tests-scores/",
    },
    activities: {
      how: [
        "Use MIT’s activities form to select the experiences that matter most to you. Give your role, time and concrete contribution. Complete work or summer sections where the portal asks.",
        "В форме MIT выберите самые значимые для вас занятия. Укажите роль, время и конкретный вклад. Заполните отдельные поля о работе или лете, если они есть в портале.",
        "MIT формасына өзіңіз үшін маңызды істерді таңдаңыз. Рөліңізді, уақытты және нақты үлесіңізді жазыңыз. Портал сұраса, жұмыс пен жазғы істерді бөлек көрсетіңіз.",
      ],
      example: [
        "For a robotics project, say which subsystem you owned and what testing it taught you to change.",
        "Для проекта по робототехнике укажите, за какой узел отвечали и что изменили после испытаний.",
        "Робототехника жобасында қай бөлікке жауап бергеніңізді және сынақтан кейін нені өзгерткеніңізді жазыңыз.",
      ],
      source: mit + "/essays-activities-academics/",
      tool: "activities",
    },
    writing: {
      how: [
        "Read the short-answer prompts and limits for your cycle. Pick a distinct moment or observation for each answer, then check the text against the actual prompt.",
        "Откройте короткие вопросы и лимиты своего цикла. Выберите отдельный эпизод или наблюдение для каждого ответа и сверьте его с вопросом.",
        "Өз цикліңіздегі қысқа сұрақтар мен шектеулерді ашыңыз. Әр жауапқа бөлек оқиға не байқау таңдап, мәтінді нақты сұрақпен салыстырыңыз.",
      ],
      example: [
        "For a collaboration prompt, explain what a teammate noticed, how you responded and what changed in your work.",
        "В вопросе о сотрудничестве покажите, что заметил напарник, как вы отреагировали и что изменилось в вашей работе.",
        "Ынтымақтастық сұрағында топтасыңыз нені байқағанын, қалай жауап бергеніңізді және жұмысыңызда не өзгергенін айтыңыз.",
      ],
      source: mit + "/essays-activities-academics/",
      tool: "essays",
    },
    references: {
      how: [
        "Request two teacher evaluations and a separate school report and transcript from your school. MIT recommends one teacher from math or science and one from humanities, social science or languages.",
        "Запросите две учительские рекомендации. Отдельно попросите школу отправить школьный отчёт и выписку оценок. MIT рекомендует учителя математики или естественных наук и учителя гуманитарных, социальных дисциплин или языков.",
        "Екі мұғалімнен ұсыным сұраңыз. Мектептен бөлек мектеп есебі мен бағалар көшірмесін сұраңыз. MIT математика не жаратылыстану пәнінен және гуманитарлық, әлеуметтік пәннен не тілден бір-бір мұғалімді ұсынады.",
      ],
      example: [
        "Ask a teacher who can talk about your classwork. Have the school official check the portal invitation for the records.",
        "Выберите учителя, который может рассказать о вашей работе на уроках. Попросите представителя школы проверить приглашение на отправку документов.",
        "Сыныптағы жұмысыңыз туралы айта алатын мұғалімді таңдаңыз. Мектеп өкілінен құжат жіберуге арналған шақыруды тексеруді сұраңыз.",
      ],
    },
    review: {
      how: [
        "Preview the application in MIT’s portal. Check test entries, short answers and recommender contacts. After submission, use the portal checklist to track received items.",
        "Просмотрите заявку в портале MIT. Сверьте результаты тестов, короткие ответы и контакты рекомендателей. После отправки следите за полученными документами в портале.",
        "MIT порталында өтінімді қарап шығыңыз. Тест нәтижелерін, қысқа жауаптар мен ұсыным берушілердің байланысын тексеріңіз. Жібергеннен кейін портал тізімін бақылаңыз.",
      ],
      example: [
        "Track your school report separately from your teacher letters. A submitted application and received documents have separate statuses.",
        "Отдельно проверьте школьный отчёт и письма учителей. Статус заявки и статус документов отображаются отдельно.",
        "Мектеп есебі мен мұғалім хаттарын бөлек бақылаңыз. Өтінім мен құжаттардың күйлері бөлек көрсетіледі.",
      ],
      tool: "final",
    },
  },
  ucas: {
    account: {
      how: [
        "Start an undergraduate application in UCAS Hub for your intended entry year. If your school manages submissions, ask for its buzzword and confirm how it reviews applications.",
        "В UCAS Hub начните undergraduate-заявку на нужный год. Если подачу ведёт школа, попросите её buzzword и уточните порядок проверки.",
        "UCAS Hub-та қажетті оқу жылына undergraduate өтінім ашыңыз. Өтінімді мектеп жүргізсе, buzzword сұрап, өтінімнің қалай тексерілетінін біліңіз.",
      ],
      example: [
        "Ask your school whether it wants you to link the application and whether it has an earlier internal deadline.",
        "Спросите школу, нужно ли привязать к ней заявку и установлен ли внутренний срок раньше официального.",
        "Мектептен өтінімді байланыстыру қажет пе және ішкі мерзімі ресми мерзімнен ертерек пе деп сұраңыз.",
      ],
      tool: "profile",
    },
    choices: {
      how: [
        "Add your course choices using the institution, course and campus codes. Compare entry requirements for your qualification and check course-specific deadlines, tests or portfolios.",
        "Добавьте программы по кодам вуза, программы и кампуса. Сверьте требования для своей квалификации, сроки, тесты и портфолио каждой программы.",
        "Университет, бағдарлама және кампус кодтары арқылы таңдауларыңызды қосыңыз. Өз біліктілігіңізге қойылатын талаптарды, мерзімдерді, тест пен портфолионы тексеріңіз.",
      ],
      example: [
        "Check the exact course title and code for Computer Science with a placement year if that is the option you want.",
        "Если хотите Computer Science с годом стажировки, сверьте название и код именно этого варианта.",
        "Тағылымдама жылы бар Computer Science керек болса, сол нұсқаның атауы мен кодын тексеріңіз.",
      ],
    },
    qualifications: {
      how: [
        "Add your schools and completed or pending qualifications in Education. Use the formal names and original grades. Ask your referee how predicted grades are handled for pending qualifications.",
        "В Education добавьте школы и полученные или ожидаемые квалификации. Используйте официальные названия и исходные оценки. Уточните у рекомендателя, как передаются прогнозные оценки.",
        "Education бөлімінде мектептер мен алынған не күтіліп жатқан біліктіліктерді қосыңыз. Ресми атау мен бастапқы бағаларды жазыңыз. Болжамды бағалар қалай берілетінін ұсыным берушіден сұраңыз.",
      ],
      example: [
        "For a qualification you have yet to finish, enter the expected award date and use the pending status where available.",
        "Для документа, который ещё не получили, укажите ожидаемую дату выдачи и статус Pending, если он доступен.",
        "Әлі алмаған құжат үшін күтілетін күнді көрсетіп, бар болса Pending күйін таңдаңыз.",
      ],
      tool: "profile",
    },
    statement: {
      how: [
        "Prepare three answers about why you want to study the subject, how your studies prepared you and what you did outside formal education. Each answer needs at least 350 characters, within 4,000 characters total including spaces.",
        "Подготовьте три ответа: почему хотите изучать предмет, как вас подготовила учёба и что вы делали вне неё. Минимум 350 символов на ответ и максимум 4 000 на все ответы с пробелами.",
        "Неліктен пәнді оқығыңыз келетіні, оқудың қалай дайындағаны және оқудан тыс не істегеніңіз туралы үш жауап жазыңыз. Әр жауап кемінде 350 таңба, барлығы бос орындармен бірге 4 000 таңбадан аспайды.",
      ],
      example: [
        "Use a classroom assignment in the education answer, then explain what a separate project or job taught you in the third answer.",
        "Во втором ответе разберите учебное задание. В третьем покажите, чему научил самостоятельный проект или работа.",
        "Екінші жауапта оқу тапсырмасын талдаңыз. Үшінші жауапта жеке жоба не жұмыс нені үйреткенін айтыңыз.",
      ],
      source:
        "https://www.ucas.com/applying/applying-to-university/writing-your-personal-statement/the-new-personal-statement-for-2026-entry",
      tool: "essays",
    },
    reference: {
      how: [
        "If you apply through school, confirm who will submit your reference. If you apply independently, invite an eligible referee in UCAS and check their progress before sending the application.",
        "При подаче через школу уточните, кто отправит рекомендацию. При самостоятельной подаче пригласите подходящего рекомендателя в UCAS и проверьте статус перед отправкой.",
        "Мектеп арқылы тапсырсаңыз, ұсынымды кім жіберетінін анықтаңыз. Өз бетіңізбен тапсырсаңыз, лайықты ұсыным берушіні UCAS-та шақырып, жіберер алдында күйін тексеріңіз.",
      ],
      example: [
        "Ask a teacher who knows your academic work. Tell them your subject choices and agree on a date before your deadline.",
        "Попросите учителя, который знает вашу учебную работу. Сообщите ему направления и согласуйте дату до дедлайна.",
        "Оқудағы жұмысыңызды білетін мұғалімнен сұраңыз. Пән таңдауыңызды айтып, мерзімнен бұрын күнді келісіңіз.",
      ],
      source:
        "https://www.ucas.com/advisers/help-and-training/guides-resources-and-training/writing-references/writing-undergraduate-references-for-independent-applicants",
    },
    review: {
      how: [
        "Review qualification names, course codes and the personal statement. Confirm the reference workflow, verify the payment and submission status and track messages in UCAS Hub.",
        "Сверьте квалификации, коды программ и personal statement. Проверьте порядок подачи рекомендации, статус оплаты и отправки. Следите за сообщениями UCAS Hub.",
        "Біліктілік атауларын, бағдарлама кодтарын және personal statement мәтінін тексеріңіз. Ұсыным барысын, төлем мен жіберу күйін анықтап, UCAS Hub хабарларын бақылаңыз.",
      ],
      example: [
        "If your school sends applications, confirm it actually forwarded yours to UCAS after its review.",
        "Если подаёте через школу, после проверки убедитесь, что школа отправила заявку в UCAS.",
        "Мектеп арқылы тапсырсаңыз, тексерістен кейін мектеп өтінімді UCAS-қа жібергеніне көз жеткізіңіз.",
      ],
      tool: "final",
    },
  },
  "university-of-california": {
    account: {
      how: [
        "Create a UC application account with an email you will keep. Choose the entry term and applicant level that match your circumstances.",
        "Создайте аккаунт UC на почту, к которой сохраните доступ. Выберите нужный семестр и категорию абитуриента.",
        "Қолжетімді болып қалатын пошта арқылы UC аккаунтын ашыңыз. Жағдайыңызға сәйкес қабылдау мерзімі мен үміткер санатын таңдаңыз.",
      ],
      example: [
        "If you have studied at a college after high school, check UC’s classification before choosing First-year.",
        "Если учились в колледже после школы, до выбора First-year проверьте вашу категорию в правилах UC.",
        "Мектептен кейін колледжде оқысаңыз, First-year таңдаудан бұрын санатыңызды UC ережесінен тексеріңіз.",
      ],
      tool: "profile",
    },
    campuses: {
      how: [
        "Choose your campuses and look at the primary and alternate major options for each campus. Check any supplemental materials on the specific campus website.",
        "Выберите кампусы. В каждом посмотрите доступные основные и запасные направления. Проверьте дополнительные материалы на сайте кампуса.",
        "Кампустарды таңдаңыз. Әрқайсысындағы негізгі және балама мамандықтарды қараңыз. Қосымша материалды кампус сайтынан тексеріңіз.",
      ],
      example: [
        "Check which school offers the computing major you selected and whether an alternate major is considered there.",
        "Уточните, в какой школе кампуса находится выбранная IT-программа и рассматривают ли там запасное направление.",
        "Таңдаған IT бағдарламасы қай мектепте екенін және балама мамандық ескерілетінін тексеріңіз.",
      ],
    },
    academics: {
      how: [
        "Enter each secondary school and report courses and grades from your records. For international study, use the original marks and follow UC’s country-specific instructions.",
        "Добавьте все средние школы и перенесите предметы и оценки из документов. При учёбе за пределами США указывайте исходные оценки и следуйте инструкции UC для страны.",
        "Әр орта мектепті енгізіп, пәндер мен бағаларды құжаттан көшіріңіз. АҚШ-тан тыс оқысаңыз, бастапқы бағаларды және UC-дің елге арналған нұсқауын қолданыңыз.",
      ],
      example: [
        "Use the transcript’s course title and mark. Match the term pattern to the school record before entering grades.",
        "Возьмите название предмета и оценку из табеля. Перед переносом оценок сверьте, как школа делит учебный год.",
        "Пән атауы мен бағаны табельден алыңыз. Баға енгізер алдында оқу жылының қалай бөлінетінін мектеп құжатынан тексеріңіз.",
      ],
      tool: "profile",
    },
    activities: {
      how: [
        "Pick the UC category that fits each activity or award. Describe what you did, your time commitment when requested and how you earned any recognition.",
        "Выберите категорию UC для каждого занятия или награды. Укажите личный вклад, время, если запрашивается, и за что получили награду.",
        "Әр іс-шараға не марапатқа сәйкес UC санатын таңдаңыз. Не істегеніңізді, сұралса уақытты және марапатты қалай алғаныңызды жазыңыз.",
      ],
      example: [
        "For volunteering, describe the organisation briefly, then explain what you personally taught or organised.",
        "Для волонтёрства кратко представьте организацию, затем объясните, чему учили или что организовали лично.",
        "Еріктілік үшін ұйымды қысқа таныстырып, өзіңіз не үйреткеніңізді немесе ұйымдастырғаныңызды айтыңыз.",
      ],
      tool: "activities",
    },
    insight: {
      how: [
        "For a first-year application, answer four of the eight Personal Insight Questions. Each response has a 350-word limit. Choose prompts that let you add different evidence about yourself.",
        "Для first-year ответьте на четыре из восьми Personal Insight Questions. Лимит каждого ответа — 350 слов. Выберите вопросы, которые раскрывают разные стороны вашего опыта.",
        "First-year өтінімінде сегіз Personal Insight Questions сұрағының төртеуіне жауап беріңіз. Әр жауап 350 сөзден аспайды. Тәжірибеңіздің әртүрлі қырын ашатын сұрақтарды таңдаңыз.",
      ],
      example: [
        "One answer might explain how you led a team through a setback. Use a different answer to show how an academic interest grew.",
        "В одном ответе расскажите, как помогли команде преодолеть трудность. В другом покажите, как вырос ваш интерес к предмету.",
        "Бір жауапта топтың қиындықты еңсеруіне қалай көмектескеніңізді жазыңыз. Басқа жауапта пәнге қызығушылығыңыз қалай өскенін көрсетіңіз.",
      ],
      source:
        "https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html",
      tool: "essays",
    },
    review: {
      how: [
        "Review scholarship selections, campus fees and your complete application. Check each campus for separate scholarship forms or supplements. After submitting, keep your confirmation and set up campus portals.",
        "Проверьте отметки о стипендиях, сборы и всю заявку. Уточните в каждом кампусе, нужны ли отдельные формы или дополнения. После отправки сохраните подтверждение и откройте порталы кампусов.",
        "Шәкіртақы таңдауларын, кампус төлемдерін және толық өтінімді тексеріңіз. Әр кампуста бөлек нысан не қосымша қажет пе, соны біліңіз. Жіберген соң растауды сақтап, кампус порталдарын ашыңыз.",
      ],
      example: [
        "For an award you selected, check your own eligibility and whether the campus requires a second form.",
        "Для выбранной стипендии проверьте, подходите ли по условиям и нужна ли ещё одна форма кампуса.",
        "Таңдаған шәкіртақының шарттарына сай екеніңізді және кампус қосымша нысан сұрай ма, соны тексеріңіз.",
      ],
      tool: "final",
    },
  },
};

// Editor guidance for fields that share a portal step. Only fixed section IDs
// and reviewed instructions reach the assistant, never the draft values.
const editorGuides: Record<string, Pick<Guide, "how" | "example">> = {
  residence: {
    how: [
      "Record citizenship separately from where you live. Check visa and fee status in the portal before choosing a category.",
      "Разделите гражданство и страну проживания. Уточните визовый статус и категорию оплаты на портале.",
      "Азаматтық пен тұратын елді бөлек жазыңыз. Виза мен төлем санатын порталда тексеріңіз.",
    ],
    example: [
      "If you live abroad, your residence can differ from the country on your passport.",
      "Если вы живёте за границей, страна проживания может отличаться от страны паспорта.",
      "Шетелде тұрсаңыз, тұратын ел төлқұжаттағы елден өзгеше болуы мүмкін.",
    ],
  },
  awards: {
    how: [
      "List the exact award, organizer, date and level. Distinguish a team prize from your individual contribution.",
      "Укажите название, организатора, дату и уровень. Отделите общий приз команды от личного вклада.",
      "Атауын, ұйымдастырушыны, күнін және деңгейін жазыңыз. Команда жүлдесі мен жеке үлесіңізді ажыратыңыз.",
    ],
    example: [
      "Regional robotics final · team silver · April. Add what you designed or tested.",
      "Областной финал по робототехнике · серебро команды · апрель. Добавьте, что вы разработали или проверили.",
      "Облыстық робототехника финалы · командалық күміс · сәуір. Нені әзірлегеніңізді жазыңыз.",
    ],
  },
  experience: {
    how: [
      "Start with a specific action. Add time spent and a result you can document. Keep one experience per line.",
      "Начните с конкретного действия. Укажите время и подтверждаемый результат. Каждое занятие с новой строки.",
      "Нақты әрекеттен бастаңыз. Уақыт пен расталатын нәтижені қосыңыз. Әр істі жаңа жолға жазыңыз.",
    ],
    example: [
      "Tutored two classmates weekly. Explain what you taught and what changed.",
      "Раз в неделю помогал двум одноклассникам. Расскажите, чему научили и что изменилось.",
      "Апта сайын екі сыныптасыма көмектестім. Нені үйретіп, не өзгергенін жазыңыз.",
    ],
  },
  education: {
    how: [
      "Use the school name and qualification on your transcript. Keep your original grades and scale, and label predicted grades.",
      "Перенесите название школы и документ об образовании из выписки. Сохраните шкалу, отметьте прогнозные оценки.",
      "Мектеп пен біліктілікті құжаттағыдай жазыңыз. Бағалау шкаласын сақтап, болжамды бағаларды белгілеңіз.",
    ],
    example: [
      "Record 4.6 out of 5 as 4.6 / 5. Keep predicted results separate.",
      "Для 4,6 из 5 запишите 4,6 / 5. Прогнозные баллы укажите отдельно.",
      "5-тен 4,6 болса, 4,6 / 5 деп жазыңыз. Болжамды нәтижелерді бөлек белгілеңіз.",
    ],
  },
  review: {
    how: [
      "Compare your annual budget with fees and living costs. Verify aid deadlines separately and check every answer in the official portal.",
      "Сопоставьте годовой бюджет со стоимостью учёбы и проживания. Отдельно проверьте сроки помощи и ответы на портале.",
      "Жылдық бюджетті оқу және өмір сүру құнымен салыстырыңыз. Қаржыландыру мерзімдері мен жауаптарды порталда тексеріңіз.",
    ],
    example: [
      "Add a reminder for each aid form and list the supporting documents it needs.",
      "Укажите срок каждой формы помощи и приложите список нужных документов.",
      "Әр қаржы нысанының мерзімі мен құжаттарын жазыңыз.",
    ],
  },
};

export function applicationGuide(
  routeId: string,
  stepId: string,
  language: Language,
  section?: string,
) {
  const route = applicationRoutes.find(({ id }) => id === routeId);
  const step = route?.steps.find(({ id }) => id === stepId);
  if (!route || !step) return undefined;
  const guide = guides[route.id][step.id];
  const instructions =
    section && Object.hasOwn(editorGuides, section)
      ? editorGuides[section]
      : guide;
  return {
    route: route.name,
    href: route.href + "#" + step.id,
    title: tr(language, step.label),
    how: tr(language, instructions.how),
    example: tr(language, instructions.example),
    source: guide.source ?? route.guide,
    tool: guide.tool,
  };
}

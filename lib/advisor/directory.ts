import schools from "@/data/ipeds-directory.json";
import type { Dialogue, Language } from "./contracts";
import { label } from "./copy";

const aliases: Record<number, string[]> = {
  243744: ["Stanford", "Стэнфорд", "Стэнфорда", "Стэнфорде", "Стенфорд"],
  110404: ["Caltech"],
  110662: ["UCLA"],
  110635: ["UC Berkeley"],
  139755: ["Georgia Tech"],
  211440: ["Carnegie Mellon"],
  190150: ["Columbia University"],
  193900: ["NYU"],
  215062: ["UPenn"],
};

const normalize = (text: string) =>
  " " +
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim() +
  " ";

const index = schools
  .flatMap((school) =>
    [
      school.name,
      new URL(school.website).hostname.replace(/^www\./, ""),
      ...(aliases[school.id] ?? []),
    ].map((name) => ({ school, name: normalize(name) })),
  )
  .sort((a, b) => b.name.length - a.name.length);

// Directory records have completions only. Keep them out of eligibility and model prompts.
export function directoryAnswer(
  question: string,
  language: Language,
  previousId?: number,
): Dialogue | undefined {
  const words = normalize(question);
  const school =
    index.find((entry) => words.includes(entry.name))?.school ??
    (previousId ? schools.find((row) => row.id === previousId) : undefined);
  if (!school) return;
  const subjects = [
    school.computing &&
      label(language, ["computing", "информатика", "информатика"]) +
        " · " +
        school.computing,
    school.engineering &&
      label(language, ["engineering", "инженерия", "инженерия"]) +
        " · " +
        school.engineering,
    school.data &&
      label(language, [
        "data science & analytics",
        "наука о данных и аналитика",
        "деректер ғылымы мен талдау",
      ]) +
        " · " +
        school.data,
  ]
    .filter(Boolean)
    .join(", ");
  return {
    kind: "directory",
    directory: { id: school.id, name: school.name },
    focus: "general",
    message:
      school.name +
      " (" +
      school.city +
      ", " +
      school.state +
      "). " +
      label(language, [
        "Bachelor’s degrees awarded in 2023–24 according to NCES — " +
          subjects +
          ". For current admissions, costs or aid, check the university site. This directory record can’t establish your eligibility.",
        "По данным NCES за 2023–24 год выданы дипломы бакалавра по направлениям — " +
          subjects +
          ". Условия приёма, стоимость и стипендии уточните на сайте вуза. Эти данные не позволяют оценить шансы.",
        "NCES деректері бойынша 2023–24 жылдары берілген бакалавр дипломдары — " +
          subjects +
          ". Қабылдау шарттарын, оқу ақысын және шәкіртақыны оқу орнының сайтынан тексеріңіз. Бұл деректер қабылдау мүмкіндігін бағалауға жеткіліксіз.",
      ]),
    source: school.website,
    emphasizedFields: [],
    suggestions: [],
  };
}

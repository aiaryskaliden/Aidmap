"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ClipboardList,
  FileText,
  MessageCircle,
  Printer,
  Send,
  WandSparkles,
} from "lucide-react";
import { useApp } from "@/components/providers";
import { findUniversity } from "@/data/universities";
import {
  applicationSections,
  draftKey,
  draftProgress,
} from "@/lib/studio/application-draft";
import { applicationGuide } from "@/lib/studio/application-guides";
import type { ApplicationRoute } from "@/lib/studio/application-routes";
import { tr, type Copy } from "@/lib/studio/reviews";
import { answerLanguage } from "@/lib/advisor/language";
import type { AdvisorFrame } from "@/lib/advisor/contracts";
import { MapleRevision } from "./maple-revision";
import css from "./application-editor.module.css";

type Turn = { question: string; answer: string; mode: string; shared: boolean };
export function ApplicationEditor({ route }: { route: ApplicationRoute }) {
  const { state, ready, blocked, update, error } = useApp();
  const language = state.studio?.language ?? "en";
  const t = (...copy: Copy) => tr(language, copy);
  const key = draftKey(route, state);
  const saved = state.saved.flatMap((item) => {
    const school = findUniversity(item.universityId);
    if (!school) return [];
    if (route.id === "ucas" && school.country !== "United Kingdom") return [];
    if (
      route.id === "university-of-california" &&
      !/^University of California[-, ]/.test(school.name)
    )
      return [];
    if (
      route.id === "common-app" &&
      !/common app/i.test(school.applicationPlatform.value ?? "")
    )
      return [];
    return [school.name];
  });
  const sections = applicationSections(route, state, saved);
  const answers = state.applicationDrafts?.[key] ?? {};
  const [index, select] = useState(0);
  const [preview, showPreview] = useState(false);
  const [tool, setTool] = useState(false);
  const [question, ask] = useState("");
  const [consent, allow] = useState(false);
  const [mode, setMode] = useState("");
  const [history, store] = useState<Record<string, Turn[]>>({});
  const [pending, wait] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const section = sections[index];
  const guide = applicationGuide(route.id, section.step, language, section.id)!;
  const turns = history[section.id] ?? [];
  const fields = sections.flatMap((s) => s.fields);
  const total = fields.length;
  const done = fields.filter((f) => answers[f.id]?.trim()).length;
  const missing = draftProgress(section, answers).missing;
  const suggestions = fields.filter(
    (f) => f.suggestion && !answers[f.id]?.trim(),
  );
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/advisor", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => setMode(data.mode))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [pending, index, tool]);
  function save(id: string, value: string) {
    update((s) => ({
      ...s,
      applicationDrafts: {
        ...s.applicationDrafts,
        [key]: { ...s.applicationDrafts?.[key], [id]: value.slice(0, 30000) },
      },
    }));
  }
  function go(i: number) {
    showPreview(false);
    select(i);
    ask("");
    panel.current?.scrollIntoView({ block: "nearest" });
  }
  async function send(input = question) {
    const text = input.trim();
    if (!text || pending) return;
    const id = section.id;
    const shared = mode === "cloud" && consent;
    const prev = turns.at(-1);
    const lang = answerLanguage(text, language);
    const reply = (...copy: Copy) => tr(lang, copy);
    ask("");
    wait(id);
    let source = reply("Guide", "Инструкция", "Нұсқаулық");
    let answer = guide.how;
    try {
      if (/missing|blank|empty|пуст|остал|заполнено|бос қал/i.test(text)) {
        answer = missing.length
          ? missing.map((f) => f.label).join(" · ")
          : reply(
              "All fields here have content.",
              "Все поля раздела заполнены.",
              "Бөлім толтырылды.",
            );
        source = section.title;
      } else if (
        /prefill|fill from|from my profile|из профил|профильден/i.test(text)
      ) {
        setTool(true);
        answer = reply(
          "Check the suggestions in Tools.",
          "Проверьте предложения в инструментах.",
          "Құралдардағы ұсыныстарды тексеріңіз.",
        );
      } else {
        const r = await fetch("/api/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(60000),
          body: JSON.stringify({
            conversation: true,
            question: text,
            language: lang,
            context: {
              kind: "application",
              route: route.id,
              step: section.step,
              section: section.id,
            },
            cloudConsent: shared,
            ...(prev && (mode === "device" || (shared && prev.shared))
              ? {
                  previousQuestion: prev.question.slice(0, 350),
                  previousReply: prev.answer.slice(0, 650),
                }
              : {}),
          }),
        });
        if (!r.ok) throw new Error();
        for (const line of (await r.text()).split("\n").filter(Boolean)) {
          const frame = JSON.parse(line) as AdvisorFrame;
          if (frame.type === "catalogue" && frame.dialogue?.message)
            answer = frame.dialogue.message;
          if (frame.type === "done") {
            if (frame.reply) {
              answer = frame.reply;
              source =
                frame.mode === "device" ? "Maple · Local AI" : "Maple · AI";
            } else if (frame.cloudIssue)
              source = reply(
                "AI unavailable · Guide",
                "ИИ недоступен · Инструкция",
                "ЖИ қолжетімсіз · Нұсқаулық",
              );
          }
        }
      }
    } catch {
      source = reply(
        "Offline guide",
        "Локальная инструкция",
        "Жергілікті нұсқаулық",
      );
      answer = applicationGuide(route.id, section.step, lang, section.id)!.how;
    } finally {
      store((h) => ({
        ...h,
        [id]: [
          ...(h[id] ?? []),
          { question: text, answer, mode: source, shared },
        ].slice(-12),
      }));
      wait("");
    }
  }
  const print = t(
    "Print / Save PDF",
    "Печать / Сохранить PDF",
    "Басып шығару / PDF",
  );
  return (
    <div className={css.layout} ref={panel}>
      <nav
        className={css.nav}
        aria-label={t("Sections", "Разделы", "Бөлімдер")}
      >
        <h2>
          {t("Sections", "Разделы", "Бөлімдер")}{" "}
          <small>
            {done}/{total}
          </small>
        </h2>
        <div className={css.bar}>
          <i style={{ width: (done / total) * 100 + "%" }} />
        </div>
        {sections.map((s, i) => {
          const progress = draftProgress(s, answers);
          return (
            <button
              key={s.id}
              aria-current={!preview && i === index ? "step" : undefined}
              onClick={() => go(i)}
            >
              {s.title}
              <span>
                {progress.missing.length ? (
                  progress.done + "/" + progress.total
                ) : (
                  <Check size={14} />
                )}
              </span>
            </button>
          );
        })}
        <button
          onClick={() => showPreview(true)}
          aria-current={preview ? "step" : undefined}
        >
          <FileText size={16} />
          {t("Preview draft", "Просмотр", "Алдын ала қарау")}
        </button>
      </nav>
      <section className={css.sheet}>
        {preview ? (
          <>
            <h2>
              {route.name} · {t("Draft", "Черновик", "Жоба")}
            </h2>
            <button className={css.primary} onClick={() => window.print()}>
              <Printer size={15} />
              {print}
            </button>
            {sections.map((s, i) => (
              <div className={css.review} key={s.id}>
                <h3>{s.title}</h3>
                {s.fields.map((f) => (
                  <div key={f.id}>
                    <strong>{f.label}</strong>
                    <p>{answers[f.id]?.trim() || "—"}</p>
                  </div>
                ))}
                <button onClick={() => go(i)}>
                  {t("Edit", "Изменить", "Өңдеу")} <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </>
        ) : (
          <>
            <small>
              {route.name} · {index + 1} / {sections.length}
            </small>
            <h2>{section.title}</h2>
            <p>{guide.how}</p>
            <details>
              <summary>
                {t("See an example", "Показать пример", "Мысал")}
              </summary>
              <p>{guide.example}</p>
            </details>
            <fieldset key={section.id} disabled={!ready || blocked}>
              {section.fields.map((f) => {
                const value = answers[f.id] ?? "";
                return (
                  <div key={f.id}>
                    <label>
                      {f.label}
                      {f.multiline ? (
                        <textarea
                          rows={f.revision ? 5 : 3}
                          maxLength={30000}
                          value={value}
                          onChange={(e) => save(f.id, e.target.value)}
                        />
                      ) : (
                        <input
                          type={f.id === "email" ? "email" : "text"}
                          maxLength={500}
                          value={value}
                          onChange={(e) => save(f.id, e.target.value)}
                        />
                      )}
                    </label>
                    {f.multiline && (
                      <small>
                        {value.trim() ? value.trim().split(/\s+/).length : 0}{" "}
                        {t("words", "слов", "сөз")} · {value.length}{" "}
                        {t("characters", "знаков", "таңба")}
                      </small>
                    )}
                    {f.suggestion && !value.trim() && (
                      <button
                        className={css.fill}
                        onClick={() => save(f.id, f.suggestion!)}
                      >
                        <WandSparkles size={14} />
                        {t("Use", "Вставить", "Қолдану")} ·{" "}
                        {f.suggestion.slice(0, 80)}
                        {f.suggestion.length > 80 ? "…" : ""}
                      </button>
                    )}
                    {f.revision === "essay" &&
                    state.studio?.essays.length &&
                    !value.trim() ? (
                      <select
                        aria-label={
                          t(
                            "Insert draft",
                            "Вставить черновик",
                            "Жобаны кірістіру",
                          ) +
                          " · " +
                          f.label
                        }
                        value=""
                        onChange={(e) =>
                          save(
                            f.id,
                            state.studio?.essays.find(
                              (x) => x.id === e.target.value,
                            )?.text ?? "",
                          )
                        }
                      >
                        <option value="">
                          {t("Insert an essay", "Вставить эссе", "Эссені қосу")}
                        </option>
                        {state.studio.essays.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.title}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    {f.revision && value.trim() && (
                      <MapleRevision
                        field={f.revision}
                        text={value}
                        language={language}
                        prompt={route.name + " · " + f.label}
                        onApply={(v) => save(f.id, v)}
                        maxLength={30000}
                      />
                    )}
                  </div>
                );
              })}
            </fieldset>
            <small>
              {error ||
                t(
                  "Draft saved on this device. Submit in the official portal.",
                  "Черновик на этом устройстве. Подавайте на официальном портале.",
                  "Жоба осы құрылғыда. Ресми портал арқылы жіберіңіз.",
                )}
            </small>
            <footer>
              <button disabled={!index} onClick={() => go(index - 1)}>
                <ChevronLeft size={15} />
                {t("Back", "Назад", "Артқа")}
              </button>
              <button
                className={css.primary}
                onClick={() =>
                  index + 1 < sections.length
                    ? go(index + 1)
                    : showPreview(true)
                }
              >
                {index + 1 < sections.length
                  ? t("Next", "Далее", "Келесі")
                  : t("Preview", "Просмотр", "Қарау")}
                <ArrowRight size={15} />
              </button>
            </footer>
          </>
        )}
      </section>
      <aside className={css.side}>
        <header>
          <button aria-pressed={!tool} onClick={() => setTool(false)}>
            <MessageCircle size={16} />
            {t("Chat", "Чат", "Чат")}
          </button>
          <button aria-pressed={tool} onClick={() => setTool(true)}>
            <ClipboardList size={16} />
            {t("Tools", "Инструменты", "Құралдар")}
          </button>
        </header>
        {tool ? (
          <div className={css.tools}>
            <h3>
              {t("From my profile", "Из профиля", "Профильден")} ·{" "}
              {suggestions.length}
            </h3>
            {suggestions.map((f) => (
              <div key={f.id}>
                <strong>{f.label}</strong>
                <p>{f.suggestion}</p>
                <button
                  disabled={!ready || blocked}
                  onClick={() => save(f.id, f.suggestion!)}
                >
                  <Check size={15} />
                  {t("Accept", "Принять", "Қабылдау")}
                </button>
              </div>
            ))}
            <h3>
              {t("Empty fields", "Пустые поля", "Бос өрістер")} · {total - done}
            </h3>
            {sections.map((s, i) => {
              const m = draftProgress(s, answers).missing;
              return m.length ? (
                <button key={s.id} onClick={() => go(i)}>
                  {s.title} · {m.length}
                  <ArrowRight size={14} />
                </button>
              ) : null;
            })}
          </div>
        ) : (
          <>
            <div className={css.thread} ref={chat} aria-live="polite">
              <strong>Maple · {section.title}</strong>
              {!turns.length && (
                <p>
                  {missing.length
                    ? t("Next field", "Следующее поле", "Келесі өріс") +
                      " · " +
                      missing[0].label
                    : t(
                        "Review your answers before moving on.",
                        "Проверьте ответы перед переходом дальше.",
                        "Әрі қарай жауаптарды тексеріңіз.",
                      )}
                </p>
              )}
              {turns.map((turn, i) => (
                <div key={i}>
                  <p className={css.mine}>{turn.question}</p>
                  <small>{turn.mode}</small>
                  <p>{turn.answer}</p>
                </div>
              ))}
              {pending === section.id ? <p>…</p> : null}
            </div>
            <button className={css.quick} onClick={() => setTool(true)}>
              <WandSparkles size={15} />
              {t(
                "Fill from my profile",
                "Заполнить из профиля",
                "Профильден толтыру",
              )}{" "}
              · {suggestions.length}
            </button>
            <button
              className={css.quick}
              onClick={() =>
                void send(
                  t(
                    "Which fields are missing?",
                    "Какие поля пустые?",
                    "Қандай өрістер бос қалды?",
                  ),
                )
              }
            >
              {t(
                "Check empty fields",
                "Что осталось заполнить",
                "Бос өрістерді тексеру",
              )}{" "}
              <ArrowRight size={14} />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              {mode === "cloud" && (
                <label>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => allow(e.target.checked)}
                  />
                  {t(
                    "Share this question and the previous shared turn with cloud AI",
                    "Передать облачному ИИ вопрос и предыдущий переданный обмен",
                    "Сұрақ пен алдыңғы ортақ жауапты бұлттық ЖИ-ге жіберу",
                  )}
                </label>
              )}
              <textarea
                maxLength={700}
                rows={3}
                aria-label={t("Ask Maple", "Спросить Мэйпл", "Мейплден сұрау")}
                placeholder={t(
                  "Ask about this section…",
                  "Спросите об этом разделе…",
                  "Осы бөлім туралы сұраңыз…",
                )}
                value={question}
                onChange={(e) => ask(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    void send();
                  }
                }}
              />
              <footer>
                <small>
                  {mode === "device"
                    ? "Local AI"
                    : mode === "cloud" && consent
                      ? "Cloud AI"
                      : t("Guide", "Инструкция", "Нұсқаулық")}
                </small>
                <button
                  className={css.primary}
                  aria-label={t("Send", "Отправить", "Жіберу")}
                  disabled={!!pending || !question.trim()}
                >
                  <Send size={16} />
                </button>
              </footer>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}

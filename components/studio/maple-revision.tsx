"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Undo2 } from "lucide-react";
import type { Language } from "@/lib/advisor/contracts";
import { tr, type Copy } from "@/lib/studio/reviews";
import styles from "./studio.module.css";

type Edit = { original: string; replacement: string; feedback: string };

export function MapleRevision({
  field,
  text,
  prompt,
  language,
  onApply,
  maxLength,
}: {
  field: "essay" | "activity" | "honor";
  text: string;
  prompt: string;
  language: Language;
  onApply: (text: string) => void;
  maxLength: number;
}) {
  const t = (...copy: Copy) => tr(language, copy);
  const [mode, setMode] = useState<"device" | "cloud">();
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<number>();
  const [proposal, setProposal] = useState<{
    before: string;
    after: string;
    edit: Edit;
    context: string;
  }>();
  const [applied, setApplied] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const context = JSON.stringify([field, language, prompt]);
  const [part, setPart] = useState(0);
  const page = Math.min(part, Math.max(0, Math.ceil(text.length / 1600) - 1));
  const offset = page * 1600;
  const passage = text.slice(offset, offset + 1600);
  useEffect(() => {
    const probe = new AbortController();
    fetch("/api/advisor", { signal: probe.signal })
      .then((response) => response.json())
      .then(({ mode }) => {
        if (mode === "device" || mode === "cloud") setMode(mode);
      })
      .catch(() => {});
    return () => {
      probe.abort();
      controller.current?.abort();
    };
  }, []);
  if (!mode) return null;
  const cloud = mode === "cloud";

  async function suggest() {
    if (busy || (cloud && !consent)) return;
    setBusy(true);
    setError(undefined);
    setApplied(false);
    setProposal(undefined);
    controller.current = new AbortController();
    try {
      const response = await fetch("/api/advisor?mode=revision", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: controller.current.signal,
        body: JSON.stringify({
          field,
          cloudConsent: cloud && consent,
          passage,
          language,
          prompt: prompt.slice(0, 500),
        }),
      });
      if (!response.ok) {
        setError(response.status);
        return;
      }
      const edit: Edit = await response.json();
      const match = passage.indexOf(edit.original);
      if (match < 0) throw new Error();
      const index = offset + match;
      const after =
        text.slice(0, index) +
        edit.replacement +
        text.slice(index + edit.original.length);
      if (after.length > maxLength || after === text) throw new Error();
      setProposal({ before: text, after, edit, context });
    } catch {
      if (!controller.current.signal.aborted) setError(503);
    } finally {
      setBusy(false);
    }
  }
  const current =
    proposal?.context === context &&
    text === (applied ? proposal?.after : proposal?.before);
  return (
    <div className={styles.revision}>
      {cloud && (
        <label className={styles.cloudConsent}>
          <input
            type="checkbox"
            disabled={busy}
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          {t(
            "Share this passage and prompt with Vercel AI Gateway and its model provider for editing. Remove personal details first.",
            "Разрешаю отправить этот фрагмент и задание в Vercel AI Gateway и провайдеру модели для правки. Сначала уберите личные данные.",
            "Мәтін үзіндісі мен тапсырманы өңдеу үшін Vercel AI Gateway мен модель провайдеріне жіберуге келісемін. Жеке деректерді алып тастаңыз.",
          )}
        </label>
      )}
      <div className={styles.inlineActions}>
        {text.length > 1600 && (
          <select
            aria-label={t("Passage", "Фрагмент", "Үзінді")}
            disabled={busy}
            value={page}
            onChange={(event) => {
              setPart(Number(event.target.value));
              setProposal(undefined);
              setError(undefined);
              setConsent(false);
            }}
          >
            {Array.from({ length: Math.ceil(text.length / 1600) }, (_, i) => (
              <option key={i} value={i}>
                {i * 1600 + 1}–{Math.min((i + 1) * 1600, text.length)}
              </option>
            ))}
          </select>
        )}
        <button
          type="button"
          className={styles.secondary}
          disabled={busy || passage.trim().length < 15 || (cloud && !consent)}
          onClick={suggest}
        >
          <MessageCircle size={16} aria-hidden />
          {busy
            ? t("Reading…", "Читаю…", "Оқып жатырмын…")
            : t("Suggest an edit", "Предложить правку", "Түзету ұсыну")}
        </button>
        <small>
          {passage.trim().length < 15
            ? t(
                "Enter at least 15 characters",
                "Введите хотя бы 15 символов",
                "Кемінде 15 таңба енгізіңіз",
              )
            : cloud
              ? "Maple AI · Qwen3 Next 80B"
              : t(
                  "Maple AI · on this device",
                  "Мэйпл · ИИ на этом устройстве",
                  "Мейпл · осы құрылғыдағы ЖИ",
                )}
        </small>
      </div>
      {error && (
        <p role="alert">
          {error === 429
            ? t(
                "AI limit reached. Please try again later.",
                "Лимит ИИ исчерпан. Попробуйте позже.",
                "ЖИ шегіне жеттіңіз. Кейінірек қайталаңыз.",
              )
            : error !== 422
              ? t(
                  "AI unavailable. Your draft is unchanged.",
                  "ИИ недоступен. Черновик сохранён без изменений.",
                  "ЖИ қолжетімсіз. Мәтін өзгеріссіз қалды.",
                )
              : t(
                  "No usable edit. Try a shorter passage.",
                  "Не удалось подобрать правку. Попробуйте более короткий фрагмент.",
                  "Түзету табылмады. Қысқа үзіндімен қайталаңыз.",
                )}
        </p>
      )}
      {current && proposal && (
        <div aria-live="polite">
          {!applied && (
            <>
              <p>{proposal.edit.feedback}</p>
              <p>
                <del>{proposal.edit.original}</del>
              </p>
              <p>
                <ins>{proposal.edit.replacement}</ins>
              </p>
            </>
          )}
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              onApply(applied ? proposal.before : proposal.after);
              setApplied(!applied);
            }}
          >
            {applied ? (
              <>
                <Undo2 size={14} />
                {t("Undo edit", "Отменить правку", "Түзетуді қайтару")}
              </>
            ) : (
              t("Apply to draft", "Применить к черновику", "Жобаға қолдану")
            )}
          </button>
        </div>
      )}
    </div>
  );
}

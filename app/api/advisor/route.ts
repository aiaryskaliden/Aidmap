import { advisorInput, type AdvisorFrame } from "@/lib/advisor/contracts";
import { questionProfile, retrieve } from "@/lib/advisor/catalogue";
import { conversation } from "@/lib/advisor/dialogue";
import {
  deviceReady,
  cloudModel,
  CloudBusy,
  modelReply,
  revisionInput,
  revisePassage,
} from "@/lib/advisor/inference";
import {
  guideForContext,
  inferApplicationTutor,
} from "@/lib/advisor/tutor-context";
import {
  generatePlan,
  generateReply,
  groqProvider,
} from "@/lib/advisor/provider";
import {
  allowedOrigin,
  authorized,
  catalogueLimit,
  cloudToken,
  coolDownGroq,
  demoMode,
  reserveCloud,
  reserveGroq,
} from "@/lib/advisor/quota";

export const runtime = "nodejs";
export const maxDuration = 100;
const noStore = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};
const limit = 6_144;

export async function GET(request: Request) {
  const mode = demoMode(request);
  return Response.json(
    {
      mode: mode === "device" && !(await deviceReady()) ? "catalogue" : mode,
      ...(mode === "cloud" && { model: cloudModel }),
    },
    { headers: noStore },
  );
}

async function readRequest(request: Request, sizeLimit: number) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > sizeLimit) {
        void reader.cancel();
        throw new RangeError();
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const error = (code: string, status: number, headers = {}) =>
    Response.json({ code }, { status, headers: { ...noStore, ...headers } });
  if (!allowedOrigin(request)) return error("origin", 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return error("media", 415);
  const device = demoMode(request) === "device";
  const credential = cloudToken(request);
  const sizeLimit = device || credential ? 12_288 : limit;
  if (Number(request.headers.get("content-length")) > sizeLimit)
    return error("size", 413);
  if (!catalogueLimit(request))
    return error("limit", 429, { "retry-after": "60" });
  let body: unknown;
  try {
    body = await readRequest(request, sizeLimit);
  } catch (err) {
    return err instanceof RangeError
      ? error("size", 413)
      : error("invalid", 400);
  }
  if (new URL(request.url).searchParams.get("mode") === "revision") {
    if (!device && !credential) return error("unavailable", 503);
    const revision = revisionInput.safeParse(body);
    if (!revision.success) return error("invalid", 400);
    if (credential && !revision.data.cloudConsent) return error("consent", 403);
    if (credential && !reserveCloud(request))
      return error("limit", 429, { "retry-after": "60" });
    try {
      const edit = await revisePassage(
        revision.data,
        request.signal,
        credential,
      );
      return edit
        ? Response.json(edit, { headers: noStore })
        : error("unusable", 422);
    } catch (cause) {
      if (cause instanceof CloudBusy)
        return error("limit", 429, { "retry-after": "60" });
      return error("unavailable", 503);
    }
  }
  const parsed = advisorInput.safeParse(body);
  if (!parsed.success) return error("invalid", 400);
  const input = questionProfile({
    ...parsed.data,
    context:
      (parsed.data.conversation
        ? inferApplicationTutor(parsed.data.question)
        : undefined) ?? parsed.data.context,
  });
  if (
    input.context &&
    (!input.conversation || !guideForContext(input.context, input.language))
  )
    return error("invalid", 400);
  const turn = input.conversation ? conversation(input) : undefined;
  const result = turn?.result ?? retrieve(input);
  const cloud = input.cloudConsent ? credential : undefined;
  const enableModel =
    authorized(request, input.demoConsent) &&
    (turn
      ? !["welcome", "thanks", "directory"].includes(turn.dialogue.kind)
      : ["shortlist", "eligibility", "roadmap", "compare"].includes(
          result.intent,
        ) && result.plan.length > 0);
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const signal = AbortSignal.any([abort.signal, request.signal]);
  return new Response(
    new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (frame: AdvisorFrame) =>
          controller.enqueue(encoder.encode(JSON.stringify(frame) + "\n"));
        if (signal.aborted) {
          controller.close();
          return;
        }
        send({
          type: "catalogue",
          result,
          ...(turn && { dialogue: turn.dialogue }),
        });
        let plan = null;
        let reply = null;
        let cloudIssue: "busy" | "unavailable" | "invalid" | undefined;
        if (
          (device || cloud) &&
          turn &&
          !["welcome", "thanks", "directory"].includes(turn.dialogue.kind)
        ) {
          if (cloud && !reserveCloud(request)) cloudIssue = "busy";
          else {
            try {
              const answer = await modelReply(
                input,
                result,
                turn.dialogue,
                signal,
                cloud,
              );
              if (answer && !signal.aborted) {
                send({
                  type: "done",
                  mode: cloud ? "cloud" : "device",
                  ...answer,
                });
                controller.close();
                return;
              }
              if (cloud) cloudIssue = "invalid";
            } catch (cause) {
              if (cloud)
                cloudIssue =
                  cause instanceof CloudBusy ? "busy" : "unavailable";
            }
          }
        }
        if (enableModel && process.env.GROQ_API_KEY) {
          try {
            const options = {
              provider: groqProvider(process.env.GROQ_API_KEY),
              result,
              language: input.language,
              signal,
              reserve: (tokens: number) => reserveGroq(request, tokens),
              cooldown: coolDownGroq,
            };
            if (turn)
              reply = await generateReply({
                ...options,
                input,
                dialogue: turn.dialogue,
              });
            else
              plan = await generatePlan({
                ...options,
                cacheable: !input.profile,
              });
          } catch {
            /* A provider failure leaves the catalogue answer available. */
          }
        }
        if (!abort.signal.aborted) {
          if (!signal.aborted)
            send(
              reply
                ? { type: "done", mode: "groq", reply }
                : plan
                  ? { type: "done", mode: "groq", plan }
                  : { type: "done", mode: "catalogue", cloudIssue },
            );
          controller.close();
        }
      },
      cancel() {
        abort.abort();
      },
    }),
    {
      headers: {
        ...noStore,
        "content-type": "application/x-ndjson; charset=utf-8",
      },
    },
  );
}

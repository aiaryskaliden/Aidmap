import { z } from "zod";
import fees from "@/data/tuition-2026-12.json";
import { currencySchema } from "@/types/domain";

const labels = {
  annual: "Tuition",
  usd: "Tuition in USD",
  example: "Fee example",
  estimate: "Annual estimate",
  fees: "Tuition + fees",
  credit: "Per credit",
  average: "Yearly average",
  semester: "Per semester",
  conditional: "Continuing students",
  reduced: "Reduced rate",
  eea: "EU/EEA only",
  range: "Annual range",
};

const feeSchema = z
  .object({
    kind: z.enum(
      Object.keys(labels) as [keyof typeof labels, ...(keyof typeof labels)[]],
    ),
    currency: currencySchema,
    value: z.number().nonnegative(),
    upper: z.number().positive().optional(),
    checkedAt: z.iso.date(),
    cycle: z.string().min(1),
    note: z.string().min(10),
    ru: z.string().min(10),
    kk: z.string().min(10),
    url: z.url({ protocol: /^https$/ }),
  })
  .refine((f) =>
    f.kind === "range"
      ? f.upper !== undefined && f.upper > f.value
      : f.upper === undefined,
  );

export const feeQuotes = z.record(z.string(), feeSchema).parse(fees);
type Fee = z.infer<typeof feeSchema>;
export const getTuition = (id: string): Fee | undefined =>
  Object.hasOwn(feeQuotes, id) ? feeQuotes[id] : undefined;

// A per-credit price, concession or lower bound is not a yearly budget.
export function annualTuition(fee: Fee) {
  return ["annual", "estimate", "fees", "average"].includes(fee.kind)
    ? fee.value
    : null;
}

export function quoteLabel(fee: Fee) {
  return labels[fee.kind];
}

export function quoteAmount(fee: Fee) {
  const format = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
  return (
    fee.currency +
    " " +
    format.format(fee.value) +
    (fee.upper ? "–" + format.format(fee.upper) : "")
  );
}

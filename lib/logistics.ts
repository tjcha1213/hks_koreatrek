import { z } from "zod";
import { validDate, type Cell } from "./payment-schema";
export const LOGISTICS_COLORS = [
  "Neutral",
  "Red",
  "Blue",
  "Green",
  "Yellow",
  "Purple",
] as const;
export const LOGISTICS_HEADERS = [
  "Update ID",
  "Item ID",
  "Recorded at",
  "Recorded by",
  "Group",
  "Day",
  "Event / location",
  "Task",
  "Owner",
  "Status",
  "Log",
  "Color",
];
export const logisticsSchema = z
  .object({
    scope: z.enum(["Day", "Event", "Location"]),
    date: z.string().refine(validDate, "Choose a valid day."),
    target: z.string().trim().max(200),
    title: z.string().trim().min(1, "Enter a logistics task.").max(300),
    owner: z.string().trim().max(100),
    status: z.enum(["To do", "In progress", "Done"]),
    note: z.string().trim().max(4000),
    color: z.enum(LOGISTICS_COLORS).default("Neutral"),
  })
  .refine(
    (v) => v.scope === "Day" || !!v.target,
    "Enter an event or location.",
  );
export type LogisticsInput = z.infer<typeof logisticsSchema>;
export type LogisticsUpdate = LogisticsInput & {
  updateId: string;
  id: string;
  at: string;
  by: string;
};
export function logisticsRow(p: LogisticsUpdate): Cell[] {
  return [
    p.updateId,
    p.id,
    p.at,
    p.by,
    p.scope,
    p.date,
    p.target,
    p.title,
    p.owner,
    p.status,
    p.note,
    p.color,
  ];
}
export function readLogistics(rows: Cell[][]): LogisticsUpdate[] {
  if (!rows.length) throw new Error("Missing Logistics headers.");
  if (!LOGISTICS_HEADERS.slice(0, 11).every((h, i) => rows[0][i] === h))
    throw new Error("Unexpected Logistics headers.");
  if (rows[0][11] && rows[0][11] !== "Color")
    throw new Error("Logistics column L contains other data.");
  const seen = new Set<string>();
  return rows
    .slice(1)
    .filter((r) => r.some((v) => v != null && v !== ""))
    .flatMap((r) => {
      const s = (i: number) => String(r[i] ?? "");
      const data = logisticsSchema.parse({
        scope: s(4),
        date: s(5),
        target: s(6),
        title: s(7),
        owner: s(8),
        status: s(9),
        note: s(10),
        color: s(11) || "Neutral",
      });
      if (!s(0) || !s(1) || !s(2) || !s(3))
        throw new Error("Incomplete logistics record.");
      if (seen.has(s(0))) return [];
      seen.add(s(0));
      return [{ ...data, updateId: s(0), id: s(1), at: s(2), by: s(3) }];
    });
}
export function currentLogistics(updates: LogisticsUpdate[]) {
  const latest = new Map<string, LogisticsUpdate>();
  for (const update of updates) latest.set(update.id, update);
  return [...latest.values()];
}
export function prepareLogisticsUpdate(
  updates: LogisticsUpdate[],
  input: LogisticsInput,
  id: string,
  updateId: string,
  version: string,
  actor: string,
  at: string,
): LogisticsUpdate | null {
  z.uuid().parse(id);
  z.uuid().parse(updateId);
  const parsed = logisticsSchema.parse(input);
  const retry = updates.find((u) => u.updateId === updateId);
  if (retry) {
    if (
      retry.id !== id ||
      Object.entries(parsed).some(
        ([k, v]) => retry[k as keyof LogisticsInput] !== v,
      )
    )
      throw new Error("Update ID already used.");
    return null;
  }
  const existing = currentLogistics(updates).find((u) => u.id === id);
  if ((existing ? logisticsVersion(existing) : "") !== version)
    throw new Error("This item changed. Refresh and retry.");
  return { ...parsed, id, updateId, at, by: actor };
}

export function logisticsVersion(log: LogisticsUpdate) {
  return JSON.stringify(logisticsRow(log));
}
export function logisticsMutation(
  rows: Cell[][],
  updateId: string,
  version: string,
  input?: LogisticsInput,
) {
  z.uuid().parse(updateId);
  const updates = readLogistics(rows);
  const existing = updates.find((u) => u.updateId === updateId);
  if (!existing) {
    if (!input) return [];
    throw new Error("Log no longer exists.");
  }
  if (logisticsVersion(existing) !== version)
    throw new Error("Log changed. Refresh before editing or deleting.");
  const data = input ? logisticsSchema.parse(input) : null;
  return rows.flatMap((row, index) =>
    index > 0 && row[0] === updateId
      ? [
          {
            range: data
              ? `E${index + 1}:L${index + 1}`
              : `A${index + 1}:L${index + 1}`,
            values: [
              data
                ? logisticsRow({ ...existing, ...data }).slice(4)
                : Array(12).fill(""),
            ],
          },
        ]
      : [],
  );
}

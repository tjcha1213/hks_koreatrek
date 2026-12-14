import { z } from "zod";
// Payment Request: J=request date, K=completion date, L=notes.
export const TEMPLATE_HEADERS = [
  "요청자",
  "수취인 (받는사람)",
  "계좌종류",
  "계좌번호",
  "입금자명 (요청시)",
  "Amount(USD)",
  "Amount(WON)",
  "사유",
  "기한",
  "요청일",
  "완료일",
  "비고",
];
// R:Y leaves the template's M:Q summary area intact.
export const AUDIT_HEADERS = [
  "Record ID",
  "Workflow status",
  "Recorded by",
  "Created at",
  "Completed by",
  "Verified by",
  "Verified at",
  "Receipt / reference",
];
export const TEMPLATE_SOURCE = "Paymet_Log_Template.xlsx · Payment Request!A:L";
export type Cell = string | number | boolean | null;
export function validDate(value: string) {
  const d = new Date(value);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(d.getTime()) &&
    d.toISOString().slice(0, 10) === value
  );
}
const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || validDate(v), "Use a valid date (YYYY-MM-DD).");
const amount = (whole: boolean) =>
  z.preprocess(
    (v) => (v === "" || v == null ? null : v),
    z.coerce
      .number()
      .finite()
      .positive()
      .max(100_000_000)
      .refine(
        (n) =>
          whole
            ? Number.isInteger(n)
            : Math.abs(n * 100 - Math.round(n * 100)) < 0.000001,
        whole
          ? "KRW must be a whole number."
          : "USD allows at most two decimal places.",
      )
      .nullable(),
  );
export const paymentSchema = z
  .object({
    requester: z.string().trim().min(1, "Requester is required.").max(100),
    recipient: z.string().trim().min(1, "Recipient is required.").max(100),
    accountType: z
      .string()
      .trim()
      .min(1, "Bank or payment type is required.")
      .max(100),
    accountNumber: z
      .string()
      .trim()
      .min(1, "Account number or payment identifier is required.")
      .max(150),
    depositorName: z.string().trim().max(100),
    amountUSD: amount(false),
    amountKRW: amount(true),
    purpose: z.string().trim().min(1, "Payment purpose is required.").max(500),
    dueDate: optionalDate,
    requestedOn: optionalDate.default(""),
    notes: z.string().trim().max(2000),
    reference: z.string().trim().max(500),
  })
  .refine((v) => v.amountUSD !== null || v.amountKRW !== null, {
    message: "Enter a USD or KRW amount.",
    path: ["amountUSD"],
  });
export type PaymentInput = z.infer<typeof paymentSchema>;
export type PaymentStatus = "Requested" | "Completed" | "Verified";
export type Payment = PaymentInput & {
  id: string;
  status: PaymentStatus;
  completedOn: string;
  recordedBy: string;
  createdAt: string;
  completedBy: string;
  verifiedBy: string;
  verifiedAt: string;
  rowNumber?: number;
};
const text = (v: Cell | undefined) => (v == null ? "" : String(v));
export function sheetDate(v: Cell | undefined) {
  if (typeof v === "number") {
    return new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000)
      .toISOString()
      .slice(0, 10);
  }
  const s = text(v).trim();
  return s === "-" ? "" : s;
}
export function isExampleRow(row: Cell[]) {
  return /^\s*\(예시\)/.test(text(row[0]));
}
export function isRequestRow(row: Cell[]) {
  return (
    !isExampleRow(row) &&
    // Amount-only rows are template currency labels or totals, not requests.
    [0, 1, 7, 17].some(
      (i) => row[i] !== undefined && row[i] !== null && row[i] !== "",
    )
  );
}
export function paymentToRow(p: Payment): Cell[] {
  return [
    p.requester,
    p.recipient,
    p.accountType,
    p.accountNumber,
    p.depositorName,
    p.amountUSD ?? "",
    p.amountKRW ?? "",
    p.purpose,
    p.dueDate,
    p.requestedOn,
    p.completedOn,
    p.notes,
    "",
    "",
    "",
    "",
    "",
    p.id,
    p.status,
    p.recordedBy,
    p.createdAt,
    p.completedBy,
    p.verifiedBy,
    p.verifiedAt,
    p.reference,
  ];
}
export function rowToPayment(row: Cell[], rowNumber: number): Payment {
  const input = paymentSchema.safeParse({
    requester: text(row[0]),
    recipient: text(row[1]),
    accountType: text(row[2]),
    accountNumber: text(row[3]),
    depositorName: text(row[4]),
    amountUSD: row[5],
    amountKRW: row[6],
    purpose: text(row[7]),
    dueDate: sheetDate(row[8]),
    requestedOn: sheetDate(row[9]),
    notes: text(row[11]),
    reference: text(row[24]),
  });
  if (!input.success)
    throw new Error(
      `Payment Request row ${rowNumber}: ${input.error.issues[0].message}`,
    );
  const completedOn = sheetDate(row[10]);
  if (completedOn && !validDate(completedOn))
    throw new Error(`Invalid completion date on row ${rowNumber}.`);
  const rawStatus = text(row[18]);
  if (rawStatus && !["Requested", "Completed", "Verified"].includes(rawStatus))
    throw new Error(`Invalid workflow status on row ${rowNumber}.`);
  const status = (rawStatus ||
    (completedOn || text(row[11]).trim() === "완료"
      ? "Completed"
      : "Requested")) as PaymentStatus;
  if (status === "Verified" && (!completedOn || !row[22] || !row[23]))
    throw new Error(
      `Verified row ${rowNumber} is missing verification details.`,
    );
  return {
    ...input.data,
    id: text(row[17]),
    status,
    completedOn,
    recordedBy: text(row[19]),
    createdAt: text(row[20]),
    completedBy: text(row[21]),
    verifiedBy: text(row[22]),
    verifiedAt: text(row[23]),
    rowNumber,
  };
}
export function summarizePayments(payments: Payment[]) {
  const sum = (items: Payment[]) => ({
    usd:
      Math.round(items.reduce((n, p) => n + (p.amountUSD ?? 0), 0) * 100) / 100,
    krw: items.reduce((n, p) => n + (p.amountKRW ?? 0), 0),
  });
  return {
    all: sum(payments),
    requested: sum(payments.filter((p) => p.status === "Requested")),
    completed: sum(payments.filter((p) => p.status !== "Requested")),
    verified: sum(payments.filter((p) => p.status === "Verified")),
  };
}

export function paymentVersion(payment: Payment) {
  const { rowNumber, ...record } = payment;
  return JSON.stringify(record);
}

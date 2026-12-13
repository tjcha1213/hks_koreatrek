import { z } from "zod";
export const paymentSchema = z
  .object({
    participant: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(254),
    amount: z.coerce
      .number()
      .positive()
      .max(100000000)
      .refine(
        (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.00001,
        "Use at most two decimal places",
      ),
    currency: z.enum(["USD", "KRW"]),
    paidOn: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((v) => {
        const d = new Date(v);
        return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
      }, "Invalid date"),
    method: z.enum(["Bank transfer", "Venmo", "Zelle", "Cash", "Other"]),
    reference: z.string().trim().max(200),
    notes: z.string().trim().max(1000),
  })
  .refine((v) => v.currency !== "KRW" || Number.isInteger(v.amount), {
    message: "KRW must be a whole number",
    path: ["amount"],
  });
export type PaymentInput = z.infer<typeof paymentSchema>;
export type Payment = PaymentInput & {
  id: string;
  status: "Pending" | "Verified";
  recordedBy: string;
  createdAt: string;
  verifiedBy: string;
  verifiedAt: string;
};
export const HEADERS = [
  "ID",
  "Participant",
  "Email",
  "Amount",
  "Currency",
  "Paid on",
  "Method",
  "Reference",
  "Notes",
  "Status",
  "Recorded by",
  "Created at",
  "Verified by",
  "Verified at",
];
export function paymentToRow(p: Payment): (string | number)[] {
  return [
    p.id,
    p.participant,
    p.email,
    p.amount,
    p.currency,
    p.paidOn,
    p.method,
    p.reference,
    p.notes,
    p.status,
    p.recordedBy,
    p.createdAt,
    p.verifiedBy,
    p.verifiedAt,
  ];
}
export function rowToPayment(r: string[]): Payment {
  return {
    id: r[0],
    participant: r[1],
    email: r[2],
    amount: Number(r[3]),
    currency: r[4] as Payment["currency"],
    paidOn: r[5],
    method: r[6] as Payment["method"],
    reference: r[7] || "",
    notes: r[8] || "",
    status: r[9] as Payment["status"],
    recordedBy: r[10],
    createdAt: r[11],
    verifiedBy: r[12] || "",
    verifiedAt: r[13] || "",
  };
}

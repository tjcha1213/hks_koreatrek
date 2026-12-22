import { paymentRowWrites } from "./payment-placement";
import {
  AUDIT_HEADERS,
  TEMPLATE_HEADERS,
  isRequestRow,
  paymentSchema,
  paymentVersion,
  paymentToRow,
  rowToPayment,
  validDate,
  type Cell,
  type PaymentInput,
  type Payment,
} from "./payment-schema";
export type CellWrite = { range: string; values: Cell[][] };
export type SheetTransport = {
  read: () => Promise<Cell[][]>;
  append: (row: Cell[]) => Promise<void | boolean>;
  write: (updates: CellWrite[]) => Promise<void>;
};
export function createPaymentStore(
  transport: SheetTransport,
  actor: string,
  now = () => new Date().toISOString(),
) {
  async function inspect() {
    const rows = await transport.read();
    if (!TEMPLATE_HEADERS.every((h, i) => rows[0]?.[i] === h))
      throw new Error(
        "Expected the Payment Request template headers in A1:L1.",
      );
    const audit = rows[0]?.slice(17, 25) || [];
    const trackingInitialized = AUDIT_HEADERS.every((h, i) => audit[i] === h);
    if (!trackingInitialized && audit.some((v) => v !== "" && v != null))
      throw new Error(
        "R:Y contains other data. Use a dedicated copy of the template.",
      );
    const payments: Payment[] = [];
    const invalidRows: number[] = [];
    for (const [index, row] of rows.slice(1).entries()) {
      if (!isRequestRow(row)) continue;
      try {
        payments.push(rowToPayment(row, index + 2));
      } catch {
        invalidRows.push(index + 2);
      }
    }
    const ids = payments.map((p) => p.id).filter(Boolean);
    if (new Set(ids).size !== ids.length)
      throw new Error(
        "Duplicate record IDs found. Resolve them before continuing.",
      );
    return {
      payments,
      invalidRows,
      trackingInitialized,
      ready:
        trackingInitialized &&
        invalidRows.length === 0 &&
        payments.every((p) => p.id),
    };
  }
  async function requireReady() {
    const s = await inspect();
    if (s.invalidRows.length)
      throw new Error(
        `Fix invalid payment rows before saving: ${s.invalidRows.join(", ")}.`,
      );
    if (!s.ready) throw new Error("Initialize the template before saving.");
    return s;
  }
  return {
    inspect,
    async initialize() {
      const s = await inspect();
      if (s.invalidRows.length)
        throw new Error(
          `Fix invalid payment rows before initializing: ${s.invalidRows.join(", ")}.`,
        );
      const stamp = now();
      const updates: CellWrite[] = [
        { range: "R1:Y1", values: [AUDIT_HEADERS] },
      ];
      for (const p of s.payments)
        if (!p.id)
          updates.push({
            range: `R${p.rowNumber}:Y${p.rowNumber}`,
            values: [
              [
                crypto.randomUUID(),
                p.status,
                `Imported by ${actor}`,
                stamp,
                "",
                "",
                "",
                p.reference,
              ],
            ],
          });
      await transport.write(updates);
    },
    async create(input: PaymentInput, id: string, completedOn = "") {
      if (completedOn && !validDate(completedOn))
        throw new Error("Invalid completion date.");
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          id,
        )
      )
        throw new Error("Invalid request ID.");
      const parsed = paymentSchema.parse(input);
      const s = await requireReady();
      const existing = s.payments.find((p) => p.id === id);
      if (existing) {
        if (
          existing.completedOn !== completedOn ||
          Object.entries(parsed).some(
            ([key, value]) => existing[key as keyof PaymentInput] !== value,
          )
        )
          throw new Error(
            "This request ID was already saved with different details.",
          );
        return false;
      } // A confirmed retry does not append a second row.
      const appended = await transport.append(
        paymentToRow({
          ...parsed,
          id,
          status: completedOn ? "Completed" : "Requested",
          completedOn,
          recordedBy: actor,
          createdAt: now(),
          completedBy: completedOn ? actor : "",
          verifiedBy: "",
          verifiedAt: "",
        }),
      );
      return appended !== false;
    },
    async edit(
      id: string,
      version: string,
      input: PaymentInput,
      completedOn?: string,
    ) {
      const parsed = paymentSchema.parse(input);
      if (completedOn && !validDate(completedOn))
        throw new Error("Invalid completion date.");
      const s = await requireReady();
      const p = s.payments.find((p) => p.id === id);
      if (!p || paymentVersion(p) !== version)
        throw new Error("Payment changed. Refresh before editing.");
      completedOn ??= p.completedOn;
      const updated: Payment = {
        ...p,
        ...parsed,
        completedOn,
        status: completedOn ? "Completed" : "Requested",
        completedBy: completedOn
          ? completedOn === p.completedOn
            ? p.completedBy
            : actor
          : "",
      };
      await transport.write(
        paymentRowWrites(p.rowNumber!, paymentToRow(updated)),
      );
    },
    async remove(id: string, version: string) {
      const s = await requireReady();
      const p = s.payments.find((p) => p.id === id);
      if (!p) return;
      if (paymentVersion(p) !== version)
        throw new Error("Payment changed. Refresh before deleting.");
      // Clear only the payment cells; preserve summary formulas and other rows.
      await transport.write(paymentRowWrites(p.rowNumber!, []));
    },
    async complete(id: string, date: string, reference: string) {
      if (!validDate(date))
        throw new Error("A valid completion date is required.");
      if (reference.length > 500) throw new Error("Reference is too long.");
      const s = await requireReady();
      const p = s.payments.find((p) => p.id === id);
      if (!p) throw new Error("Request not found.");
      if (p.status === "Completed" && p.completedOn) return;
      await transport.write([
        { range: `K${p.rowNumber}`, values: [[date]] },
        { range: `S${p.rowNumber}`, values: [["Completed"]] },
        { range: `V${p.rowNumber}`, values: [[actor]] },
        { range: `Y${p.rowNumber}`, values: [[reference]] },
      ]);
    },
    async reopen(id: string, version: string) {
      const s = await requireReady();
      const p = s.payments.find((p) => p.id === id);
      if (!p || paymentVersion(p) !== version)
        throw new Error("Payment changed. Refresh before updating.");
      if (p.status === "Requested" && !p.completedOn) return;
      await transport.write([
        { range: `K${p.rowNumber}`, values: [[""]] },
        { range: `S${p.rowNumber}`, values: [["Requested"]] },
        { range: `V${p.rowNumber}`, values: [[""]] },
      ]);
    },
  };
}

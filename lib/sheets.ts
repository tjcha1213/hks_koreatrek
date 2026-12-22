import { mergeWebsitePayment, resolveWebsitePayment } from "./payment-privacy";
import { paymentVersion } from "./payment-schema";
import { isRequestRow, rowToPayment } from "./payment-schema";
import { TEMPLATE_HEADERS } from "./payment-schema";
const isCurrentPaymentLayout = (header: Cell[] = []) =>
  TEMPLATE_HEADERS.every((value, i) => header[i] === value);
import { koreaDate } from "./payment-dashboard";
import { GoogleAuth } from "google-auth-library";
import { requireOrganizer } from "./organizer";
import { createPaymentStore, type CellWrite } from "./payment-store";
import type { Cell, PaymentInput } from "./payment-schema";
import {
  firstAvailablePaymentRow,
  paymentRowWrites,
  withPaymentWriteLock,
} from "./payment-placement";
export function sheetsConfigured() {
  return !!(
    process.env.GOOGLE_SHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );
}
const tabName = () => process.env.GOOGLE_SHEET_TAB || "Payment Request";
const quotedTab = () => `'${tabName().replaceAll("'", "''")}'`;
export async function sheetRequest<T>(
  path: string,
  method: "GET" | "POST" = "GET",
  data?: unknown,
): Promise<T> {
  if (!sheetsConfigured()) throw new Error("Google Sheets is not configured.");
  const auth = new GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const client = await auth.getClient();
  return (
    await client.request<T>({
      url: `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}${path}`,
      method,
      data,
    })
  ).data;
}
async function store() {
  const actor = await requireOrganizer();
  return createPaymentStore(
    {
      async read() {
        const result = await sheetRequest<{ values?: Cell[][] }>(
          `/values/${encodeURIComponent(quotedTab() + "!A:Y")}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`,
        );
        return result.values || [];
      },
      async append(row: Cell[]) {
        return withPaymentWriteLock(
          `${process.env.GOOGLE_SHEET_ID}:${tabName()}`,
          async () => {
            // Read formulas too so an apparently blank formula cell is not reused.
            const rows =
              (
                await sheetRequest<{ values?: Cell[][] }>(
                  `/values/${encodeURIComponent(quotedTab() + "!A:Y")}?valueRenderOption=FORMULA`,
                )
              ).values || [];
            if (!isCurrentPaymentLayout(rows[0]))
              throw new Error(
                "Payment layout upgrade in progress. Please refresh shortly.",
              );
            const existing = rows.find((r) => r[17] === row[17]);
            if (existing) {
              if (
                [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 24].some(
                  (i) => String(existing[i] ?? "") !== String(row[i] ?? ""),
                )
              )
                throw new Error(
                  "Request ID already saved with different data.",
                );
              return false;
            }
            const rowNumber = firstAvailablePaymentRow(rows);
            await sheetRequest("/values:batchUpdate", "POST", {
              valueInputOption: "RAW",
              data: paymentRowWrites(rowNumber, row).map((u) => ({
                ...u,
                range: `${quotedTab()}!${u.range}`,
              })),
            });
            return true;
          },
        );
      },
      async write(updates: CellWrite[]) {
        const headers = await sheetRequest<{ values?: Cell[][] }>(
          `/values/${encodeURIComponent(quotedTab() + "!A1:L1")}`,
        );
        if (!isCurrentPaymentLayout(headers.values?.[0]))
          throw new Error(
            "Payment layout upgrade in progress. Please refresh shortly.",
          );
        await sheetRequest("/values:batchUpdate", "POST", {
          valueInputOption: "RAW",
          data: updates.map((u) => ({
            ...u,
            range: `${quotedTab()}!${u.range}`,
          })),
        });
      },
    },
    actor,
  );
}
export async function getPaymentLog() {
  return (await store()).inspect();
}

async function maintenancePaymentRows() {
  const result = await sheetRequest<{ values?: Cell[][] }>(
    `/values/${encodeURIComponent(quotedTab() + "!A:Y")}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`,
  );
  return result.values || [];
}

const present = (value: Cell | undefined) =>
  value !== "" && value !== null && value !== undefined;

export async function movePaymentRow14To11() {
  const rows = await maintenancePaymentRows();
  if (!isCurrentPaymentLayout(rows[0]))
    throw new Error("Payment layout changed. No rows were moved.");
  const source = rows[13] || [];
  const destination = rows[10] || [];
  const recordColumns = [
    ...Array.from({ length: 12 }, (_, index) => index),
    ...Array.from({ length: 8 }, (_, index) => index + 17),
  ];
  if (recordColumns.some((index) => present(destination[index])))
    throw new Error("Row 11 is no longer empty. No rows were moved.");
  if (!isRequestRow(source))
    throw new Error("Row 14 is no longer a payment row. No rows were moved.");
  const sourcePayment = rowToPayment(source, 14);
  const values = (start: number, length: number) =>
    Array.from({ length }, (_, index) => source[start + index] ?? "");
  await sheetRequest("/values:batchUpdate", "POST", {
    valueInputOption: "RAW",
    data: [
      {
        range: `${quotedTab()}!A11:L11`,
        values: [values(0, 12)],
      },
      {
        range: `${quotedTab()}!R11:Y11`,
        values: [values(17, 8)],
      },
      {
        range: `${quotedTab()}!A14:L14`,
        values: [Array(12).fill("")],
      },
      {
        range: `${quotedTab()}!R14:Y14`,
        values: [Array(8).fill("")],
      },
    ],
  });
  const updatedRows = await maintenancePaymentRows();
  const movedPayment = rowToPayment(updatedRows[10] || [], 11);
  const sourceCleared = recordColumns.every(
    (index) => !present((updatedRows[13] || [])[index]),
  );
  if (movedPayment.id !== sourcePayment.id || !sourceCleared)
    throw new Error("The row move could not be verified.");
  return {
    movedFrom: 14,
    movedTo: 11,
    destinationVerified: true,
    sourceCleared: true,
  };
}
export async function initializePaymentLog() {
  return (await store()).initialize();
}
export async function appendPayment(
  input: PaymentInput,
  id: string,
  completedOn = "",
) {
  return (await store()).create(input, id, completedOn);
}
export async function completePayment(
  id: string,
  date: string,
  reference: string,
) {
  return (await store()).complete(id, date, reference);
}
export async function editPayment(
  id: string,
  version: string,
  input: Record<string, unknown>,
  changed: string[],
) {
  const paymentStore = await store();
  return withPaymentWriteLock(
    `${process.env.GOOGLE_SHEET_ID}:${tabName()}`,
    async () => {
      const payment = resolveWebsitePayment(
        (await paymentStore.inspect()).payments,
        id,
        version,
      );
      return paymentStore.edit(
        id,
        paymentVersion(payment),
        mergeWebsitePayment(payment, input, changed),
      );
    },
  );
}
export async function deletePayment(id: string, version: string) {
  const paymentStore = await store();
  return withPaymentWriteLock(
    `${process.env.GOOGLE_SHEET_ID}:${tabName()}`,
    async () => {
      const payment = resolveWebsitePayment(
        (await paymentStore.inspect()).payments,
        id,
        version,
      );
      return paymentStore.remove(id, paymentVersion(payment));
    },
  );
}

export async function completePaymentToday(id: string) {
  const paymentStore = await store();
  return withPaymentWriteLock(
    `${process.env.GOOGLE_SHEET_ID}:${tabName()}`,
    async () => {
      const payment = (await paymentStore.inspect()).payments.find(
        (p) => p.id === id,
      );
      if (!payment) throw new Error("Payment not found.");
      if (payment.status === "Completed" && payment.completedOn) return;
      return paymentStore.complete(
        id,
        koreaDate(new Date()),
        payment.reference,
      );
    },
  );
}

export async function reopenPayment(id: string, version: string) {
  const paymentStore = await store();
  return withPaymentWriteLock(
    `${process.env.GOOGLE_SHEET_ID}:${tabName()}`,
    async () => {
      const payment = resolveWebsitePayment(
        (await paymentStore.inspect()).payments,
        id,
        version,
      );
      return paymentStore.reopen(id, paymentVersion(payment));
    },
  );
}

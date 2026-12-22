import { mergeWebsitePayment, resolveWebsitePayment } from "./payment-privacy";
import { isRequestRow, paymentVersion, rowToPayment } from "./payment-schema";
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

export async function moveRow14AmountToKrw() {
  const rows = await maintenancePaymentRows();
  if (!isCurrentPaymentLayout(rows[0]))
    throw new Error("Payment layout changed. No cells were updated.");
  const row14 = rows[13] || [];
  const usdPresent = row14[5] !== "" && row14[5] != null;
  const krwPresent = row14[6] !== "" && row14[6] != null;
  if (usdPresent && !krwPresent)
    await sheetRequest("/values:batchUpdate", "POST", {
      valueInputOption: "RAW",
      data: [
        {
          range: `${quotedTab()}!F14:G14`,
          values: [["", row14[5]]],
        },
      ],
    });
  else if (usdPresent || !krwPresent)
    throw new Error("Row 14 amounts changed. No cells were updated.");

  const updatedRows = await maintenancePaymentRows();
  const invalidRows: number[] = [];
  const rowsWithBothAmounts: number[] = [];
  for (const [index, row] of updatedRows.slice(1).entries()) {
    if (!isRequestRow(row)) continue;
    if (row[5] !== "" && row[5] != null && row[6] !== "" && row[6] != null)
      rowsWithBothAmounts.push(index + 2);
    try {
      rowToPayment(row, index + 2);
    } catch {
      invalidRows.push(index + 2);
    }
  }
  const updatedRow14 = updatedRows[13] || [];
  return {
    movedRows: [14],
    row14UsdPresent: updatedRow14[5] !== "" && updatedRow14[5] != null,
    row14KrwPresent: updatedRow14[6] !== "" && updatedRow14[6] != null,
    invalidRows,
    rowsWithBothAmounts,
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

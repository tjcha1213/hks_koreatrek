import { mergeWebsitePayment, resolveWebsitePayment } from "./payment-privacy";
import { isRequestRow, rowToPayment, paymentVersion } from "./payment-schema";
import { TEMPLATE_HEADERS } from "./payment-schema";
const isCurrentPaymentLayout = (header: Cell[] = []) =>
  TEMPLATE_HEADERS.every((value, i) => header[i] === value);
import { koreaDate } from "./payment-dashboard";
import { GoogleAuth } from "google-auth-library";
import { requireOrganizer } from "./organizer";
import { createPaymentStore, type CellWrite } from "./payment-store";
import type { Cell, PaymentInput } from "./payment-schema";
import { paymentLoadDiagnostic } from "./payment-diagnostics";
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

async function paymentMaintenanceRows() {
  const result = await sheetRequest<{ values?: Cell[][] }>(
    `/values/${encodeURIComponent(quotedTab() + "!A:Y")}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`,
  );
  return result.values || [];
}

export async function diagnoseInvalidPaymentRows() {
  const rows = await paymentMaintenanceRows();
  const invalidRows: ReturnType<typeof paymentLoadDiagnostic>[] = [];
  const rowsWithBothAmounts: number[] = [];
  for (const [index, row] of rows.slice(1).entries()) {
    if (!isRequestRow(row)) continue;
    if (row[5] !== "" && row[5] != null && row[6] !== "" && row[6] != null)
      rowsWithBothAmounts.push(index + 2);
    try {
      rowToPayment(row, index + 2);
    } catch (error) {
      invalidRows.push(paymentLoadDiagnostic(error));
    }
  }
  return { invalidRows, rowsWithBothAmounts };
}

export async function fillMissingPaymentAccountTypes() {
  const rows = await paymentMaintenanceRows();
  if (!isCurrentPaymentLayout(rows[0]))
    throw new Error("Payment layout changed. No rows were updated.");
  const rowNumbers: number[] = [];
  for (const [index, row] of rows.slice(1).entries()) {
    if (!isRequestRow(row) || (row[2] !== "" && row[2] != null)) continue;
    try {
      rowToPayment(row, index + 2);
    } catch (error) {
      if (paymentLoadDiagnostic(error).issue === "account_type_missing")
        rowNumbers.push(index + 2);
    }
  }
  if (rowNumbers.length)
    await sheetRequest("/values:batchUpdate", "POST", {
      valueInputOption: "RAW",
      data: rowNumbers.map((rowNumber) => ({
        range: `${quotedTab()}!C${rowNumber}`,
        values: [["?"]],
      })),
    });
  return { updatedRows: rowNumbers, ...(await diagnoseInvalidPaymentRows()) };
}

export async function applyConfirmedPaymentRepairs() {
  const rows = await paymentMaintenanceRows();
  if (!isCurrentPaymentLayout(rows[0]))
    throw new Error("Payment layout changed. No rows were updated.");
  for (const rowNumber of [10, 11, 14]) {
    const row = rows[rowNumber - 1] || [];
    if (row[3] !== "" && row[3] != null)
      throw new Error(
        `Row ${rowNumber} account number changed. No rows were updated.`,
      );
  }
  const row10 = rows[9] || [];
  if (
    row10[5] === "" ||
    row10[5] == null ||
    row10[6] === "" ||
    row10[6] == null
  )
    throw new Error("Row 10 amounts changed. No rows were updated.");
  await sheetRequest("/values:batchUpdate", "POST", {
    valueInputOption: "RAW",
    data: [
      ...[10, 11, 14].map((rowNumber) => ({
        range: `${quotedTab()}!D${rowNumber}`,
        values: [["?"]],
      })),
      { range: `${quotedTab()}!F10`, values: [[""]] },
    ],
  });
  return {
    updatedAccountNumberRows: [10, 11, 14],
    clearedUsdRows: [10],
    ...(await diagnoseInvalidPaymentRows()),
  };
}

export async function removeAmountlessPaymentRow11() {
  const rows = await paymentMaintenanceRows();
  if (!isCurrentPaymentLayout(rows[0]))
    throw new Error("Payment layout changed. No rows were updated.");
  const row = rows[10] || [];
  let diagnostic: ReturnType<typeof paymentLoadDiagnostic> | undefined;
  try {
    rowToPayment(row, 11);
  } catch (error) {
    diagnostic = paymentLoadDiagnostic(error);
  }
  if (
    !isRequestRow(row) ||
    diagnostic?.code !== "invalid_payment_row" ||
    diagnostic.issue !== "amount_missing"
  )
    throw new Error("Row 11 changed. No rows were removed.");
  await sheetRequest("/values:batchUpdate", "POST", {
    valueInputOption: "RAW",
    data: paymentRowWrites(11, []).map((update) => ({
      ...update,
      range: `${quotedTab()}!${update.range}`,
    })),
  });
  return { removedRows: [11], ...(await diagnoseInvalidPaymentRows()) };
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

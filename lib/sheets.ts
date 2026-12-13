import { GoogleAuth } from "google-auth-library";
import { requireOrganizer } from "./organizer";
import { createPaymentStore, type CellWrite } from "./payment-store";
import type { Cell, PaymentInput } from "./payment-schema";
export function sheetsConfigured() {
  return !!(
    process.env.GOOGLE_SHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );
}
const tabName = () => process.env.GOOGLE_SHEET_TAB || "Payment Request";
const quotedTab = () => `'${tabName().replaceAll("'", "''")}'`;
async function request<T>(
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
        return (
          (
            await request<{ values?: Cell[][] }>(
              `/values/${encodeURIComponent(quotedTab() + "!A:Y")}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`,
            )
          ).values || []
        );
      },
      async append(row: Cell[]) {
        const metadata = await request<{
          sheets: { properties: { sheetId: number; title: string } }[];
        }>(`?fields=sheets.properties(sheetId,title)`);
        const sheet = metadata.sheets.find(
          (s) => s.properties.title === tabName(),
        );
        if (!sheet) throw new Error("Payment Request tab not found.");
        // appendCells appends after existing content, including the template summary.
        // Explicit stringValue preserves account IDs and prevents formula execution.
        await request(":batchUpdate", "POST", {
          requests: [
            {
              appendCells: {
                sheetId: sheet.properties.sheetId,
                rows: [
                  {
                    values: row.map((v) => ({
                      userEnteredValue:
                        typeof v === "number"
                          ? { numberValue: v }
                          : { stringValue: String(v ?? "") },
                    })),
                  },
                ],
                fields: "userEnteredValue",
              },
            },
          ],
        });
      },
      async write(updates: CellWrite[]) {
        await request("/values:batchUpdate", "POST", {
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
export async function initializePaymentLog() {
  return (await store()).initialize();
}
export async function appendPayment(input: PaymentInput, id: string) {
  return (await store()).create(input, id);
}
export async function completePayment(
  id: string,
  date: string,
  reference: string,
) {
  return (await store()).complete(id, date, reference);
}
export async function verifyPayment(id: string) {
  return (await store()).verify(id);
}

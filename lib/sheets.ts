import { GoogleAuth } from "google-auth-library";
import { requireOrganizer } from "./organizer";
import {
  HEADERS,
  paymentToRow,
  rowToPayment,
  type PaymentInput,
} from "./payment-schema";
export function sheetsConfigured() {
  return !!(
    process.env.GOOGLE_SHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );
}
const range = () =>
  `'${(process.env.GOOGLE_SHEET_TAB || "Payments").replaceAll("'", "''")}'`;
async function request(
  path: string,
  method: "GET" | "POST" | "PUT" = "GET",
  data?: unknown,
) {
  if (!sheetsConfigured()) throw new Error("Google Sheets is not configured.");
  const auth = new GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const client = await auth.getClient();
  const result = await client.request<{ values?: string[][] }>({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}/${path}`,
    method,
    data,
  });
  return result.data;
}
async function readRows() {
  const result = await request(
    `values/${encodeURIComponent(range() + "!A:N")}`,
  );
  const rows = result.values || [];
  if (!HEADERS.every((h, i) => rows[0]?.[i] === h))
    throw new Error(
      "Payment sheet headers do not match. Follow the setup guide.",
    );
  return rows;
}
export async function getPayments() {
  await requireOrganizer();
  return (await readRows())
    .slice(1)
    .filter((r) => r[0])
    .map(rowToPayment)
    .reverse();
}
export async function appendPayment(input: PaymentInput) {
  const email = await requireOrganizer();
  await readRows();
  const payment = {
    ...input,
    id: crypto.randomUUID(),
    status: "Pending" as const,
    recordedBy: email,
    createdAt: new Date().toISOString(),
    verifiedBy: "",
    verifiedAt: "",
  };
  await request(
    `values/${encodeURIComponent(range() + "!A:N")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    "POST",
    { values: [paymentToRow(payment)] },
  );
}
export async function verifyPayment(id: string) {
  const email = await requireOrganizer();
  const rows = await readRows();
  const index = rows.findIndex((r, i) => i > 0 && r[0] === id);
  if (index < 1) throw new Error("Payment not found.");
  if (rows[index][9] === "Verified") return;
  // The data tab must remain append-only and unsorted; use a filter view for analysis.
  await request("values:batchUpdate", "POST", {
    valueInputOption: "RAW",
    data: [
      { range: `${range()}!J${index + 1}`, values: [["Verified"]] },
      {
        range: `${range()}!M${index + 1}:N${index + 1}`,
        values: [[email, new Date().toISOString()]],
      },
    ],
  });
}

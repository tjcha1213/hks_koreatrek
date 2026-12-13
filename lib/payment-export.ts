import {
  AUDIT_HEADERS,
  TEMPLATE_HEADERS,
  paymentToRow,
  type Cell,
  type Payment,
} from "./payment-schema";
// Quote every cell. Prefix text that spreadsheet programs could execute as a
// formula; force account identifiers to text to retain leading zeros in Excel.
export function csvCell(value: Cell, forceText = false): string {
  let text = value == null ? "" : String(value);
  if (
    text &&
    (forceText ||
      (typeof value === "string" && /^[\s\uFEFF]*[=+@-]/u.test(text)) ||
      (typeof value === "string" && /^[\t\r\n]/.test(text)))
  )
    text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function exportPaymentCsv(payments: Payment[]): string {
  const headers = [...TEMPLATE_HEADERS, ...AUDIT_HEADERS];
  const rows = payments.map((p) => {
    const row = paymentToRow(p);
    return [...row.slice(0, 11), ...row.slice(17, 25)];
  });
  return (
    "\uFEFF" +
    [headers, ...rows]
      .map((row, i) =>
        row
          .map((cell, column) => csvCell(cell, i > 0 && column === 3))
          .join(","),
      )
      .join("\r\n") +
    "\r\n"
  );
}

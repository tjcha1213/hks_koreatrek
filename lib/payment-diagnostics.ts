type ErrorWithResponse = Error & {
  code?: string | number;
  status?: number;
  response?: { status?: number };
};

export type PaymentLoadDiagnostic = {
  code:
    | "not_configured"
    | "sheet_access_denied"
    | "sheet_or_tab_missing"
    | "service_account_auth_failed"
    | "header_mismatch"
    | "audit_columns_occupied"
    | "duplicate_record_ids"
    | "invalid_payment_row"
    | "unknown";
  status?: number;
  row?: number;
  issue?:
    | "requester_missing"
    | "recipient_missing"
    | "account_type_missing"
    | "account_number_missing"
    | "purpose_missing"
    | "amount_missing"
    | "invalid_amount"
    | "invalid_date"
    | "invalid_status"
    | "invalid_row";
};

export function paymentLoadDiagnostic(error: unknown): PaymentLoadDiagnostic {
  const typed = error instanceof Error ? (error as ErrorWithResponse) : null;
  const message = typed?.message || "";
  const status = typed?.status || typed?.response?.status;
  const row =
    Number(message.match(/Payment Request row (\d+)/)?.[1]) || undefined;

  if (message.includes("Google Sheets is not configured"))
    return { code: "not_configured" };
  if (status === 403) return { code: "sheet_access_denied", status };
  if (status === 404) return { code: "sheet_or_tab_missing", status };
  if (/invalid_grant|invalid_client|unauthorized_client/i.test(message))
    return { code: "service_account_auth_failed", status };
  if (message.includes("Expected the Payment Request template headers"))
    return { code: "header_mismatch" };
  if (message.includes("R:Y contains other data"))
    return { code: "audit_columns_occupied" };
  if (message.includes("Duplicate record IDs"))
    return { code: "duplicate_record_ids" };
  if (row) {
    const issue = message.includes("Requester is required")
      ? "requester_missing"
      : message.includes("Recipient is required")
        ? "recipient_missing"
        : message.includes("Bank or payment type is required")
          ? "account_type_missing"
          : message.includes("Account number or payment identifier is required")
            ? "account_number_missing"
            : message.includes("Payment purpose is required")
              ? "purpose_missing"
              : message.includes("Enter a USD or KRW amount")
                ? "amount_missing"
                : /USD allows|KRW must|expected number|Too big/i.test(message)
                  ? "invalid_amount"
                  : /date/i.test(message)
                    ? "invalid_date"
                    : /workflow status/i.test(message)
                      ? "invalid_status"
                      : "invalid_row";
    return { code: "invalid_payment_row", row, issue };
  }
  return { code: "unknown", status };
}

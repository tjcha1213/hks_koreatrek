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
  if (row) return { code: "invalid_payment_row", row };
  return { code: "unknown", status };
}

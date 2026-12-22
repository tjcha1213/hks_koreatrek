import test from "node:test";
import assert from "node:assert/strict";
import { paymentLoadDiagnostic } from "../lib/payment-diagnostics";

test("payment load diagnostics classify structural failures without sheet data", () => {
  assert.deepEqual(
    paymentLoadDiagnostic(
      new Error("Expected the Payment Request template headers in A1:L1."),
    ),
    { code: "header_mismatch" },
  );
  assert.deepEqual(
    paymentLoadDiagnostic(
      new Error(
        "Payment Request row 17: Account number or payment identifier is required.",
      ),
    ),
    {
      code: "invalid_payment_row",
      row: 17,
      issue: "account_number_missing",
    },
  );
  assert.deepEqual(
    paymentLoadDiagnostic(
      Object.assign(new Error("Request failed"), {
        response: { status: 403 },
      }),
    ),
    { code: "sheet_access_denied", status: 403 },
  );
});

test("payment load diagnostics never include raw error messages", () => {
  const diagnostic = paymentLoadDiagnostic(
    new Error("unknown error containing private payment data"),
  );
  assert.deepEqual(diagnostic, { code: "unknown", status: undefined });
  assert.equal(
    JSON.stringify(diagnostic).includes("private payment data"),
    false,
  );
});

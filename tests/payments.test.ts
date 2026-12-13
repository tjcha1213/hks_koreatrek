import test from "node:test";
import assert from "node:assert/strict";
import {
  paymentSchema,
  paymentToRow,
  rowToPayment,
} from "../lib/payment-schema";
import { isOrganizer } from "../lib/access";
const valid = {
  participant: "Test Participant",
  email: "test@example.com",
  amount: "100.50",
  currency: "USD",
  paidOn: "2026-12-13",
  method: "Bank transfer",
  reference: "test-ref",
  notes: "",
};
test("only exact allowlisted emails may access organizer data", () => {
  assert.equal(isOrganizer("User@Example.com", " user@example.com "), true);
  assert.equal(isOrganizer("attacker@example.com", "user@example.com"), false);
  assert.equal(isOrganizer("user@example.com", ""), false);
  assert.equal(isOrganizer(null, "user@example.com"), false);
});
test("reject invalid amounts, dates, currencies and participant identities", () => {
  for (const patch of [
    { amount: 0 },
    { amount: -1 },
    { amount: "NaN" },
    { amount: 1.001 },
    { amount: 1.5, currency: "KRW" },
    { paidOn: "2026-02-30" },
    { email: "not-an-email" },
    { currency: "EUR" },
    { participant: " " },
  ])
    assert.equal(
      paymentSchema.safeParse({ ...valid, ...patch }).success,
      false,
      JSON.stringify(patch),
    );
  assert.equal(paymentSchema.safeParse(valid).success, true);
});
test("sheet conversion preserves payment and audit data", () => {
  const payment = {
    ...paymentSchema.parse(valid),
    id: "test-id",
    status: "Pending" as const,
    recordedBy: "organizer@example.com",
    createdAt: "2026-12-13T12:00:00Z",
    verifiedBy: "",
    verifiedAt: "",
  };
  assert.deepEqual(rowToPayment(paymentToRow(payment).map(String)), payment);
});

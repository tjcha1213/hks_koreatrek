import test from "node:test";
import assert from "node:assert/strict";
import {
  maskName,
  maskAccount,
  websitePayment,
  websitePaymentVersion,
  resolveWebsitePayment,
  mergeWebsitePayment,
} from "../lib/payment-privacy";
import { PRIVATE_PAYMENT_FIELDS } from "../lib/payment-view";
import {
  paymentSchema,
  paymentVersion,
  type Payment,
} from "../lib/payment-schema";
import { exportPaymentCsv } from "../lib/payment-export";

const payment: Payment = {
  ...paymentSchema.parse({
    requester: "Alice Smith",
    recipient: "김민수",
    depositorName: "Bob Jones",
    accountType: "Private Bank",
    accountNumber: "00123456789",
    amountUSD: 100,
    amountKRW: null,
    purpose: "Alice travel to private address",
    requestedOn: "2026-12-14",
    dueDate: "2027-01-03",
    notes: "Call 555-123-4567",
    reference: "https://private.example/receipt",
  }),
  id: "548d9a48-600a-4827-ae96-e1d2704cbff7",
  status: "Completed",
  completedOn: "2026-12-15",
  recordedBy: "alice@example.com",
  createdAt: "2026-12-14T12:00:00Z",
  completedBy: "bob@example.com",
  verifiedBy: "reviewer@example.com",
  verifiedAt: "2026-12-15T12:00:00Z",
};

test("initial masking supports Korean names, whitespace, and empty values", () => {
  assert.equal(maskName("Alice Smith"), "A*** S***");
  assert.equal(maskName(" 김민수 "), "김***");
  assert.equal(maskName(""), "");
  assert.equal(maskAccount("00123456789"), "0*******");
  assert.equal(maskAccount("alice@example.com"), "a*******");
  assert.equal(maskAccount("+1-555-1234"), "1*******");
  assert.equal(maskAccount(""), "");
});
test("browser props and website CSV contain no original sensitive fields", () => {
  const snapshot = structuredClone(payment);
  const view = websitePayment(payment);
  for (const output of [JSON.stringify(view), exportPaymentCsv([view])]) {
    for (const field of [
      ...PRIVATE_PAYMENT_FIELDS,
      "recordedBy",
      "completedBy",
      "verifiedBy",
    ] as const)
      assert.ok(!output.includes(payment[field]), field);
  }
  assert.equal(view.notes, payment.notes);
  assert.ok(exportPaymentCsv([view]).includes(payment.notes));
  assert.equal(view.accountNumber, "0*******");
  assert.equal(view.accountType, "P*** B***");
  assert.equal(view.purpose, payment.purpose);
  assert.ok(exportPaymentCsv([view]).includes(payment.purpose));
  assert.equal(view.amountUSD, 100);
  assert.equal(view.requestedOn, payment.requestedOn);
  assert.equal(view.status, "Completed");
  assert.match(view.version, /^[a-f0-9]{64}$/);
  assert.deepEqual(payment, snapshot);
});
test("editing amounts preserves untouched hidden values rather than saving masks", () => {
  const input = { ...websitePayment(payment), amountUSD: "120" };
  for (const field of PRIVATE_PAYMENT_FIELDS) input[field] = "";
  const merged = mergeWebsitePayment(payment, input, []);
  for (const field of PRIVATE_PAYMENT_FIELDS)
    assert.equal(merged[field], payment[field]);
  assert.equal(merged.amountUSD, 120);
});
test("private replacements are explicit while visible notes can be cleared", () => {
  const merged = mergeWebsitePayment(
    payment,
    { ...websitePayment(payment), recipient: "New Vendor", notes: "" },
    ["recipient"],
  );
  assert.equal(merged.recipient, "New Vendor");
  assert.equal(merged.notes, "");
  assert.equal(merged.accountNumber, payment.accountNumber);
  assert.throws(() => mergeWebsitePayment(payment, payment, ["status"]));
});
test("opaque versions resolve before mutations, reject stale data, and survive row moves", () => {
  const version = websitePaymentVersion(payment);
  const resolved = resolveWebsitePayment([payment], payment.id, version);
  assert.equal(resolved, payment);
  assert.equal(paymentVersion(resolved), paymentVersion(payment));
  assert.notEqual(version, paymentVersion(payment));
  assert.equal(websitePaymentVersion({ ...payment, rowNumber: 99 }), version);
  assert.throws(
    () =>
      resolveWebsitePayment(
        [{ ...payment, notes: "Changed" }],
        payment.id,
        version,
      ),
    /changed/,
  );
  assert.throws(
    () => resolveWebsitePayment([payment], payment.id, "bad-token"),
    /changed/,
  );
});

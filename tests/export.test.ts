import test from "node:test";
import assert from "node:assert/strict";
import { csvCell, exportPaymentCsv } from "../lib/payment-export";
import { paymentSchema, type Payment } from "../lib/payment-schema";
test("CSV quotes commas, quotes, and multiline content", () => {
  assert.equal(
    csvCell('Vendor, "Seoul"\nReceipt'),
    '"Vendor, ""Seoul""\nReceipt"',
  );
});
test("CSV protects formula-like strings and leading-zero accounts", () => {
  for (const value of [
    "=1+1",
    "+SUM(A1:A2)",
    "@SUM(A1:A2)",
    "-1+2",
    "  =1+1",
    "\t=1+1",
    "\n=1+1",
  ])
    assert.ok(csvCell(value).startsWith("\"'"), JSON.stringify(value));
  assert.equal(csvCell("001-234", true), '"\'001-234"');
  assert.equal(csvCell(100.5), '"100.5"');
});
test("export includes template columns, all audit fields, and Unicode", () => {
  const p: Payment = {
    ...paymentSchema.parse({
      requester: "테스트",
      recipient: "Test vendor",
      accountType: "Bank",
      accountNumber: "00123",
      depositorName: "",
      amountUSD: 10,
      amountKRW: "",
      purpose: "Bus",
      dueDate: "",
      notes: "",
      reference: "",
    }),
    id: "test-id",
    status: "Requested",
    completedOn: "",
    recordedBy: "organizer@example.com",
    createdAt: "2026-12-13T12:00:00Z",
    completedBy: "",
    verifiedBy: "",
    verifiedAt: "",
  };
  const csv = exportPaymentCsv([p]);
  assert.ok(csv.startsWith('\uFEFF"요청자"'));
  assert.ok(csv.includes('"Amount(WON)"'));
  assert.ok(csv.includes('"Verified at"'));
  assert.ok(csv.includes('"Receipt / reference"'));
  assert.ok(csv.includes('"테스트"'));
  assert.ok(csv.includes('"\'00123"'));
  assert.ok(csv.includes('"test-id"'));
  assert.equal(csv.split("\r\n").length, 3);
});
test("empty log download retains full headers", () => {
  assert.equal(exportPaymentCsv([]).split("\r\n").length, 2);
  assert.ok(exportPaymentCsv([]).includes('"Workflow status"'));
});

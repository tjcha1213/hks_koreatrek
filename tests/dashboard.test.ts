import test from "node:test";
import assert from "node:assert/strict";
import {
  dashboardSummary,
  filterPayments,
  koreaDate,
  paymentRequestDate,
  isOverdue,
} from "../lib/payment-dashboard";
import { paymentSchema, type Payment } from "../lib/payment-schema";
const base = paymentSchema.parse({
  requester: "Organizer",
  recipient: "Vendor",
  accountType: "Bank",
  accountNumber: "0001",
  depositorName: "",
  amountUSD: 100,
  amountKRW: "",
  purpose: "Bus",
  dueDate: "2027-01-05",
  notes: "",
  reference: "transfer-42",
});
const make = (id: string, overrides: Partial<Payment> = {}): Payment => ({
  ...base,
  id,
  status: "Requested",
  completedOn: "",
  recordedBy: "test@example.com",
  createdAt: "2027-01-01T00:00:00Z",
  completedBy: "",
  verifiedBy: "",
  verifiedAt: "",
  ...overrides,
});
const payments = [
  make("unpaid"),
  make("review", {
    status: "Completed",
    amountUSD: null,
    amountKRW: 200000,
    completedOn: "2027-01-04",
  }),
  make("verified", {
    status: "Verified",
    amountUSD: 50,
    completedOn: "2027-01-04",
    verifiedBy: "reviewer@example.com",
    verifiedAt: "2027-01-04T10:00:00Z",
  }),
  make("nodue", {
    dueDate: "",
    purpose: "Temple stay",
    amountUSD: 250,
    createdAt: "2027-01-02T00:00:00Z",
  }),
];
const options = {
  status: "All" as const,
  query: "",
  currency: "All",
  sort: "newest" as const,
  today: "2027-01-06",
};
test("dashboard counts and amounts keep verification stages distinct", () => {
  const s = dashboardSummary(payments, options.today);
  assert.equal(s.total, 4);
  assert.equal(s.requested, 2);
  assert.equal(s.review, 1);
  assert.equal(s.verified, 1);
  assert.equal(s.overdue, 1);
  assert.deepEqual(s.requestedAmounts, { usd: 350, krw: 0 });
  assert.deepEqual(s.reviewAmounts, { usd: 0, krw: 200000 });
  assert.deepEqual(s.verifiedAmounts, { usd: 50, krw: 0 });
});
test("overdue uses Korea date boundaries and excludes paid requests", () => {
  assert.equal(koreaDate(new Date("2027-01-05T15:01:00Z")), "2027-01-06");
  assert.equal(isOverdue(payments[0], "2027-01-05"), false);
  assert.equal(isOverdue(payments[0], "2027-01-06"), true);
  assert.equal(isOverdue(payments[1], "2027-01-06"), false);
  assert.equal(isOverdue(payments[3], "2027-01-06"), false);
});
test("dashboard filters intersect status, query, and currency", () => {
  assert.deepEqual(
    filterPayments(payments, {
      ...options,
      status: "Completed",
      currency: "KRW",
      query: "vendor",
    }).map((p) => p.id),
    ["review"],
  );
  assert.equal(
    filterPayments(payments, {
      ...options,
      status: "Verified",
      currency: "KRW",
    }).length,
    0,
  );
  assert.deepEqual(
    filterPayments(payments, { ...options, status: "Overdue" }).map(
      (p) => p.id,
    ),
    ["unpaid"],
  );
  assert.equal(
    filterPayments(payments, { ...options, query: " transfer-42 " }).length,
    4,
  );
});
test("sorting preserves input data and handles missing due dates and currencies", () => {
  assert.equal(filterPayments(payments, options)[0].id, "nodue");
  assert.equal(
    filterPayments(payments, { ...options, sort: "due" }).at(-1)?.id,
    "nodue",
  );
  assert.equal(
    filterPayments(payments, { ...options, sort: "krw" })[0].id,
    "review",
  );
  assert.equal(
    filterPayments(payments, { ...options, sort: "usd" })[0].id,
    "nodue",
  );
  assert.equal(payments[0].id, "unpaid");
});

test("sheet order displays records from top to bottom regardless of creation date", () => {
  const rows = [
    make("bottom", { rowNumber: 7, createdAt: "2027-01-01T00:00:00Z" }),
    make("top", { rowNumber: 4, createdAt: "2027-01-03T00:00:00Z" }),
    make("middle", { rowNumber: 5, createdAt: "2027-01-02T00:00:00Z" }),
  ];
  assert.deepEqual(
    filterPayments(rows, { ...options, sort: "sheet" }).map((p) => p.id),
    ["top", "middle", "bottom"],
  );
});

test("request dates use Korea time and never misrepresent import timestamps", () => {
  assert.equal(
    paymentRequestDate(make("new", { createdAt: "2026-12-14T16:00:00Z" })),
    "2026-12-15",
  );
  assert.equal(
    paymentRequestDate(
      make("import", { recordedBy: "Imported by test@example.com" }),
    ),
    "",
  );
  assert.equal(paymentRequestDate(make("missing", { createdAt: "" })), "");
  assert.equal(
    paymentRequestDate(make("invalid", { createdAt: "not-a-date" })),
    "",
  );
});

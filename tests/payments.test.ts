import test from "node:test";
import assert from "node:assert/strict";
import {
  paymentSchema,
  paymentVersion,
  paymentToRow,
  rowToPayment,
  TEMPLATE_HEADERS,
  AUDIT_HEADERS,
  isRequestRow,
  summarizePayments,
  type Cell,
  type Payment,
} from "../lib/payment-schema";
import { createPaymentStore, type SheetTransport } from "../lib/payment-store";
import { isOrganizer } from "../lib/access";
const valid = {
  requester: "Test Organizer",
  recipient: "Test Vendor",
  accountType: "Test Bank",
  accountNumber: "0012-3456",
  depositorName: "Korea Trek",
  amountUSD: "100.50",
  amountKRW: "",
  purpose: "Transport reimbursement",
  dueDate: "2027-01-05",
  notes: "Test only",
  reference: "receipt-test",
};
const makePayment = (overrides: Partial<Payment> = {}): Payment => ({
  ...paymentSchema.parse(valid),
  id: crypto.randomUUID(),
  status: "Requested",
  completedOn: "",
  recordedBy: "organizer@example.com",
  createdAt: "2026-12-13T12:00:00Z",
  completedBy: "",
  verifiedBy: "",
  verifiedAt: "",
  ...overrides,
});
function memory(initial: Cell[][]) {
  const rows = structuredClone(initial);
  const writes: { range: string; values: Cell[][] }[] = [];
  const transport: SheetTransport = {
    async read() {
      return structuredClone(rows);
    },
    async append(row) {
      rows.push(structuredClone(row));
    },
    async write(updates) {
      for (const update of updates) {
        writes.push(update);
        const m = /^([A-Z]+)(\d+)/.exec(update.range)!;
        const column =
          [...m[1]].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
        const row = Number(m[2]) - 1;
        for (let r = 0; r < update.values.length; r++) {
          rows[row + r] ??= [];
          for (let c = 0; c < update.values[r].length; c++)
            rows[row + r][column + c] = update.values[r][c];
        }
      }
    },
  };
  return {
    rows,
    writes,
    transport,
    store: createPaymentStore(
      transport,
      "organizer@example.com",
      () => "2026-12-13T12:00:00Z",
    ),
  };
}
const readyHeader = () => [
  ...TEMPLATE_HEADERS,
  "",
  "",
  "",
  "",
  "",
  ...AUDIT_HEADERS,
];
test("only exact allowlisted accounts may access organizer data", () => {
  assert.equal(isOrganizer("USER@example.com", " user@example.com "), true);
  for (const email of ["attacker@example.com", "user@example.com.evil", null])
    assert.equal(isOrganizer(email, "user@example.com"), false);
  assert.equal(isOrganizer("user@example.com", ""), false);
});
test("template columns match all twelve payment headers", () => {
  assert.deepEqual(TEMPLATE_HEADERS, [
    "요청자",
    "수취인 (받는사람)",
    "계좌종류",
    "계좌번호",
    "입금자명 (요청시)",
    "Amount(USD)",
    "Amount(WON)",
    "사유",
    "기한",
    "요청일",
    "완료일",
    "비고",
  ]);
});
test("reject missing payment details, invalid currency amounts and dates", () => {
  for (const patch of [
    { requester: " " },
    { recipient: "" },
    { accountNumber: "" },
    { purpose: "" },
    { amountUSD: "", amountKRW: "" },
    { amountUSD: "-1" },
    { amountUSD: "0" },
    { amountUSD: "NaN" },
    { amountUSD: "0.001" },
    { amountKRW: "1.5" },
    { dueDate: "2027-02-30" },
  ])
    assert.equal(
      paymentSchema.safeParse({ ...valid, ...patch }).success,
      false,
      JSON.stringify(patch),
    );
  assert.equal(paymentSchema.safeParse(valid).success, true);
  assert.equal(
    paymentSchema.safeParse({
      ...valid,
      amountUSD: "",
      amountKRW: "2590000",
      dueDate: "",
    }).success,
    true,
  );
});
test("mapping preserves account identifiers and reserves summary columns", () => {
  const p = makePayment();
  const row = paymentToRow(p);
  assert.equal(row[3], "0012-3456");
  assert.equal(row[5], 100.5);
  assert.equal(row[6], "");
  assert.deepEqual(row.slice(12, 17), ["", "", "", "", ""]);
  assert.equal(row[17], p.id);
  assert.deepEqual(rowToPayment(row, 2), { ...p, rowNumber: 2 });
});
test("exclude source examples, orphan completion markers and summary-only rows", () => {
  assert.equal(
    isRequestRow(["(예시)Example", "Sample", "", "", "", 1800]),
    false,
  );
  const marker: Cell[] = [];
  marker[11] = "완료";
  assert.equal(isRequestRow(marker), false);
  const summary: Cell[] = [];
  summary[13] = 1494.78;
  summary[14] = 2590000;
  assert.equal(isRequestRow(summary), false);
});
test("read imported completion dates and legacy completion notes", () => {
  const row = paymentToRow(makePayment());
  row[17] = "";
  row[18] = "";
  row[10] = 46300;
  const p = rowToPayment(row, 3);
  assert.match(p.completedOn, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(p.status, "Completed");
  row[10] = "";
  row[11] = "완료";
  assert.equal(rowToPayment(row, 3).status, "Completed");
});
test("initialization preserves A:Q and excludes example rows", async () => {
  const actual = paymentToRow(makePayment());
  actual[17] = "";
  actual[18] = "";
  actual[13] = "summary";
  actual[14] = 999;
  const m = memory([TEMPLATE_HEADERS, ["(예시)Example", "Sample"], actual]);
  const before = m.rows.map((r) =>
    Array.from({ length: 17 }, (_, i) => r[i] ?? null),
  );
  assert.equal((await m.store.inspect()).ready, false);
  await m.store.initialize();
  assert.deepEqual(
    m.rows.map((r) => Array.from({ length: 17 }, (_, i) => r[i] ?? null)),
    before,
  );
  assert.equal(m.rows[1][17], undefined);
  const result = await m.store.inspect();
  assert.equal(result.ready, true);
  assert.equal(result.payments.length, 1);
  assert.ok(result.payments[0].id);
  assert.ok(m.writes.every((w) => w.range.startsWith("R")));
});
test("new requests require initialization and survive retries without duplicate append", async () => {
  const m = memory([TEMPLATE_HEADERS]);
  const id = crypto.randomUUID();
  await assert.rejects(
    m.store.create(paymentSchema.parse(valid), id),
    /Initialize/,
  );
  await m.store.initialize();
  assert.equal(await m.store.create(paymentSchema.parse(valid), id), true);
  assert.equal(await m.store.create(paymentSchema.parse(valid), id), false);
  const s = await m.store.inspect();
  assert.equal(s.payments.length, 1);
  assert.equal(s.payments[0].accountNumber, "0012-3456");
  assert.equal(s.payments[0].status, "Requested");
});
test("completion is the final stage and never alters template summaries", async () => {
  const p = makePayment();
  const row = paymentToRow(p);
  row[13] = "=SUM(G2:G100)";
  const m = memory([readyHeader(), row]);
  await assert.rejects(
    m.store.complete(p.id, "2027-02-30", ""),
    /valid completion/,
  );
  await m.store.complete(p.id, "2027-01-04", "receipt-123");
  const result = (await m.store.inspect()).payments[0];
  assert.equal(result.status, "Completed");
  assert.equal(result.completedOn, "2027-01-04");
  assert.equal(result.completedBy, "organizer@example.com");
  assert.equal(result.verifiedBy, "");
  assert.equal(result.reference, "receipt-123");
  assert.equal(m.rows[1][13], "=SUM(G2:G100)");
  const writeCount = m.writes.length;
  await m.store.complete(p.id, "2027-01-05", "new");
  assert.equal(m.writes.length, writeCount);
});
test("completed payments can return to awaiting payment without changing their details", async () => {
  const p = makePayment({
    status: "Completed",
    completedOn: "2027-01-04",
    completedBy: "payer@example.com",
    reference: "receipt-123",
  });
  const row = paymentToRow(p);
  row[13] = "=SUM(F2:F99)";
  const m = memory([readyHeader(), row]);
  await m.store.reopen(p.id, paymentVersion(p));
  const updated = (await m.store.inspect()).payments[0];
  assert.equal(updated.status, "Requested");
  assert.equal(updated.completedOn, "");
  assert.equal(updated.completedBy, "");
  assert.equal(updated.reference, "receipt-123");
  assert.equal(m.rows[1][13], "=SUM(F2:F99)");
  assert.deepEqual(
    m.writes.map((write) => write.range),
    ["K2", "S2", "V2"],
  );
  await assert.rejects(m.store.reopen(p.id, paymentVersion(p)), /changed/);
});
test("existing incompatible metadata and duplicate IDs block mutations", async () => {
  const bad = readyHeader();
  bad[17] = "Unrelated data";
  await assert.rejects(memory([bad]).store.initialize(), /other data/);
  const p = makePayment();
  await assert.rejects(
    memory([readyHeader(), paymentToRow(p), paymentToRow(p)]).store.inspect(),
    /Duplicate/,
  );
});
test("invalid payment rows are excluded from totals and block mutations", async () => {
  const validPayment = makePayment();
  const invalidRow = paymentToRow(makePayment());
  invalidRow[3] = "";
  const m = memory([readyHeader(), paymentToRow(validPayment), invalidRow]);
  const result = await m.store.inspect();
  assert.deepEqual(result.invalidRows, [3]);
  assert.equal(result.trackingInitialized, true);
  assert.equal(result.ready, false);
  assert.deepEqual(
    result.payments.map((payment) => payment.id),
    [validPayment.id],
  );
  await assert.rejects(
    m.store.create(paymentSchema.parse(valid), crypto.randomUUID()),
    /invalid payment rows.*3/i,
  );
  await assert.rejects(m.store.initialize(), /invalid payment rows.*3/i);
  assert.equal(m.writes.length, 0);
});
test("currency totals distinguish requested and completed amounts", () => {
  const p = [
    makePayment(),
    makePayment({
      amountUSD: null,
      amountKRW: 200000,
      status: "Completed",
      completedOn: "2027-01-03",
    }),
    makePayment({
      amountUSD: 50,
      amountKRW: null,
      status: "Completed",
      completedOn: "2027-01-03",
      verifiedBy: "reviewer@example.com",
      verifiedAt: "2027-01-03T10:00:00Z",
    }),
  ];
  assert.deepEqual(summarizePayments(p), {
    all: { usd: 150.5, krw: 200000 },
    requested: { usd: 100.5, krw: 0 },
    completed: { usd: 50, krw: 200000 },
  });
});

test("editing a completed payment preserves identity, summaries, and historical audit data", async () => {
  const p = makePayment({
    status: "Completed",
    completedOn: "2027-01-04",
    completedBy: "payer@example.com",
    verifiedBy: "reviewer@example.com",
    verifiedAt: "2027-01-05T00:00:00Z",
  });
  const row = paymentToRow(p);
  row[13] = "=SUM(F2:F99)";
  const m = memory([readyHeader(), row]);
  await m.store.edit(
    p.id,
    paymentVersion(p),
    paymentSchema.parse({
      ...valid,
      amountUSD: "200",
      accountNumber: "000123",
    }),
    p.completedOn,
  );
  const updated = (await m.store.inspect()).payments[0];
  assert.equal(updated.id, p.id);
  assert.equal(updated.createdAt, p.createdAt);
  assert.equal(updated.amountUSD, 200);
  assert.equal(updated.accountNumber, "000123");
  assert.equal(updated.status, "Completed");
  assert.equal(updated.verifiedBy, p.verifiedBy);
  assert.equal(updated.verifiedAt, p.verifiedAt);
  assert.equal(m.rows[1][13], "=SUM(F2:F99)");
  await assert.rejects(
    m.store.edit(p.id, paymentVersion(p), paymentSchema.parse(valid), ""),
    /changed/,
  );
  await assert.rejects(m.store.remove(p.id, paymentVersion(p)), /changed/);
});
test("delete resolves the current row by ID and preserves summaries and adjacent payments", async () => {
  const p = makePayment(),
    other = makePayment();
  const row = paymentToRow(p);
  row[13] = "=SUM(F2:F99)";
  const m = memory([readyHeader(), paymentToRow(other), row]);
  await m.store.remove(p.id, paymentVersion(p));
  assert.deepEqual(
    (await m.store.inspect()).payments.map((p) => p.id),
    [other.id],
  );
  assert.equal(m.rows[2][13], "=SUM(F2:F99)");
  assert.equal(m.rows[2][17], "");
  await m.store.remove(p.id, paymentVersion(p));
});
test("invalid edits cannot write and clearing completion returns a payment to requested", async () => {
  const p = makePayment({ status: "Completed", completedOn: "2027-01-04" });
  const m = memory([readyHeader(), paymentToRow(p)]);
  await assert.rejects(
    m.store.edit(
      p.id,
      paymentVersion(p),
      paymentSchema.parse(valid),
      "2027-02-30",
    ),
    /Invalid/,
  );
  assert.equal(m.writes.length, 0);
  await m.store.edit(p.id, paymentVersion(p), paymentSchema.parse(valid), "");
  assert.equal((await m.store.inspect()).payments[0].status, "Requested");
});

test("request and completion dates occupy J and K while notes remain in L", async () => {
  const p = makePayment({ requestedOn: "2026-12-14", notes: "Keep this note" });
  const m = memory([readyHeader(), paymentToRow(p)]);
  await m.store.complete(p.id, "2026-12-15", "reference");
  assert.deepEqual(m.rows[1].slice(9, 12), [
    "2026-12-14",
    "2026-12-15",
    "Keep this note",
  ]);
  const count = m.writes.length;
  await m.store.complete(p.id, "2026-12-16", "reference");
  assert.equal(m.writes.length, count);
  assert.equal((await m.store.inspect()).payments[0].status, "Completed");
});

test("new payments accept separate request and completion dates", async () => {
  const m = memory([readyHeader()]);
  const input = paymentSchema.parse({ ...valid, requestedOn: "2026-12-14" });
  await m.store.create(input, crypto.randomUUID(), "2026-12-15");
  const p = (await m.store.inspect()).payments[0];
  assert.equal(p.requestedOn, "2026-12-14");
  assert.equal(p.completedOn, "2026-12-15");
  assert.equal(p.status, "Completed");
  assert.ok(p.completedBy);
  assert.equal(
    paymentSchema.safeParse({ ...valid, requestedOn: "2026-02-30" }).success,
    false,
  );
});

test("amount-only template rows are preserved and excluded from requests", async () => {
  const totals: Cell[] = [];
  totals[5] = 123;
  totals[6] = 456;
  totals[8] = "-";
  const m = memory([readyHeader(), totals, paymentToRow(makePayment())]);
  assert.equal((await m.store.inspect()).payments.length, 1);
  await m.store.initialize();
  assert.deepEqual(m.rows[1], totals);
});

test("editing payment details without a completion field preserves completion", async () => {
  const p = makePayment({
    status: "Completed",
    completedOn: "2026-12-14",
    completedBy: "organizer@example.com",
  });
  const m = memory([readyHeader(), paymentToRow(p)]);
  await m.store.edit(
    p.id,
    paymentVersion(p),
    paymentSchema.parse({ ...valid, notes: "Updated note" }),
  );
  const updated = (await m.store.inspect()).payments[0];
  assert.equal(updated.completedOn, p.completedOn);
  assert.equal(updated.completedBy, p.completedBy);
  assert.equal(updated.status, "Completed");
  assert.equal(updated.notes, "Updated note");
});

test("legacy verified rows become completed without losing historical audit data", async () => {
  const p = makePayment({
    completedOn: "2026-12-14",
    verifiedBy: "reviewer@example.com",
    verifiedAt: "2026-12-14T10:00:00Z",
  });
  const row = paymentToRow(p);
  row[18] = "Verified";
  const m = memory([readyHeader(), row]);
  const parsed = (await m.store.inspect()).payments[0];
  assert.equal(parsed.status, "Completed");
  assert.equal(parsed.verifiedBy, p.verifiedBy);
  await m.store.edit(
    parsed.id,
    paymentVersion(parsed),
    paymentSchema.parse(valid),
  );
  assert.equal(m.rows[1][18], "Completed");
  assert.equal(m.rows[1][22], p.verifiedBy);
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  availablePaymentRow,
  firstAvailablePaymentRow,
  paymentRowWrites,
  withPaymentWriteLock,
} from "../lib/payment-placement";
import type { Cell } from "../lib/payment-schema";
test("placement fills from row four below examples despite distant summary and completion markers", () => {
  const rows: Cell[][] = Array.from({ length: 47 }, () => []);
  rows[0] = ["요청자"];
  rows[1] = ["(예시)Example"];
  rows[2] = ["(예시)Example"];
  rows[3][11] = "완료";
  rows[10][13] = 1494.78;
  rows[47] = ["Actual request"];
  assert.equal(firstAvailablePaymentRow(rows), 4);
  rows[3] = ["New request"];
  assert.equal(firstAvailablePaymentRow(rows), 5);
});
test("placement preserves notes, formulas, and partial audit records", () => {
  for (const [column, value] of [
    [0, '=IF(1=1,"","")'],
    [11, "Hold this row"],
    [17, "existing-id"],
    [24, "receipt"],
  ] as [number, string][]) {
    const row: Cell[] = [];
    row[column] = value;
    assert.equal(availablePaymentRow(row), false);
  }
  const summary: Cell[] = [];
  summary[13] = "=SUM(G2:G100)";
  assert.equal(availablePaymentRow(summary), true);
});
test("payment writes never include summary columns", () => {
  const row = Array.from({ length: 25 }, (_, i) => String(i));
  assert.deepEqual(paymentRowWrites(4, row), [
    { range: "A4:L4", values: [row.slice(0, 12)] },
    { range: "R4:Y4", values: [row.slice(17, 25)] },
  ]);
});
test("concurrent local requests allocate different rows and recover after a failed write", async () => {
  const rows: Cell[][] = [["headers"]];
  await Promise.all(
    ["one", "two", "three"].map((name) =>
      withPaymentWriteLock("test-sheet", async () => {
        const number = firstAvailablePaymentRow(rows);
        await Promise.resolve();
        rows[number - 1] = [name];
      }),
    ),
  );
  assert.deepEqual(rows, [["headers"], ["one"], ["two"], ["three"]]);
  await assert.rejects(
    withPaymentWriteLock("test-sheet", async () => {
      throw new Error("failed");
    }),
  );
  assert.equal(
    await withPaymentWriteLock("test-sheet", async () => true),
    true,
  );
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  LOGISTICS_HEADERS,
  logisticsVersion,
  logisticsMutation,
  logisticsSchema,
  logisticsRow,
  readLogistics,
  currentLogistics,
  prepareLogisticsUpdate,
  type LogisticsInput,
} from "../lib/logistics";
const input: LogisticsInput = {
  color: "Neutral",
  scope: "Event",
  date: "2027-01-03",
  target: "Palace visit",
  title: "Confirm meeting point",
  owner: "Organizer",
  status: "To do",
  note: "Meet at the main entrance.",
};
const actor = "organizer@example.com",
  at = "2026-12-13T22:00:00Z";
test("logistics validates dates, grouping, targets and required tasks", () => {
  for (const patch of [
    { date: "2027-02-30" },
    { scope: "Unknown" },
    { target: "" },
    { title: "" },
    { status: "Verified" },
  ])
    assert.equal(
      logisticsSchema.safeParse({ ...input, ...patch }).success,
      false,
    );
  assert.equal(
    logisticsSchema.safeParse({ ...input, scope: "Day", target: "" }).success,
    true,
  );
});
test("logistics records round trip notes and actor without losing history", () => {
  const first = prepareLogisticsUpdate(
    [],
    input,
    crypto.randomUUID(),
    crypto.randomUUID(),
    "",
    actor,
    at,
  )!;
  const second = prepareLogisticsUpdate(
    [first],
    { ...input, status: "Done", note: "Venue confirmed." },
    first.id,
    crypto.randomUUID(),
    logisticsVersion(first),
    actor,
    at,
  )!;
  const rows = [LOGISTICS_HEADERS, logisticsRow(first), logisticsRow(second)];
  const history = readLogistics(rows);
  assert.equal(history.length, 2);
  assert.equal(history[0].note, input.note);
  assert.deepEqual(currentLogistics(history), [second]);
  assert.equal(second.by, actor);
});
test("logistics retries deduplicate and stale updates are blocked", () => {
  const first = prepareLogisticsUpdate(
    [],
    input,
    crypto.randomUUID(),
    crypto.randomUUID(),
    "",
    actor,
    at,
  )!;
  assert.equal(
    prepareLogisticsUpdate(
      [first],
      input,
      first.id,
      first.updateId,
      "",
      actor,
      at,
    ),
    null,
  );
  assert.throws(
    () =>
      prepareLogisticsUpdate(
        [first],
        { ...input, note: "Different" },
        first.id,
        first.updateId,
        "",
        actor,
        at,
      ),
    /already used/,
  );
  assert.throws(
    () =>
      prepareLogisticsUpdate(
        [first],
        input,
        first.id,
        crypto.randomUUID(),
        "",
        actor,
        at,
      ),
    /changed/,
  );
  assert.equal(
    readLogistics([LOGISTICS_HEADERS, logisticsRow(first), logisticsRow(first)])
      .length,
    1,
  );
});
test("incompatible or empty existing tabs are rejected instead of overwritten", () => {
  assert.throws(() => readLogistics([]), /headers/);
  assert.throws(() => readLogistics([["Other spreadsheet data"]]), /headers/);
  assert.deepEqual(readLogistics([LOGISTICS_HEADERS]), []);
});

test("editing logs preserves IDs, authors and other log rows while stale changes fail", () => {
  const first = prepareLogisticsUpdate(
    [],
    input,
    crypto.randomUUID(),
    crypto.randomUUID(),
    "",
    actor,
    at,
  )!;
  const rows = [LOGISTICS_HEADERS, logisticsRow(first)];
  const writes = logisticsMutation(
    rows,
    first.updateId,
    logisticsVersion(first),
    { ...input, note: "Corrected note" },
  );
  assert.equal(writes[0].range, "E2:L2");
  const updated = [...rows[1].slice(0, 4), ...writes[0].values[0]];
  assert.equal(updated[3], actor);
  assert.equal(
    readLogistics([LOGISTICS_HEADERS, updated])[0].note,
    "Corrected note",
  );
  assert.throws(
    () =>
      logisticsMutation(
        [LOGISTICS_HEADERS, updated],
        first.updateId,
        logisticsVersion(first),
        input,
      ),
    /changed/,
  );
});
test("deleting an entry clears only its rows and remaining history determines checklist state", () => {
  const first = prepareLogisticsUpdate(
    [],
    input,
    crypto.randomUUID(),
    crypto.randomUUID(),
    "",
    actor,
    at,
  )!;
  const second = prepareLogisticsUpdate(
    [first],
    { ...input, status: "Done" },
    first.id,
    crypto.randomUUID(),
    logisticsVersion(first),
    actor,
    at,
  )!;
  const rows = [
    LOGISTICS_HEADERS,
    logisticsRow(first),
    logisticsRow(second),
    logisticsRow(second),
  ];
  const writes = logisticsMutation(
    rows,
    second.updateId,
    logisticsVersion(second),
  );
  assert.deepEqual(
    writes.map((w) => w.range),
    ["A3:L3", "A4:L4"],
  );
  const remaining = readLogistics([
    rows[0],
    rows[1],
    writes[0].values[0],
    writes[1].values[0],
  ]);
  assert.equal(currentLogistics(remaining)[0].status, "To do");
  assert.deepEqual(
    logisticsMutation(
      [rows[0], rows[1]],
      second.updateId,
      logisticsVersion(second),
    ),
    [],
  );
  assert.throws(
    () => logisticsMutation(rows, second.updateId, "old"),
    /changed/,
  );
});

test("legacy logs default to neutral, colors persist and unknown columns are protected", () => {
  const first = prepareLogisticsUpdate(
    [],
    input,
    crypto.randomUUID(),
    crypto.randomUUID(),
    "",
    actor,
    at,
  )!;
  const legacy = [
    LOGISTICS_HEADERS.slice(0, 11),
    logisticsRow(first).slice(0, 11),
  ];
  assert.equal(readLogistics(legacy)[0].color, "Neutral");
  const writes = logisticsMutation(
    legacy,
    first.updateId,
    logisticsVersion(first),
    { ...input, color: "Blue" },
  );
  const updated = [...legacy[1].slice(0, 4), ...writes[0].values[0]];
  assert.equal(readLogistics([LOGISTICS_HEADERS, updated])[0].color, "Blue");
  assert.equal(
    logisticsSchema.safeParse({ ...input, color: "invalid" }).success,
    false,
  );
  assert.throws(
    () => readLogistics([[...legacy[0], "Unrelated"], legacy[1]]),
    /other data/,
  );
});

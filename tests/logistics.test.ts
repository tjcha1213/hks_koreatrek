import test from "node:test";
import assert from "node:assert/strict";
import {
  LOGISTICS_HEADERS,
  logisticsSchema,
  logisticsRow,
  readLogistics,
  currentLogistics,
  prepareLogisticsUpdate,
  type LogisticsInput,
} from "../lib/logistics";
const input: LogisticsInput = {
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
    first.updateId,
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

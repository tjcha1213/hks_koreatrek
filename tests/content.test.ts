import test from "node:test";
import assert from "node:assert/strict";
import { itinerary, trek, faqs } from "../content/trek";
test("current itinerary contains January 3–11, 2027 only", () => {
  assert.equal(itinerary.length, 9);
  assert.equal(itinerary[0].date, "2027-01-03");
  assert.equal(itinerary[8].date, "2027-01-11");
  assert.equal(new Set(itinerary.map((d) => d.date)).size, 9);
  assert.equal(JSON.stringify(itinerary).includes("Jeju"), false);
  assert.deepEqual(trek.cities, ["Seoul", "Paju", "Busan", "Gyeongju"]);
  assert.equal(trek.fee, "$1,800 USD");
});
test("participant FAQ exposes unresolved transport arrangements", () => {
  const answer = faqs.find(([q]) => q.startsWith("Is travel between"))?.[1];
  assert.match(answer || "", /train/);
  assert.match(answer || "", /bus/);
  assert.match(answer || "", /confirm/);
});

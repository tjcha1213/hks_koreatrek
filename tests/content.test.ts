import test from "node:test";
import assert from "node:assert/strict";
import { itinerary, trek, faqs } from "../content/trek";
import {
  activities,
  foods,
  plannedPeople,
  exploreSections,
} from "../content/explore";
import { locations } from "../content/locations";
test("current itinerary contains January 3–11, 2027 only", () => {
  assert.equal(itinerary.length, 9);
  assert.equal(itinerary[0].date, "2027-01-03");
  assert.equal(itinerary[8].date, "2027-01-11");
  assert.equal(new Set(itinerary.map((d) => d.date)).size, 9);
  assert.equal(JSON.stringify(itinerary).includes("Jeju"), false);
  assert.deepEqual(trek.cities, ["Seoul", "Paju", "Busan", "Gyeongju"]);
  assert.equal(trek.fee, "$1,800 USD");
});
test("participant guide presents intercity travel and keeps room assignments private", () => {
  const answer = faqs.find(([q]) => q.startsWith("Is travel between"))?.[1];
  assert.match(answer || "", /bus journeys/);
  assert.match(answer || "", /included/);
  const logistics = faqs.find(([q]) => q.startsWith("Where do I find"))?.[1];
  assert.match(logistics || "", /directly with participants/);
});
test("canceled MBK visit and speaker are absent from public content", () => {
  assert.doesNotMatch(
    JSON.stringify([itinerary, plannedPeople]),
    /MBK|Jong-Ha/i,
  );
});

test("public travel copy uses finished descriptions while preserving optional outings", () => {
  const copy = JSON.stringify([
    itinerary,
    faqs,
    activities,
    foods,
    plannedPeople,
    exploreSections,
    locations,
  ]);
  assert.doesNotMatch(
    copy,
    /working draft|draft itinerary|draft program|subject to confirmation|not yet confirmed|under consideration|planned visit/i,
  );
  for (const entry of [...activities, ...foods, ...plannedPeople, ...locations])
    assert.ok(entry.description.length > 200);
  assert.match(activities.at(-1)!.status, /Optional/);
});

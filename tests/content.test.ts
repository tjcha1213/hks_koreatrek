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
import {
  activityPhotos,
  foodPhotos,
  institutionPhotos,
  locationPhotos,
  sectionPhotos,
} from "../content/photo-mapping";

function assertDistinctPhotos(
  collection: string,
  photoKeys: readonly string[],
) {
  assert.equal(
    new Set(photoKeys).size,
    photoKeys.length,
    `${collection} cards should not reuse photos`,
  );
}
test("current itinerary contains January 2–11, 2027 only", () => {
  assert.equal(itinerary.length, 10);
  assert.equal(itinerary[0].date, "2027-01-02");
  assert.equal(itinerary[9].date, "2027-01-11");
  assert.equal(new Set(itinerary.map((d) => d.date)).size, 10);
  assert.equal(itinerary[9].title, "Trek concludes");
  assert.match(itinerary[9].morning, /concludes after morning checkout/i);
  assert.doesNotMatch(JSON.stringify(itinerary[9]), /Boston/i);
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

test("card collections use distinct photos", () => {
  assertDistinctPhotos("explore section", Object.values(sectionPhotos));
  assertDistinctPhotos("location", Object.values(locationPhotos));
  assertDistinctPhotos("activity", activityPhotos);
  assertDistinctPhotos("food", foodPhotos);
  assert.equal(foodPhotos.length, foods.length);
  assertDistinctPhotos("institution", Object.values(institutionPhotos));
});

test("public travel copy uses finished descriptions and the revised program", () => {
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
  assert.match(JSON.stringify(itinerary), /PanStar/);
  assert.match(JSON.stringify(itinerary), /Kim Hyun-gyeom/);
  assert.match(
    JSON.stringify([itinerary, plannedPeople, locations]),
    /Northern Sea Route/,
  );
  assert.match(
    JSON.stringify([itinerary, plannedPeople, locations]),
    /Korea, Japan, and China/,
  );
  assert.match(JSON.stringify(plannedPeople), /Park Soo-Young/);
  assert.match(JSON.stringify(plannedPeople), /HKS MPP ’96/);
  assert.match(JSON.stringify(foods), /Lunch at Tosokchon Samgyetang/);
  assert.match(JSON.stringify(foods), /Wrap-up dinner at Shinheung Market/);
  assert.doesNotMatch(copy, /HKS alumni/);
  assert.match(copy, /HKS Alumni/);
  assert.doesNotMatch(
    copy,
    /COEX|liquor gallery|Osulloc|jjimjilbang|Bupyeong Kkangtong|hanbok/i,
  );
});

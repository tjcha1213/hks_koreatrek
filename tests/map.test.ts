import test from "node:test";
import assert from "node:assert/strict";
import { locations, filterLocations, mapsLink } from "../content/locations";
import { itinerary } from "../content/trek";
test("map locations have unique IDs, sourced Korea coordinates, and valid trek dates", () => {
  assert.equal(new Set(locations.map((p) => p.id)).size, locations.length);
  const days = new Set(itinerary.map((d) => d.date));
  for (const p of locations) {
    assert.ok(p.coordinates[0] > 34 && p.coordinates[0] < 39, p.id);
    assert.ok(p.coordinates[1] > 125 && p.coordinates[1] < 130, p.id);
    assert.ok(p.source.startsWith("https://"));
    assert.ok(p.days.every((d) => days.has(d)));
    assert.ok(p.name && p.description);
  }
});
test("map city and day filters show only matching planned places", () => {
  assert.equal(filterLocations("All", "All").length, 15);
  assert.deepEqual(
    filterLocations("Seoul area", "2027-01-03").map((p) => p.id),
    ["gyeongbokgung", "bukchon", "seodaemun-prison"],
  );
  assert.deepEqual(
    filterLocations("Paju", "2027-01-05").map((p) => p.id),
    ["imjingak"],
  );
  assert.equal(filterLocations("Busan", "2027-01-03").length, 0);
  assert.deepEqual(
    filterLocations("Busan", "2027-01-07").map((p) => p.id),
    ["panstar"],
  );
  assert.deepEqual(
    filterLocations("Gyeongju", "2027-01-10").map((p) => p.id),
    ["bulguksa"],
  );
  assert.equal(filterLocations("All", "2027-01-11").length, 0);
});
test("map links retain exact latitude and longitude, with reference pins labeled", () => {
  for (const p of locations) {
    const url = new URL(mapsLink(p));
    assert.equal(url.hostname, "www.google.com");
    assert.equal(url.searchParams.get("query"), p.coordinates.join(","));
  }
  assert.match(
    locations.find((p) => p.id === "imjingak")!.pinNote!,
    /Reference pin/,
  );
});

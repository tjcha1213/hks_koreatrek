import test from "node:test";
import assert from "node:assert/strict";
import { dailyRoutes, routeFrame } from "../content/routes";
import { itinerary } from "../content/trek";
import { locations } from "../content/locations";
test("daily routes cover the trek dates and use sourced destinations or explicit city references", () => {
  assert.deepEqual(
    dailyRoutes.map((r) => r.date),
    itinerary.map((d) => d.date),
  );
  for (const route of dailyRoutes) {
    assert.ok(route.points.length);
    for (const p of route.points) {
      assert.ok(p.coordinates[0] > 34 && p.coordinates[0] < 39);
      assert.ok(p.coordinates[1] > 125 && p.coordinates[1] < 130);
      if (p.locationId) {
        const original = locations.find((l) => l.id === p.locationId)!;
        assert.deepEqual(p.coordinates, original.coordinates);
        assert.ok(
          original.days.includes(route.date) || ["bulguksa"].includes(p.id),
        );
      } else assert.ok(p.reference || p.source);
    }
  }
});
test("canceled MBK activity is absent from route guidance", () => {
  assert.doesNotMatch(JSON.stringify(dailyRoutes), /MBK|Jong-Ha/i);
});
test("Busan stops and intercity legs follow the revised visit order", () => {
  assert.deepEqual(
    dailyRoutes[6].points.map((p) => p.id),
    [
      "haedong-yonggungsa",
      "dongbaekseom",
      "forced-mobilization",
      "un-cemetery",
      "gukje",
      "jagalchi",
    ],
  );
  assert.deepEqual(
    dailyRoutes[5].points.map((p) => p.id),
    ["seoul-transfer", "panstar"],
  );
  assert.deepEqual(
    dailyRoutes[7].points.map((p) => p.id),
    ["busan-transfer", "bulguksa"],
  );
  assert.deepEqual(
    dailyRoutes[8].points.map((p) => p.id),
    ["bulguksa", "gyeongju-transfer", "seoul-transfer"],
  );
  assert.equal(dailyRoutes[9].points.length, 1);
  assert.equal(dailyRoutes[9].title, "Trek concludes");
  assert.doesNotMatch(JSON.stringify(dailyRoutes[9]), /Boston/i);
});
test("animation interpolates a leg, reaches the exact final stop, and clamps replay boundaries", () => {
  const points = dailyRoutes[5].points;
  const half = routeFrame(points, 0.5);
  assert.deepEqual(half.cursor, [
    (points[0].coordinates[0] + points[1].coordinates[0]) / 2,
    (points[0].coordinates[1] + points[1].coordinates[1]) / 2,
  ]);
  assert.deepEqual(routeFrame(points, 99).cursor, points[1].coordinates);
  assert.deepEqual(routeFrame(points, -1).cursor, points[0].coordinates);
  assert.deepEqual(
    routeFrame(dailyRoutes[0].points, 0.7).cursor,
    dailyRoutes[0].points[0].coordinates,
  );
  assert.equal(routeFrame([], 0).cursor, null);
});

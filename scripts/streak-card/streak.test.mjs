import assert from "node:assert/strict";
import { test } from "node:test";
import { renderCard } from "./card.mjs";
import { calculateStreaks } from "./streak.mjs";

const days = (...entries) => entries.map(([date, count]) => ({ date, count }));

test("counts a streak across a year boundary, in any input order", () => {
  const result = calculateStreaks(
    days(["2026-01-01", 2], ["2025-12-30", 1], ["2025-12-31", 3]),
    "2026-01-01",
  );
  assert.equal(result.total, 6);
  assert.equal(result.first, "2025-12-30");
  assert.deepEqual(result.current, { start: "2025-12-30", end: "2026-01-01", length: 3 });
});

test("today without contributions keeps yesterday's streak alive", () => {
  const input = days(["2026-03-28", 1], ["2026-03-29", 1], ["2026-03-30", 0], ["2026-03-31", 0]);
  assert.equal(calculateStreaks(input, "2026-03-30").current.length, 2);
  assert.equal(calculateStreaks(input, "2026-03-31").current, null);
});

test("keeps the longest streak after it ended and ignores future days", () => {
  const result = calculateStreaks(
    days(["2026-01-01", 1], ["2026-01-02", 1], ["2026-01-03", 0], ["2026-01-04", 1], ["2026-01-05", 0]),
    "2026-01-04",
  );
  assert.equal(result.longest.length, 2);
  assert.equal(result.current.length, 1);
});

test("counts a contribution dated ahead of UTC", () => {
  const result = calculateStreaks(days(["2026-01-01", 1], ["2026-01-02", 1]), "2026-01-01");
  assert.equal(result.current.length, 2);
});

test("renders without contributions or an active streak", () => {
  const svg = renderCard(calculateStreaks([], "2026-01-01"), "2026-01-01");
  assert.match(svg, /No active streak/);
  assert.doesNotMatch(svg, /undefined|null|NaN/);
});

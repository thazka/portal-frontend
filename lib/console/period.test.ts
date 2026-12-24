import assert from "node:assert/strict";
import { test } from "node:test";
import { periodRange, previousRange, rangeProblem } from "./period.ts";

test("period ranges count today and cross months and years", () => {
  assert.deepEqual(periodRange("7", "2026-01-03"), { from: "2025-12-28", to: "2026-01-03" });
  assert.deepEqual(periodRange("bulan-ini", "2026-03-15"), { from: "2026-03-01", to: "2026-03-15" });
  assert.deepEqual(periodRange("bulan-lalu", "2026-03-15"), { from: "2026-02-01", to: "2026-02-28" });
  assert.deepEqual(periodRange("bulan-lalu", "2026-01-15"), { from: "2025-12-01", to: "2025-12-31" });
});

test("a typed range must be complete, ordered and at most a year", () => {
  assert.equal(rangeProblem("2026-01-01", "2026-01-01"), "");
  assert.equal(rangeProblem("2025-01-01", "2026-01-01"), "");
  assert.notEqual(rangeProblem("2025-01-01", "2026-01-02"), "");
  assert.notEqual(rangeProblem("2026-02-01", "2026-01-01"), "");
  assert.notEqual(rangeProblem("", "2026-01-01"), "");
});

test("the previous range has the same length and ends the day before", () => {
  assert.deepEqual(previousRange("2026-03-01", "2026-03-07"), { from: "2026-02-22", to: "2026-02-28" });
  assert.deepEqual(previousRange("2026-01-01", "2026-01-01"), { from: "2025-12-31", to: "2025-12-31" });
});

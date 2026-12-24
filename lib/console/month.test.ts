import assert from "node:assert/strict";
import { test } from "node:test";
import { monthGrid, parseDay, parseMonth, shiftMonth, today } from "./month.ts";

test("the grid starts on a Monday and covers the month", () => {
  const grid = monthGrid("2026-03"); // 1 March 2026 is a Sunday
  assert.equal(grid.length, 42);
  assert.equal(grid[0], "2026-02-23");
  assert.ok(grid.includes("2026-03-31"));
});

test("months wrap over years, and today follows Jakarta", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2027-01", -1), "2026-12");
  assert.equal(today(new Date("2026-03-09T18:00:00Z")), "2026-03-10");
});

test("only real dates from the address bar are accepted", () => {
  assert.equal(parseMonth("2026-13"), null);
  assert.equal(parseDay("2026-02-30"), null);
  assert.equal(parseDay("2026-99-01"), null);
  assert.equal(parseDay("2026-02-28"), "2026-02-28");
});

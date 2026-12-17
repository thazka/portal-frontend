import assert from "node:assert/strict";
import { test } from "node:test";
import { scheduleProblem, scheduleTimes } from "./schedule.ts";

const start = Date.parse("2030-01-01T00:00:00.000Z");

test("tiap brand bergeser sejauh jeda, mengikuti urutan", () => {
  assert.deepEqual(scheduleTimes(["a", "b", "c"], start, 30), {
    a: "2030-01-01T00:00:00.000Z",
    b: "2030-01-01T00:30:00.000Z",
    c: "2030-01-01T01:00:00.000Z",
  });
});

test("jeda nol berarti serentak", () => {
  assert.deepEqual(Object.values(scheduleTimes(["a", "b"], start, 0)), ["2030-01-01T00:00:00.000Z", "2030-01-01T00:00:00.000Z"]);
});

test("waktu mulai yang tidak valid tidak menghasilkan jadwal", () => {
  assert.deepEqual(scheduleTimes(["a"], NaN, 15), {});
});

test("jadwal di masa depan diterima", () => {
  assert.equal(scheduleProblem("2030-01-01T00:00:00.000Z", start - 1), null);
});

test("jadwal yang sudah lewat atau tepat sekarang ditolak", () => {
  assert.match(scheduleProblem("2030-01-01T00:00:00.000Z", start)!, /sudah lewat/);
  assert.match(scheduleProblem("2030-01-01T00:00:00.000Z", start + 60_000)!, /sudah lewat/);
});

test("jadwal lebih dari dua tahun ditolak", () => {
  assert.match(scheduleProblem("2032-01-02T00:00:00.000Z", start)!, /dua tahun/);
  assert.equal(scheduleProblem("2031-12-31T00:00:00.000Z", start), null);
});

test("bentuk selain ISO UTC ditolak", () => {
  for (const bad of ["", "besok", "2030-01-01", "2030-01-01T07:00", "2030-02-30T00:00:00.000Z", 5, null, undefined]) {
    assert.match(scheduleProblem(bad, start - 1)!, /tidak valid/, String(bad));
  }
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { filterHref, parseFilter } from "./materials.ts";

test("the address keeps only what differs from the default, and unknown choices are dropped", () => {
  assert.equal(filterHref(parseFilter({ waktu: "5", status: "x", hal: "-2" })), "/bahan");
  assert.equal(filterHref(parseFilter({ q: " padi ", urut: "lama", bahasa: "semua", hal: "2" })), "/bahan?q=padi&bahasa=semua&urut=lama&hal=2");
});

test("free values are kept and bounded", () => {
  const f = parseFilter({ sumber: "Jawa Pos", q: "a".repeat(300), kategori: ["x", "y"] });
  assert.equal(f.source, "Jawa Pos");
  assert.equal(f.q.length, 100);
  assert.equal(f.category, "");
});

test("dates travel only with the date range choice", () => {
  assert.equal(filterHref(parseFilter({ waktu: "rentang", dari: "2026-12-20", sampai: "24/12" })), "/bahan?waktu=rentang&dari=2026-12-20");
  assert.equal(filterHref(parseFilter({ waktu: "72", dari: "2026-12-20" })), "/bahan?waktu=72");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { pageNumbers } from "./pageNumbers.ts";

test("few pages are all listed; many are shortened around the current one", () => {
  assert.deepEqual(pageNumbers(1, 3), [1, 2, 3]);
  assert.deepEqual(pageNumbers(1, 50), [1, 2, 3, 4, 5, "gap", 50]);
  assert.deepEqual(pageNumbers(20, 50), [1, "gap", 19, 20, 21, "gap", 50]);
  assert.deepEqual(pageNumbers(50, 50), [1, "gap", 46, 47, 48, 49, 50]);
});

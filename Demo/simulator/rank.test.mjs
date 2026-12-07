import assert from "node:assert/strict";
import { test } from "node:test";
import { rank } from "./rank.mjs";

const f = (stepOrder, host, executionStatus, detected, criticality = "TEST") => ({
  stepOrder,
  host,
  criticality,
  executionStatus,
  detected,
});

test("le gate écarte les détectés, les échecs et les verdicts inconnus", () => {
  const ranks = rank([
    f(1, "a", "SUCCESS", true),
    f(1, "b", "FAILED", false),
    f(1, "c", "SUCCESS", null),
    f(1, "d", "SUCCESS", false),
  ]);
  assert.deepEqual([...ranks], [["1:d", 1]]);
});

test("profondeur d'abord, puis production avant test, 5 lignes au plus", () => {
  const ranks = rank([
    f(1, "web", "SUCCESS", false, "PRODUCTION"),
    f(3, "dev", "SUCCESS", false),
    f(3, "db", "SUCCESS", false, "PRODUCTION"),
    f(2, "a", "SUCCESS", false),
    f(2, "b", "SUCCESS", false),
    f(4, "x", "SUCCESS", false),
  ]);
  assert.deepEqual([...ranks.keys()], ["4:x", "3:db", "3:dev", "2:a", "2:b"]);
});

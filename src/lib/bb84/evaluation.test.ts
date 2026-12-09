import { expect, it } from "vitest";
import { evaluate } from "./evaluation";

it("reproduces the submitted evaluation recheck from the live BB84 engine", () => {
  const results = evaluate(200, 84);
  expect(results.map(row => row.aborts)).toEqual([
    [0, 0, 0],
    [51, 17, 13],
    [196, 200, 200],
    [195, 200, 200],
  ]);
  expect(results.map(row => (row.meanQber * 100).toFixed(2))).toEqual([
    "0.00", "4.96", "25.07", "27.62",
  ]);
});

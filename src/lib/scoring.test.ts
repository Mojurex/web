import { describe, expect, it } from "vitest";
import { scoreSecond, secondScores } from "./scoring";
import type { Question } from "./types";

const open = {
  id: "o",
  type: "open",
  section: "A",
  points: 3,
  rubric: [
    { label: "нүд", points: 1, blank: "a", accept: ["5"] },
    { label: "тайлбар", points: 2 },
  ],
} as unknown as Question;
const mcq = { id: "m", type: "mcq", section: "A", points: 1, rubric: [] } as unknown as Question;

describe("2-р багшийн оноо", () => {
  it("автомат мөрийг 1-р багшийнхаас авна", () => {
    expect(secondScores(open, [1, 2], [null, 1])).toEqual([1, 1]);
  });
  it("2-р багш оролцоогүй бол null", () => {
    expect(secondScores(open, [1, 2], null)).toBeNull();
    expect(secondScores(open, [1, 2], [null, null])).toBeNull();
    expect(scoreSecond([open, mcq], new Map([["o", [1, 2]], ["m", [1]]]), new Map())).toBeNull();
  });
  it("нийт оноо ба зөрүүг тоолно", () => {
    const first = new Map([["o", [1, 2]], ["m", [1]]]);
    expect(scoreSecond([open, mcq], first, new Map([["o", [null, 1]]]))).toEqual({ total: 3, graded: 1, pending: 0, diffs: 1 });
    expect(scoreSecond([open, mcq], first, new Map([["o", [null, 2]]]))).toEqual({ total: 4, graded: 1, pending: 0, diffs: 0 });
  });
});

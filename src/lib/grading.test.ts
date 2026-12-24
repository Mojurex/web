import { describe, expect, it } from "vitest";
import { autoScore, correctedResponse, learnAccepted, matches, normalize, summarize } from "./grading";

describe("normalize", () => {
  it("хасах тэмдэг, зай, том жижиг үсгийг нэгтгэнэ", () => {
    expect(normalize("  −30 ")).toBe("-30");
    expect(normalize("Нэр:   Тэмүүлэн")).toBe("нэр: тэмүүлэн");
  });
  it("латин, кирилл ижил үсгийг нэгтгэнэ", () => {
    expect(normalize("K")).toBe(normalize("К"));
    expect(normalize("a")).toBe(normalize("а"));
  });
});

describe("matches", () => {
  it("яг тэнцүү (зай ялгахгүй)", () => {
    expect(matches("-30", ["-30"])).toBe(true);
    expect(matches("− 30", ["-30"])).toBe(true);
    expect(matches("Нэр:Тэмүүлэн", ["Нэр: Тэмүүлэн"])).toBe(true);
    expect(matches("30", ["-30"])).toBe(false);
  });
  it("хоосон хариулт буруу", () => {
    expect(matches("", ["5"])).toBe(false);
    expect(matches(undefined, ["5"])).toBe(false);
    expect(matches("   ", ["5"])).toBe(false);
  });
  it("~ бол бүх үг агуулагдсан эсэхийг шалгана", () => {
    expect(matches("зүүн гарын долоовор хуруу", ["~зүүн долоовор"])).toBe(true);
    expect(matches("баруун долоовор", ["~зүүн долоовор"])).toBe(false);
  });
  it("олон хувилбарын аль нэг таарвал зөв", () => {
    expect(matches("эрхий хуруу", ["Space", "~эрхий"])).toBe(true);
  });
});

describe("autoScore", () => {
  const mcq = { type: "mcq" as const, points: 2, answer_key: { answer: "В" }, rubric: [] };
  it("mcq зөв бол бүтэн оноо, буруу эсвэл хоосон бол 0", () => {
    expect(autoScore(mcq, { choice: "В" })).toEqual([2]);
    expect(autoScore(mcq, { choice: "А" })).toEqual([0]);
    expect(autoScore(mcq, {})).toEqual([0]);
    expect(autoScore(mcq, undefined)).toEqual([0]);
  });

  const open = {
    type: "open" as const,
    points: 5,
    answer_key: {},
    rubric: [
      { label: "x = 50", points: 2, blank: "x", accept: ["50"] },
      { label: "y = −30", points: 2, blank: "y", accept: ["-30"] },
      { label: "Тайлбар зөв", points: 1 },
    ],
  };
  it("нүдтэй мөрийг автоматаар, бусдыг null үлдээнэ", () => {
    expect(autoScore(open, { blanks: { x: "50", y: "−30" } })).toEqual([2, 2, null]);
    expect(autoScore(open, { blanks: { x: "5" } })).toEqual([0, 0, null]);
  });
  it("практик даалгавар бүхэлдээ багш шалгана", () => {
    const task = { type: "task" as const, points: 6, answer_key: {}, rubric: [{ label: "a", points: 6 }] };
    expect(autoScore(task, {})).toEqual([null]);
  });
});

describe("summarize", () => {
  it("бүх мөр шалгагдсан бол graded", () => {
    expect(summarize([2, 2, 1], 3)).toEqual({ score: 5, graded: true });
    expect(summarize([2, 2, null], 3)).toEqual({ score: 4, graded: false });
    expect(summarize(null, 2)).toEqual({ score: 0, graded: false });
  });
});

describe("багшийн хүлээн зөвшөөрсөн хариулт", () => {
  const mcq = { type: "mcq" as const, points: 2, answer_key: { answer: "В" }, rubric: [] };
  const open = {
    type: "open" as const,
    points: 3,
    answer_key: {},
    rubric: [
      { label: "a", points: 2, blank: "a", accept: ["-30"] },
      { label: "тайлбар", points: 1 },
    ],
  };

  it("сонгох: багш буруу сонголтод оноо өгвөл хадгалж, дараагийнх нь автоматаар авна", () => {
    const l = learnAccepted(mcq, { choice: "Б" }, [1]);
    expect(l.answer_key.accepted).toEqual([{ choice: "Б", points: 1 }]);
    expect(l.added).toEqual([0]);
    expect(autoScore({ ...mcq, answer_key: l.answer_key }, { choice: "Б" })).toEqual([1]);
    expect(autoScore({ ...mcq, answer_key: l.answer_key }, { choice: "А" })).toEqual([0]);
    expect(autoScore({ ...mcq, answer_key: l.answer_key }, { choice: "В" })).toEqual([2]);
  });

  it("сонгох: зөв сонголт, хариулаагүй, өөрчлөгдөөгүй оноо бол юу ч нэмэхгүй", () => {
    expect(learnAccepted(mcq, { choice: "В" }, [2]).added).toEqual([]);
    expect(learnAccepted(mcq, {}, [1]).added).toEqual([]);
    expect(learnAccepted(mcq, { choice: "Б" }, [0]).answer_key.accepted).toBeUndefined();
  });

  it("сонгох: багш 0 болговол хасна", () => {
    const withB = { ...mcq, answer_key: { answer: "В", accepted: [{ choice: "Б", points: 1 }] } };
    const l = learnAccepted(withB, { choice: "Б" }, [0]);
    expect(l.answer_key.accepted).toBeUndefined();
    expect(l.removed).toEqual([0]);
  });

  it("нүд: хагас оноо өгсөн хариултыг (том жижиг үсэг, зай ялгахгүй) тэр оноогоор хүлээн авна", () => {
    const l = learnAccepted(open, { blanks: { a: "минус 30" } }, [1, 1]);
    expect(l.rubric[0].accepted).toEqual([{ text: "минус 30", points: 1 }]);
    expect(l.added).toEqual([0]);
    expect(l.rubric[1].accepted).toBeUndefined();
    const q2 = { ...open, rubric: l.rubric };
    expect(autoScore(q2, { blanks: { a: "Минус  30" } })).toEqual([1, null]);
    expect(autoScore(q2, { blanks: { a: "-30" } })).toEqual([2, null]);
    expect(autoScore(q2, { blanks: { a: "30" } })).toEqual([0, null]);
  });

  it("нүд: түлхүүртэй таарсан эсвэл хоосон хариултыг нэмэхгүй", () => {
    expect(learnAccepted(open, { blanks: { a: "-30" } }, [2, 1]).added).toEqual([]);
    expect(learnAccepted(open, { blanks: { a: "  " } }, [2, 1]).added).toEqual([]);
  });
});

describe("багшийн оноонд таарсан хариулт", () => {
  const mcq = { type: "mcq" as const, points: 2, answer_key: { answer: "В" }, rubric: [] };
  const open = {
    type: "open" as const,
    points: 4,
    answer_key: {},
    rubric: [
      { label: "a", points: 2, blank: "a", accept: ["-30"] },
      { label: "b", points: 1, blank: "b", accept: ["~зүүн долоовор", "F"] },
      { label: "c", points: 1, blank: "c", accept: ["5"] },
    ],
  };

  it("сонгох: бүтэн оноо бол зөв сонголт болно, хагас бол хэвээр", () => {
    expect(correctedResponse(mcq, { choice: "Б" }, [2])).toEqual({ choice: "В" });
    expect(correctedResponse(mcq, { choice: "Б" }, [1])).toEqual({ choice: "Б" });
    expect(correctedResponse(mcq, { choice: "Б" }, [0])).toEqual({ choice: "Б" });
  });

  it("нүд: бүтэн оноо авсан нүд бүр зөв хариулт болно (2/4 → 2 нүд), бусад хэвээр", () => {
    const r = { blanks: { a: "минус 30", b: "баруун", c: "6" }, text: "тайлбар" };
    expect(correctedResponse(open, r, [2, 0, 0])).toEqual({ blanks: { a: "-30", b: "баруун", c: "6" }, text: "тайлбар" });
    expect(correctedResponse(open, r, [2, 1, 0])).toEqual({ blanks: { a: "-30", b: "зүүн долоовор", c: "6" }, text: "тайлбар" });
    expect(correctedResponse(open, r, [1, 0, 0])).toBe(r);
  });

  const essay = {
    type: "open" as const,
    points: 3,
    answer_key: { key: "Төгсгөлгүй давталт; [i ← i + 1] нэмнэ" },
    payload: { input: "text" },
    rubric: [
      { label: "тайлбар", points: 1 },
      { label: "засвар", points: 1 },
      { label: "гаралт", points: 1, blank: "out", accept: ["3"] },
    ],
  };

  it("задгай бичвэр: багшийн шалгадаг бүх мөр бүтэн бол жишиг хариулт болно, хагас бол хэвээр", () => {
    const r = { text: "давтана, i нэмэх", blanks: { out: "гурав" } };
    expect(correctedResponse(essay, r, [1, 1, 0])).toEqual({ text: essay.answer_key.key, blanks: { out: "гурав" } });
    expect(correctedResponse(essay, r, [1, 1, 1])).toEqual({ text: essay.answer_key.key, blanks: { out: "3" } });
    expect(correctedResponse(essay, r, [1, 0, 0])).toBe(r);
    expect(correctedResponse(essay, r, [1, null, 0])).toBe(r);
  });

  it("задгай бичвэр: хоосон, аль хэдийн жишигтэй ижил, блок схем, зургийг хөндөхгүй", () => {
    expect(correctedResponse(essay, { text: "  " }, [1, 1, 0])).toEqual({ text: "  " });
    const same = { text: "төгсгөлгүй давталт; [i ← i + 1] нэмнэ " };
    expect(correctedResponse(essay, same, [1, 1, 0])).toBe(same);
    const fc = { text: "x" };
    expect(correctedResponse({ ...essay, payload: { input: "flowchart" } }, fc, [1, 1, 1])).toBe(fc);
    expect(correctedResponse({ ...essay, payload: { input: "drawing" } }, fc, [1, 1, 1])).toBe(fc);
  });

  it("задгай код: бүтэн оноотой бол жишиг код болно", () => {
    const code = { ...essay, payload: { input: { code: "python" } }, rubric: essay.rubric.slice(0, 2) };
    expect(correctedResponse(code, { text: "print(1)" }, [1, 1])).toEqual({ text: essay.answer_key.key });
  });

  it("аль хэдийн зөв, хоосон нүдийг хөндөхгүй", () => {
    const r = { blanks: { a: "− 30", b: "" } };
    expect(correctedResponse(open, r, [2, 1, 1])).toBe(r);
  });
});

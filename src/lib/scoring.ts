import type { Unit } from "@/content/types";
import { itemCount, summarize } from "./grading";
import type { Question, Section } from "./types";

export type SectionScore = { score: number; max: number; pending: number };
export type AttemptScore = { A: SectionScore; B: SectionScore; total: number; max: number; pending: number };

type ItemScores = (number | null)[] | null | undefined;

/** Нэг оролдлогын хэсэг тус бүрийн оноо. pending = багш шалгаагүй асуултын тоо. */
export function scoreAttempt(questions: Question[], itemScores: Map<string, ItemScores>): AttemptScore {
  const empty = (): SectionScore => ({ score: 0, max: 0, pending: 0 });
  const out = { A: empty(), B: empty() } as Record<Section, SectionScore>;
  for (const q of questions) {
    const { score, graded } = summarize(itemScores.get(q.id), itemCount(q));
    out[q.section].score += score;
    out[q.section].max += q.points;
    if (!graded) out[q.section].pending += 1;
  }
  return {
    ...out,
    total: out.A.score + out.B.score,
    max: out.A.max + out.B.max,
    pending: out.A.pending + out.B.pending,
  };
}

/**
 * 2-р багшийн мөр бүрийн оноо: mcq ба автомат (blank) мөрийг 1-р багшийнхаас авна,
 * бусдыг item_scores_2-оос. 2-р багш оролцоогүй бол null.
 */
export function secondScores(
  q: Pick<Question, "type" | "rubric">,
  first: ItemScores,
  second: ItemScores,
): (number | null)[] | null {
  if (q.type === "mcq") return first ?? null;
  if (!second?.some((x, i) => x !== null && !q.rubric[i]?.blank)) return null;
  return q.rubric.map((r, i) => (r.blank ? (first?.[i] ?? null) : (second[i] ?? null)));
}

/** Багш шалгах мөртэй (автомат биш) асуулт эсэх. */
export const needsTeacher = (q: Pick<Question, "type" | "rubric">) => q.type !== "mcq" && q.rubric.some((r) => !r.blank);

export type SecondScore = { total: number; graded: number; pending: number; diffs: number };

/** 2-р багшийн нийт оноо ба 1-р багшаас зөрсөн даалгаврын тоо. Оролцоогүй бол null. */
export function scoreSecond(
  questions: Question[],
  first: Map<string, ItemScores>,
  second: Map<string, ItemScores>,
): SecondScore | null {
  let total = 0, graded = 0, pending = 0, diffs = 0, any = false;
  for (const q of questions) {
    const s1 = first.get(q.id);
    const s2 = secondScores(q, s1, second.get(q.id));
    if (needsTeacher(q)) {
      if (s2) any = true;
      const sum2 = summarize(s2, itemCount(q));
      if (s2 && sum2.graded) {
        graded += 1;
        const sum1 = summarize(s1, itemCount(q));
        if (sum1.graded && sum1.score !== sum2.score) diffs += 1;
      } else pending += 1;
      total += sum2.score;
    } else total += summarize(s1, itemCount(q)).score;
  }
  return any ? { total, graded, pending, diffs } : null;
}

/** «1–4, 11» → ["1","2","3","4","11"] */
export function unitQuestions(spec: string): string[] {
  return spec.split(",").flatMap((part) => {
    const [a, b] = part.trim().split(/[–-]/).map((x) => Number(x.trim()));
    if (b === undefined || Number.isNaN(b)) return [String(a)];
    return Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
  });
}

/** Нэгж бүрийн бүлгийн дундаж гүйцэтгэл (%). Багшийн хөтчийн «Дүнгийн шинжилгээ». */
export function unitAverages(
  units: Unit[],
  questions: Question[],
  attempts: Map<string, ItemScores>[],
): { unit: Unit; percent: number | null }[] {
  return units.map((unit) => {
    const qs = unitQuestions(unit.questions)
      .map((n) => questions.find((q) => q.section === "A" && q.number === n))
      .filter((q): q is Question => !!q);
    if (attempts.length === 0 || unit.points === 0) return { unit, percent: null };
    const total = attempts.reduce(
      (sum, scores) => sum + qs.reduce((s, q) => s + summarize(scores.get(q.id), itemCount(q)).score, 0),
      0,
    );
    return { unit, percent: (total / (attempts.length * unit.points)) * 100 };
  });
}

/** Оноо 0-ээс дээд оноо хүртэл, 0.5-ын алхамтай эсэх. */
export function validItemScore(value: number | null, max: number): boolean {
  return value === null || (Number.isFinite(value) && value >= 0 && value <= max && Math.round(value * 2) === value * 2);
}

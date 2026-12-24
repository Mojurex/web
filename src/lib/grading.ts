import type { AcceptedAnswer, RubricItem, TypingSpec } from "@/content/types";
import { levelScore, typingStats, type TypingResponse } from "./typing";

export type QuestionType = "mcq" | "open" | "task";

export type Gradable = {
  type: QuestionType;
  points: number;
  answer_key: { answer?: string; key?: string; accepted?: { choice: string; points: number }[] };
  rubric: RubricItem[];
  /** Даалгаврын payload; шивэх дасгалын текстийг эндээс авна. */
  payload?: unknown;
};

export type Response = {
  choice?: string;
  blanks?: Record<string, string>;
  text?: string;
  typing?: TypingResponse;
};

// Латин, кирилл ижил харагддаг үсгүүд: сурагч аль гараар бичсэн ч тэнцүү гэж үзнэ.
const lookalikes: Record<string, string> = {
  a: "а", b: "в", c: "с", e: "е", h: "н", k: "к", m: "м", o: "о", p: "р", t: "т", x: "х", y: "у",
};

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[−–—]/g, "-")
    .replace(/[«»“”"']/g, "")
    .replace(/[abcehkmoptxy]/g, (ch) => lookalikes[ch])
    .replace(/\s+/g, " ")
    .trim();
}

/** Нүдний хариултыг рубрикийн accept хувилбаруудтай тулгана. */
export function matches(answer: string | undefined, accept: string[]): boolean {
  if (!answer?.trim()) return false;
  const got = normalize(answer);
  return accept.some((a) => {
    if (a.startsWith("~")) {
      return normalize(a.slice(1))
        .split(" ")
        .every((word) => got.includes(word));
    }
    return got.replace(/ /g, "") === normalize(a).replace(/ /g, "");
  });
}

/**
 * Рубрикийн мөр бүрийн автомат оноо. null = багш шалгана.
 * mcq бол ганц мөртэй (асуултын бүтэн оноо).
 */
/** Багшийн хүлээн зөвшөөрсөн хариултын оноо (байхгүй бол null). */
function acceptedPoints(answer: string | undefined, accepted: AcceptedAnswer[] | undefined): number | null {
  if (!answer?.trim() || !accepted?.length) return null;
  const got = normalize(answer).replace(/ /g, "");
  return accepted.find((a) => normalize(a.text).replace(/ /g, "") === got)?.points ?? null;
}

export function autoScore(q: Gradable, response: Response | undefined): (number | null)[] {
  if (q.type === "mcq") {
    const c = response?.choice;
    if (!c) return [0];
    if (c === q.answer_key.answer) return [q.points];
    return [q.answer_key.accepted?.find((a) => a.choice === c)?.points ?? 0];
  }
  const spec = (q.payload as { typing?: TypingSpec | null } | undefined)?.typing;
  const t = response?.typing;
  const stats = spec ? typingStats(spec.text, t?.typed ?? "", t?.elapsedMs ?? 0, spec.seconds * 1000) : null;
  return q.rubric.map((item) => {
    if (item.typing && stats) {
      return levelScore(item.typing.metric === "wpm" ? stats.wpm : stats.accuracy, item.typing.levels, stats.chars > 0);
    }
    if (item.blank && item.accept) {
      const answer = response?.blanks?.[item.blank];
      return matches(answer, item.accept) ? item.points : (acceptedPoints(answer, item.accepted) ?? 0);
    }
    return null;
  });
}

export type Learned = {
  answer_key: Gradable["answer_key"];
  rubric: RubricItem[];
  /** Шинээр хүлээн зөвшөөрсөн (эсвэл оноо нь өөрчлөгдсөн) мөрүүдийн индекс. */
  added: number[];
  /** Багш 0 өгч хассан мөрүүдийн индекс. */
  removed: number[];
};

/**
 * Багшийн өгсөн оноогоор автомат шалгадаг мөрүүдийн «хүлээн зөвшөөрсөн хариулт»-ыг шинэчилнэ.
 * Түлхүүртэй таарахгүй хариултад оноо өгвөл тэр хариултыг тухайн оноотой нь нэмнэ,
 * 0 өгвөл (өмнө нэмэгдсэн бол) хасна. Түлхүүртэй таарсан, хоосон хариултыг хөндөхгүй.
 */
export function learnAccepted(q: Gradable, response: Response | undefined, scores: (number | null)[]): Learned {
  const out: Learned = { answer_key: { ...q.answer_key }, rubric: q.rubric.map((r) => ({ ...r })), added: [], removed: [] };
  const upsert = <T,>(list: T[] | undefined, same: (x: T) => boolean, item: T | null): T[] | undefined => {
    const rest = (list ?? []).filter((x) => !same(x));
    const next = item ? [...rest, item] : rest;
    return next.length ? next : undefined;
  };

  if (q.type === "mcq") {
    const c = response?.choice;
    const s = scores[0];
    if (!c || c === q.answer_key.answer || s === null || s === undefined) return out;
    const before = q.answer_key.accepted?.find((a) => a.choice === c)?.points ?? 0;
    if (s === before) return out;
    out.answer_key.accepted = upsert(q.answer_key.accepted, (a) => a.choice === c, s > 0 ? { choice: c, points: s } : null);
    (s > 0 ? out.added : out.removed).push(0);
    return out;
  }

  q.rubric.forEach((item, i) => {
    if (!item.blank || !item.accept) return;
    const answer = response?.blanks?.[item.blank]?.trim();
    const s = scores[i];
    if (!answer || matches(answer, item.accept) || s === null || s === undefined) return;
    const before = acceptedPoints(answer, item.accepted) ?? 0;
    if (s === before) return;
    const key = normalize(answer).replace(/ /g, "");
    out.rubric[i].accepted = upsert(
      item.accepted,
      (a) => normalize(a.text).replace(/ /g, "") === key,
      s > 0 ? { text: answer, points: s } : null,
    );
    (s > 0 ? out.added : out.removed).push(i);
  });
  return out;
}

export type ScoreSummary = { score: number; graded: boolean };

export function summarize(itemScores: (number | null)[] | null | undefined, itemCount: number): ScoreSummary {
  const items = itemScores ?? [];
  const score = items.reduce<number>((s, x) => s + (x ?? 0), 0);
  const graded = items.length >= itemCount && items.slice(0, itemCount).every((x) => x !== null);
  return { score, graded };
}

/** Рубрикийн мөрийн тоо. mcq-д 1. */
export function itemCount(q: Pick<Gradable, "type" | "rubric">): number {
  return q.type === "mcq" ? 1 : q.rubric.length;
}

/**
 * Багшийн оноонд таарсан хариулт: бүтэн оноо авсан мөрийн хариултыг зөв хариултаар солино
 * (сонгох асуултад зөв сонголт, нүдэнд түлхүүрийн эхний хувилбар). Задгай даалгаврын бичвэр/код
 * талбарыг багшийн шалгадаг бүх мөр бүтэн оноотой бол жишиг хариултаар солино (бүх сурагчид
 * ижил). Аль хэдийн зөв, хоосон эсвэл бүтэн биш оноотой хариултыг, блок схем, зургийг хөндөхгүй.
 * original: сурагчийн анх бичсэн хариулт.
 */
export function correctedResponse<R extends Response>(q: Gradable, original: R, scores: (number | null)[]): R {
  if (q.type === "mcq") {
    const s = scores[0];
    const key = q.answer_key.answer;
    if (!key || !original.choice || original.choice === key || s === null || s === undefined || s < q.points) return original;
    return { ...original, choice: key };
  }
  const full = (i: number) => {
    const s = scores[i];
    return s !== null && s !== undefined && s >= q.rubric[i].points;
  };
  let blanks = original.blanks;
  q.rubric.forEach((item, i) => {
    if (!item.blank || !item.accept?.length || !full(i)) return;
    const answer = original.blanks?.[item.blank];
    if (!answer?.trim() || matches(answer, item.accept)) return;
    blanks = { ...blanks, [item.blank]: item.accept[0].replace(/^~/, "") };
  });
  let text = original.text;
  if (q.type === "open" && writesText(q.payload)) {
    const key = q.answer_key.key?.trim();
    const manual = q.rubric.flatMap((item, i) => (item.blank || item.typing ? [] : [i]));
    if (key && original.text?.trim() && manual.length && manual.every(full) && normalize(original.text) !== normalize(key)) {
      text = key;
    }
  }
  if (blanks === original.blanks && text === original.text) return original;
  return { ...original, blanks, text };
}

/** Задгай даалгаврын хариулт бичвэр эсвэл код талбарт бичигддэг эсэх (блок схем, зураг биш). */
function writesText(payload: unknown): boolean {
  const input = (payload as { input?: unknown } | undefined)?.input ?? "text";
  return input === "text" || (typeof input === "object" && input !== null && "code" in input);
}

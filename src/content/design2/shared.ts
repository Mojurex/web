// График дизайны ХӨ-2-ын туслах функцууд. gradeN.ts файлуудыг scratchpad/gd_convert.py
// docx-ийн текстээс үүсгэсэн; гараар засахдаа энэ бүтцийг хадгална.
import type { McqQuestion, OpenQuestion, RubricItem } from "../types";

/** 1 онооны 4 сонголттой асуулт (А, Б, В, Г). */
export const mcq = (n: string, prompt: string, options: string[], answer: string): McqQuestion => ({
  n,
  type: "mcq",
  points: 1,
  prompt,
  options: (["А", "Б", "В", "Г"] as const).map((k, i) => [k, options[i]] as [string, string]),
  answer,
});

/** Багш шалгах даалгавар. "drawing" бол зурах самбар + бичих талбар. */
export const open = (
  n: string,
  points: number,
  prompt: string,
  rubric: RubricItem[],
  key: string,
  input: OpenQuestion["input"] = "text",
): OpenQuestion => ({ n, type: "open", points, prompt, input, rubric, key });

export const designNotes = [
  "Хариулт ойролцоо утгатай, үндэслэлтэй бол зөвд тооцно.",
  "Зураг, нооргийн хувьд зургийн гоо сайхныг бус, шаардсан элемент, зарчим байгаа эсэхийг үнэлнэ.",
  "Хэсэгчлэн зөв гүйцэтгэлд шалгуурын оноог 0.5-ын нарийвчлалтайгаар хувь тэнцүүлэн өгнө. Хоосон орхисон бол 0.",
];

// ── 6–8-р ангийн ХӨ-2 (Яармаг салбар) ─────────────────────────────────────────
const letters = ["А", "Б", "В", "Г"] as const;
/** Кирилл үсгийг латинаар бичсэн ч зөвд тооцох хувилбарууд. */
const lookalike: Record<string, string> = { А: "A", В: "B", Г: "r", Е: "E", Н: "H", С: "C" };
const variantsOf = (s: string) => [s, `${s}.`, `${s})`, ...(lookalike[s] ? [lookalike[s]] : [])];

/** Шалгуурын мөр (багш үнэлнэ). */
export const item = (label: string, points: number): RubricItem => ({ label, points });

/** Автоматаар шалгах нүд. accept-ийн үсэг бүрт латин хувилбарыг нэмнэ. */
export const cell = (label: string, id: string, accept: string[], points = 1): RubricItem => ({
  label,
  points,
  blank: id,
  accept: accept.flatMap((a) => (a.length === 1 ? variantsOf(a) : [a])),
});

/** Оноог рубрикээс бодох багш/автомат даалгавар. */
export const task = (
  n: string,
  prompt: string,
  rubric: RubricItem[],
  key: string,
  input: OpenQuestion["input"] = "text",
  drawBg?: string,
): OpenQuestion => ({
  n,
  type: "open",
  points: rubric.reduce((s, r) => s + r.points, 0),
  prompt,
  input,
  ...(drawBg ? { drawBg } : {}),
  rubric,
  key,
});

/**
 * (а), (б) сонгох дэд асуултууд. Сурагч зөв үсгийг нүдэнд бичнэ, систем автоматаар шалгана
 * (дэд асуулт бүр 1 оноо). options = null бол сонголтыг зураг дээр (А–Г) харуулсан.
 */
export const choices = (
  n: string,
  intro: string,
  parts: [sub: string, prompt: string, options: string[] | null, answer: (typeof letters)[number]][],
): OpenQuestion => {
  const ids = ["a", "b", "c", "d"];
  const answerText = (options: string[] | null, a: string) => (options ? `${a}. ${options[letters.indexOf(a as never)]}` : a);
  const body = parts
    .map(([sub, prompt, options], i) => {
      const opts = options ? `\n\n${options.map((o, k) => `${letters[k]}. ${o}`).join("  \n")}` : "";
      return `**${sub}** ${prompt}${opts}\n\nЗөв хариултын үсэг: {{${ids[i]}}}`;
    })
    .join("\n\n");
  return task(
    n,
    intro ? `${intro}\n\n${body}` : body,
    parts.map(([sub, , options, answer], i) => ({
      label: `${sub} ${answerText(options, answer)}`,
      points: 1,
      blank: ids[i],
      accept: [...variantsOf(answer), ...(options ? [options[letters.indexOf(answer)]] : [])],
    })),
    parts.map(([sub, , options, answer]) => `${sub} ${answerText(options, answer)}`).join("; "),
    "none",
  );
};

/** Үнэлэх даалгавар (2 постерыг 3 шалгуураар харьцуулах + 1 санал). */
export const compare = (n: string, intro: string, image: string, criteria: string[], key: string, suggestion: string) =>
  task(
    n,
    `${intro}\n\n${image}\n\nБичих талбарт шалгуур бүрээр **аль нь илүү (А/Б)** болон **шалтгааныг (зураг дээрх ямар шинжээр нотлох вэ?)** бичээд, төгсгөлд нь **1 сайжруулах санал** бичнэ үү:\n\n${criteria.map((c) => `- ${c}: А/Б — шалтгаан`).join("\n")}\n- Сайжруулах санал (1):`,
    [
      item("Шалгуур 1–3: хувилбар + зураг дээрх бодит шинжээр нотолсон. 3 зөв — 2 оноо; 2 зөв — 1 оноо; 1 ба түүнээс цөөн — 0. Нотолгоогүй зөвхөн «А/Б» тооцогдохгүй.", 2),
      item("Санал: постерын бодит дутагдалд тулгуурласан, хэрэгжих боломжтой 1 санал. Ерөнхий («илүү сайхан болго») — 0.", 1),
    ],
    `${key}\n\nСанал (жишиг): ${suggestion}`,
  );

export const design68Notes = [
  "Сонгох даалгавар: зөв — 1 оноо; буруу, хоосон, хоёр үсэг — 0.",
  "Ноорог, тайлбарын жишиг хариулт нь нэг боломжит жишээ. Шалгуурт нийцсэн, зураг/өгөгдсөн элементэд тулгуурласан үндэслэлтэй хариултыг зөвд тооцно. Шалгуур бүр бүтэн оноотой, хэсэгчлэн өгөхгүй.",
  "Ангилах, дугаарлах нүдийг систем нүд тус бүрийг 0.5 оноогоор автоматаар шалгана.",
  "Тэнцэх босго 21 оноо (70%). 27–30 маш сайн, 24–26 сайн, 21–23 тэнцсэн, 15–20 дутуу, 0–14 тэнцээгүй.",
];

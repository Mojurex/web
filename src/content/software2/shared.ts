// «Программ хангамж» ХӨ-2 (Программ хангамж_ХӨ2_Материал)-ын туслах функцууд.
import type { McqQuestion, OpenQuestion, RubricItem } from "../types";

const letters = ["А", "Б", "В", "Г"] as const;
type Letter = (typeof letters)[number];

/** 1 онооны 4 сонголттой асуулт. */
export const mcq = (n: number, prompt: string, options: [string, string, string, string], answer: Letter): McqQuestion => ({
  n: String(n),
  type: "mcq",
  points: 1,
  prompt,
  options: letters.map((k, i) => [k, options[i]] as [string, string]),
  answer,
});

/** Багш шалгах даалгавар. Мөр бүр 1 оноо (string) эсвэл заасан оноотой. */
export const open = (
  n: number,
  prompt: string,
  rubric: (string | RubricItem)[],
  key: string,
  input: OpenQuestion["input"] = "text",
): OpenQuestion => {
  const items = rubric.map((r) => (typeof r === "string" ? { label: r, points: 1 } : r));
  return { n: String(n), type: "open", points: items.reduce((s, r) => s + r.points, 0), prompt, input, rubric: items, key };
};

/** Шалгуурын мөр (оноотой). */
export const item = (label: string, points: number): RubricItem => ({ label, points });

/** Автоматаар шалгах нүд (1 оноо). */
export const blank = (label: string, id: string, accept: string[]): RubricItem => ({ label, points: 1, blank: id, accept });

/**
 * (а), (б) гэсэн хэд хэдэн сонгох дэд асуулттай даалгавар. Сурагч дэд асуулт бүрт зөв
 * хариултын үсгийг нүдэнд бичнэ; систем автоматаар шалгана (дэд асуулт бүр 1 оноо).
 */
export const choices = (
  n: number,
  intro: string,
  parts: [sub: string, prompt: string, options: [string, string, string, string], answer: Letter][],
): OpenQuestion => {
  const ids = ["a", "b", "c", "d"];
  const body = parts
    .map(
      ([sub, prompt, options], i) =>
        `**${sub}** ${prompt}\n\n${options.map((o, k) => `${letters[k]}. ${o}`).join("  \n")}\n\nЗөв хариултын үсэг: {{${ids[i]}}}`,
    )
    .join("\n\n");
  return {
    n: String(n),
    type: "open",
    points: parts.length,
    prompt: `${intro}\n\n${body}`,
    input: "none",
    rubric: parts.map(([sub, , options, answer], i) => ({
      label: `${sub} ${answer} — ${options[letters.indexOf(answer)]}`,
      points: 1,
      blank: ids[i],
      accept: [answer, `${answer}.`, options[letters.indexOf(answer)]],
    })),
    key: parts.map(([sub, , options, answer]) => `${sub} ${answer} — ${options[letters.indexOf(answer)]}`).join("; "),
  };
};

export const software2Notes = [
  "Хэсэгчлэн зөв гүйцэтгэлд шалгуурын оноог тус тусад нь өгнө. Хоосон орхисон бол 0.",
  "Блок, командын нэрийн үсгийн жижиг алдааг оноонд тооцохгүй; бүтэц, дараалал, утгыг шалгуурын дагуу үнэлнэ.",
  "Шалгуурт заагаагүй боловч зөв ажиллах өөр шийдлийг ижил оноогоор үнэлнэ.",
  "Сонгох дэд асуултын (а), (б) нүдийг систем автоматаар шалгана; үсгийг латинаар бичсэн бол багш оноог засна.",
];

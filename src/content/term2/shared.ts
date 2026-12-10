// ХӨ-2 (2-р улирлын хөндлөнгийн шалгалт)-ын туслах функцууд. Цаасан шалгалтын
// PDF (materials/ХӨ-2/…) -ийг вэбэд хөрвүүлэхэд ашиглана.
import type { McqQuestion, OpenQuestion, RubricItem } from "../types";

/** 1 онооны 4 сонголттой асуулт. Сонголтууд А, Б, В, Г дарааллаар. */
export const mcq = (n: number, prompt: string, options: [string, string, string, string], answer: "А" | "Б" | "В" | "Г"): McqQuestion => ({
  n: String(n),
  type: "mcq",
  points: 1,
  prompt,
  options: (["А", "Б", "В", "Г"] as const).map((k, i) => [k, options[i]] as [string, string]),
  answer,
});

/** Задгай даалгавар. Шалгуур бүр 1 оноо (PDF-ийн хариултын түлхүүрийн дагуу). */
export const open = (
  n: number,
  prompt: string,
  rubric: (string | RubricItem)[],
  key: string,
  input: OpenQuestion["input"] = "text",
): OpenQuestion => {
  const items = rubric.map((r) => (typeof r === "string" ? { label: r, points: 1 } : r));
  return {
    n: String(n),
    type: "open",
    points: items.reduce((s, r) => s + r.points, 0),
    prompt,
    input,
    rubric: items,
    key,
  };
};

/** Автоматаар шалгах нүд (1 оноо). */
export const blank = (label: string, id: string, accept: string[]): RubricItem => ({ label, points: 1, blank: id, accept });

export const term2Notes = [
  "Хэсэгчлэн зөв гүйцэтгэлд шалгуурын оноог 0.5-ын нарийвчлалтайгаар хувь тэнцүүлэн өгнө. Хоосон орхисон бол 0.",
  "Код бичих задгай даалгаварт үсгийн жижиг алдааг оноонд тооцохгүй; бүтэц, дараалал, утгыг шалгуурын дагуу үнэлнэ.",
  "Нүдтэй даалгаврыг систем автоматаар шалгана; бичлэгийн өөр хэлбэрээр зөв бичсэн бол багш оноог засна.",
];

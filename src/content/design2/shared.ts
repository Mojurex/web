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

import type { ResponseInput, RubricItem, Tool, TypingSpec, Unit } from "@/content/types";
import type { TypingResponse } from "./typing";

export type Section = "A" | "B";

export type Exam = {
  id: string;
  grade: number;
  variant: "A" | "B";
  /** Хөндлөнгийн шалгалтын дугаар (1 = ХӨ-1, 2 = ХӨ-2). */
  term: number;
  subject: "programming" | "design" | "software";
  /** Шалгалт өгөх бүлгүүд. Хоосон бол тухайн ангийн бүх бүлэг. */
  classes: string[];
  title: string;
  topic: string;
  access_code: string;
  is_open: boolean;
  section_a_minutes: number;
  section_b_minutes: number;
  focus_limit: number;
  notes: string[];
  units: Unit[];
};

export type TaskPartPublic = { n: string; text: string; points: number };

export type TaskPayload = {
  title: string;
  tools: Tool[] | "offline";
  files: Record<string, string>;
  images: Record<string, string>;
  workspace: string | null;
  typing?: TypingSpec | null;
  parts: TaskPartPublic[];
};

export type McqPayload = { options: [string, string][] };
export type OpenPayload = { input: ResponseInput; /** "drawing" самбарын дэвсгэр зураг. */ bg?: string };

type Base = {
  id: string;
  exam_id: string;
  section: Section;
  position: number;
  number: string;
  points: number;
  prompt: string;
};

/** Сурагчид илгээх асуулт: answer_key, rubric агуулахгүй. */
export type PublicQuestion =
  | (Base & { type: "mcq"; payload: McqPayload })
  | (Base & { type: "open"; payload: OpenPayload })
  | (Base & { type: "task"; payload: TaskPayload });

export type TaskRubricItem = RubricItem & { part?: string };

export type Question = PublicQuestion & {
  /** accepted: сонгох асуултад багш оноо өгч хүлээн зөвшөөрсөн бусад сонголт. */
  answer_key: { answer?: string; key?: string; accepted?: { choice: string; points: number }[] };
  rubric: TaskRubricItem[];
};

export type FlowShape = "oval" | "io" | "process" | "decision";
export type FlowNode = { id: string; shape: FlowShape; text: string };

/** Зурах самбарын нэг зураас. t байхгүй бол чөлөөт зураас; p нь [x, y, x, y, …]. */
export type DrawStroke = { t?: "line" | "rect" | "ellipse" | "text"; c: string; w: number; p: number[]; s?: string };

export type AnswerResponse = {
  choice?: string;
  blanks?: Record<string, string>;
  text?: string;
  files?: Record<string, string>;
  flowchart?: FlowNode[];
  drawing?: DrawStroke[];
  notes?: string;
  typing?: TypingResponse;
};

export type Attempt = {
  id: string;
  exam_id: string;
  student_name: string;
  student_code: string;
  /** Анги, бүлэг, жишээ нь «6-2». Хуучин оролдлогод хоосон. */
  class_name: string;
  token_hash: string | null;
  section: Section | "done";
  a_started_at: Date;
  a_deadline: Date;
  a_submitted_at: Date | null;
  b_started_at: Date | null;
  b_deadline: Date | null;
  b_submitted_at: Date | null;
  note: string;
  focus_count: number;
  focus_log: FocusEvent[];
  ended_by_focus: boolean;
  created_at: Date;
};

/**
 * tab: өөр таб руу шилжсэн, цонхоо жижигрүүлсэн (хуудас харагдахгүй болсон) — тоологдоно.
 * window: хуудас харагдаж байгаа ч focus алдсан (хаягийн мөр, хөтчийн popup, өөр програм) —
 * зөвхөн багшид харагдана.
 */
export type FocusKind = "tab" | "window";

/**
 * Сурагч шалгалтын цонхноос гарсан нэг тохиолдол. awayMs нь буцаж ирэхэд бөглөгдөнө.
 * kind, id-гүй хуучин бичлэг нь tab гэсэн үг.
 */
export type FocusEvent = { at: string; section: Section; kind?: FocusKind; id?: string; awayMs?: number };

export type AnswerRow = {
  attempt_id: string;
  question_id: string;
  response: AnswerResponse;
  item_scores: (number | null)[] | null;
  /** 2-р багшийн оноо. Автомат (blank) мөр, mcq-д ашиглахгүй. */
  item_scores_2: (number | null)[] | null;
  /** Багш оноо өгч хариултыг зөв хариулт болгосон бол сурагчийн анх бичсэн хариулт. */
  original_response: AnswerResponse | null;
  comment: string;
  updated_at: Date;
};

export const isOnlineTask = (q: PublicQuestion) => q.type === "task" && q.payload.tools !== "offline";

/**
 * Ижил workspace-тэй даалгаврууд нэг хариултыг хуваалцана; хариулт нь бүлгийн
 * эхний даалгаврын id-аар хадгалагдана.
 */
export function workspaceOwner<Q extends PublicQuestion>(questions: Q[], q: Q): Q {
  if (q.type !== "task" || !q.payload.workspace) return q;
  return questions.find((o) => o.type === "task" && o.payload.workspace === q.payload.workspace) ?? q;
}

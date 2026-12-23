// Шалгалтын агуулгын бүтэц. materials/ доторх PDF-ээс гараар хөрвүүлсэн.

export type Variant = "A" | "B";

/** Рубрикийн нэг мөр. `blank` заасан бол тухайн нүдийг автоматаар шалгана. */
export type RubricItem = {
  label: string;
  points: number;
  /** Prompt доторх {{id}} нүдний id. */
  blank?: string;
  /**
   * Зөв хариултын хувилбарууд. Энгийн мөр бол яг тэнцүү (зай, том жижиг үсэг,
   * хасах тэмдгийг ялгахгүй). "~" -ээр эхэлбэл доторх бүх үг агуулагдсан эсэхийг шалгана.
   */
  accept?: string[];
  /**
   * Багш үнэлэхдээ оноо өгч хүлээн зөвшөөрсөн бусад хариултууд (бүтэн эсвэл хагас оноотой).
   * Ижил хариулт бичсэн сурагч энэ оноог автоматаар авна. Апп өөрөө нэмдэг.
   */
  accepted?: AcceptedAnswer[];
  /** Шивэх дасгалын хурд (үг/мин) эсвэл нарийвчлал (%)-аар шатлан автоматаар өгнө. */
  typing?: { metric: "wpm" | "accuracy"; levels: [min: number, points: number][] };
};

export type AcceptedAnswer = { text: string; points: number };

export type ResponseInput =
  | "text"
  | "none"
  | "flowchart"
  | "drawing"
  | { code: "python" | "html" | "css" | "jsx" };

export type McqQuestion = {
  n: string;
  type: "mcq";
  points: number;
  prompt: string;
  options: [string, string][];
  answer: string;
};

export type OpenQuestion = {
  n: string;
  type: "open";
  points: number;
  /** Markdown. {{id}} нь сурагчийн бөглөх нүд. */
  prompt: string;
  /** Нүднээс гадна хариулт бичих талбар. Анхдагч нь "text". */
  input?: ResponseInput;
  /** "drawing" самбарын дэвсгэр зураг (/tasks/...), сурагч зураг дээр шууд зурна. */
  drawBg?: string;
  rubric: RubricItem[];
  /** Багшид харагдах жишиг хариулт. */
  key: string;
};

export type Question = McqQuestion | OpenQuestion;

export type Tool = "python" | "web" | "react" | "flowchart" | "notes" | "typing";

export type TypingSpec = { text: string; seconds: number };

export type TaskPart = {
  n: string;
  text: string;
  points: number;
  rubric: RubricItem[];
};

export type PracticalTask = {
  n: string;
  title: string;
  points: number;
  /** Markdown. */
  prompt: string;
  /** offline = вэбээр өгөхгүй, багш оноог гараар оруулна. */
  tools: Tool[] | "offline";
  /** Засварлагчийн эхлэх файлууд. */
  files?: Record<string, string>;
  /** Ижил workspace-тэй даалгаврууд нэг засварлагч, нэг хариултыг хуваалцана. */
  workspace?: string;
  /** Хуудсанд ашиглах бэлэн зургууд: файлын нэр → дүрслэх emoji. */
  images?: Record<string, string>;
  /** tools-д "typing" байвал: шивэх текст ба хугацаа. */
  typing?: TypingSpec;
  parts: TaskPart[];
  key?: string;
};

export type Unit = { name: string; questions: string; points: number };

export type ExamVariant = {
  sectionA: Question[];
  sectionB: PracticalTask[];
  units: Unit[];
};

export type Subject = "programming" | "design" | "software";

export const subjectNames: Record<Subject, string> = {
  programming: "Программчлал",
  design: "График дизайн",
  software: "Программ хангамж",
};

export type GradeContent = {
  grade: number;
  /** Хичээл. Анхдагч programming. */
  subject?: Subject;
  /** Хөндлөнгийн шалгалтын дугаар. Анхдагч 1 (А 40 + Б 60 оноо); 2 бол зөвхөн А хэсэг, 30 оноо. */
  term?: number;
  /** Шалгалт өгөх бүлгүүд. Заагаагүй бол тухайн ангийн бүх бүлэг. */
  classes?: string[];
  roman: string;
  topic: string;
  /** ХӨ-2+: А хэсгийн нийт оноо (анхдагч 30). */
  sectionAPoints?: number;
  sectionAMinutes: number;
  sectionBMinutes: number;
  /** Багшийн хөтчийн ерөнхий үнэлгээний заавар. */
  notes: string[];
  variants: Record<Variant, ExamVariant>;
};

"use server";

import type { ResponseInput } from "@/content/types";
import { newAccessCode } from "@/lib/content-to-db";
import { padScores, requireTeacher } from "@/lib/admin";
import { sql } from "@/lib/db";
import { endAttempt } from "@/lib/exam";
import { autoScore, correctedResponse, learnAccepted } from "@/lib/grading";
import { hashPassword, verifyPassword } from "@/lib/password";
import { validItemScore } from "@/lib/scoring";
import { clearTeacherSession, setTeacherSession } from "@/lib/session";
import type { AnswerResponse, Attempt, Question, TaskRubricItem } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/** values: алдаа гарсан үед формын утгыг сэргээнэ (React 19 action-ийн дараа формыг цэвэрлэдэг). */
export type FormState = { error?: string; ok?: string; values?: Record<string, string> };

export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const [t] = await sql<{ id: string; password_hash: string }[]>`
    select id, password_hash from teachers where email = ${email}`;
  if (!t || !(await verifyPassword(password, t.password_hash))) {
    return { error: "Имэйл эсвэл нууц үг буруу байна.", values: { email } };
  }
  await setTeacherSession(t.id);
  redirect("/admin");
}

export async function logoutAction() {
  await clearTeacherSession();
  redirect("/admin/login");
}

// ── Шалгалт ──────────────────────────────────────────────────────────

export async function setExamOpen(examId: string, open: boolean) {
  await requireTeacher();
  await sql`update exams set is_open = ${open} where id = ${examId}`;
  revalidatePath("/admin", "layout");
}

export async function regenerateCode(examId: string) {
  await requireTeacher();
  await sql`update exams set access_code = ${newAccessCode()} where id = ${examId}`;
  revalidatePath("/admin", "layout");
}

export async function updateExamSettings(examId: string, _prev: FormState, form: FormData): Promise<FormState> {
  await requireTeacher();
  const a = Number(form.get("section_a_minutes"));
  const b = Number(form.get("section_b_minutes"));
  const focus = Number(form.get("focus_limit"));
  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "Гарчиг хоосон байж болохгүй." };
  // Б хэсэггүй шалгалтад (ХӨ-2) Б-ийн хугацаа 0 байж болно.
  if (!(Number.isInteger(a) && a >= 1 && a <= 300 && Number.isInteger(b) && b >= 0 && b <= 300)) {
    return { error: "Хугацаа 1–300 минутын бүхэл тоо байна (Б хэсэггүй бол 0)." };
  }
  if (!Number.isInteger(focus) || focus < 0 || focus > 20) return { error: "Цонх солих хязгаар 0–20 байна." };
  await sql`
    update exams set title = ${title}, section_a_minutes = ${a}, section_b_minutes = ${b}, focus_limit = ${focus}
    where id = ${examId}`;
  revalidatePath("/admin", "layout");
  return { ok: "Хадгалагдлаа." };
}

// ── Сурагчийн оролдлого ─────────────────────────────────────────────

export async function allowRelogin(attemptId: string) {
  await requireTeacher();
  await sql`update attempts set token_hash = null where id = ${attemptId}`;
  revalidatePath("/admin", "layout");
}

export async function extendTime(attemptId: string, minutes: number) {
  await requireTeacher();
  const m = Math.max(1, Math.min(60, Math.round(minutes)));
  await sql`
    update attempts set
      a_deadline = case when section = 'A' then greatest(a_deadline, now()) + make_interval(mins => ${m}) else a_deadline end,
      b_deadline = case when section = 'B' then greatest(b_deadline, now()) + make_interval(mins => ${m}) else b_deadline end,
      note = trim(note || ' Хугацаа ' || ${m}::text || ' мин сунгасан.')
    where id = ${attemptId}`;
  revalidatePath("/admin", "layout");
}

export async function forceSubmit(attemptId: string) {
  await requireTeacher();
  const [attempt] = await sql<Attempt[]>`select * from attempts where id = ${attemptId}`;
  if (!attempt) return;
  await endAttempt(attempt);
  revalidatePath("/admin", "layout");
}

/**
 * Б хэсгийг өгөлгүй дууссан сурагчдад (жишээ нь Б хэсэг офлайн байх үед өгсөн) Б хэсгийг
 * нээнэ. Цаг нь сурагч хуудсаа нээхэд эхэлнэ. Cookie нь хүчингүй болсон байж болох тул
 * код, сурагчийн кодоороо дахин орох боломжтой болгоно.
 */
export async function openSectionB(examId: string): Promise<number> {
  await requireTeacher();
  const rows = await sql`
    update attempts a set section = 'B', b_started_at = null, b_deadline = null, b_submitted_at = null,
      token_hash = null, note = trim(a.note || ' Б хэсгийг багш дараа нь нээв.')
    where a.exam_id = ${examId} and a.section = 'done' and a.b_started_at is null and not a.ended_by_focus
      and exists (
        select 1 from questions q
        where q.exam_id = a.exam_id and q.section = 'B' and q.type = 'task' and q.payload->>'tools' <> 'offline')
    returning a.id`;
  revalidatePath("/admin", "layout");
  return rows.length;
}

/** Санамсаргүй гарсан тохиолдолд цонх солих тоолуурыг тэглэнэ (бүртгэл хадгалагдана). */
export async function resetFocus(attemptId: string) {
  await requireTeacher();
  await sql`
    update attempts set focus_count = 0, note = trim(note || ' Таб солих тоолуурыг багш тэглэв.')
    where id = ${attemptId}`;
  revalidatePath("/admin", "layout");
}

/**
 * Таб сольсны улмаас автоматаар дуусгагдсан шалгалтыг дахин нээнэ: дуусгагдах үед байсан
 * хэсэг рүү нь буцааж, тэр үед үлдсэн хугацааг (хамгийн багадаа 3 минут) дахин өгнө.
 * Тоолуур 0 болж, сурагч кодоороо аль ч төхөөрөмжөөс дахин орно. Хариултууд хэвээр.
 */
export async function reopenAttempt(attemptId: string) {
  await requireTeacher();
  const [a] = await sql<Attempt[]>`select * from attempts where id = ${attemptId}`;
  if (!a || a.section !== "done" || !a.ended_by_focus) return;
  const inB = a.focus_log.at(-1)?.section === "B" && a.b_deadline && a.b_submitted_at;
  const note = " Багш шалгалтыг дахин нээв.";
  if (inB) {
    await sql`
      update attempts set section = 'B', b_submitted_at = null,
        b_deadline = now() + greatest(b_deadline - b_submitted_at, interval '3 minutes'),
        focus_count = 0, ended_by_focus = false, token_hash = null, note = trim(note || ${note})
      where id = ${a.id}`;
  } else {
    await sql`
      update attempts set section = 'A', a_submitted_at = null,
        a_deadline = now() + greatest(a_deadline - coalesce(a_submitted_at, now()), interval '3 minutes'),
        b_started_at = null, b_deadline = null, b_submitted_at = null,
        focus_count = 0, ended_by_focus = false, token_hash = null, note = trim(note || ${note})
      where id = ${a.id}`;
  }
  revalidatePath("/admin", "layout");
}

export async function deleteAttempt(attemptId: string, examId: string) {
  await requireTeacher();
  await sql`delete from attempts where id = ${attemptId}`;
  revalidatePath("/admin", "layout");
  redirect(`/admin/exams/${examId}`);
}

export async function saveNote(attemptId: string, note: string) {
  await requireTeacher();
  await sql`update attempts set note = ${note.slice(0, 1000)} where id = ${attemptId}`;
  revalidatePath("/admin", "layout");
}

// ── Үнэлгээ ─────────────────────────────────────────────────────────

export async function saveGrade(
  attemptId: string,
  questionId: string,
  scores: (number | null)[],
  comment: string,
  grader: 1 | 2 = 1,
): Promise<FormState> {
  await requireTeacher();
  const [q] = await sql<Question[]>`
    select q.* from questions q join attempts a on a.exam_id = q.exam_id
    where q.id = ${questionId} and a.id = ${attemptId}`;
  if (!q) return { error: "Асуулт олдсонгүй." };
  const padded = padScores(q, scores);
  const maxes = q.type === "mcq" ? [q.points] : q.rubric.map((r) => r.points);
  if (!padded.every((s, i) => validItemScore(s, maxes[i]))) {
    return { error: "Оноо 0-ээс шалгуурын дээд оноо хүртэл, 0.5-ын алхамтай байна." };
  }
  if (grader === 2) {
    if (q.type === "mcq") return { error: "Сонгох асуултыг систем шалгадаг." };
    // Автомат мөрийг 2-р багш өөрчлөхгүй (1-р багшийнхаас авна).
    const own = padded.map((s, i) => (q.rubric[i]?.blank ? null : s));
    await sql`
      insert into answers (attempt_id, question_id, item_scores_2)
      values (${attemptId}, ${questionId}, ${sql.json(own)})
      on conflict (attempt_id, question_id) do update set item_scores_2 = excluded.item_scores_2`;
    revalidatePath("/admin", "layout");
    return { ok: "Хадгалагдлаа." };
  }
  const [row] = await sql<AnswerState[]>`
    insert into answers (attempt_id, question_id, item_scores, comment)
    values (${attemptId}, ${questionId}, ${sql.json(padded)}, ${comment.slice(0, 2000)})
    on conflict (attempt_id, question_id)
    do update set item_scores = excluded.item_scores, comment = excluded.comment
    returning attempt_id, response, original_response, item_scores`;
  // Сурагчийн анх бичсэнээр (өмнө зассан бол original_response) тооцно.
  const learned = await learnFromGrade(q, attemptId, row.original_response ?? row.response, padded);
  await applyCorrections(q, [row]);
  revalidatePath("/admin", "layout");
  return { ok: learned ? `Хадгалагдлаа. ${learned}` : "Хадгалагдлаа." };
}

type AnswerState = {
  attempt_id: string;
  response: AnswerResponse;
  original_response: AnswerResponse | null;
  item_scores: (number | null)[];
};

/**
 * Багшийн оноонд таарсан хариулт болгоно: бүтэн оноо авсан мөрийн хариулт зөв хариулт болж
 * солигдож, анх бичсэн нь original_response-д үлдэнэ. Оноо буурвал анхны хариулт сэргэнэ.
 * Шалгалтаа дуусгасан сурагчдад л (шалгалтын үеэр автомат хадгалалттай зөрчилдөхгүйн тулд).
 */
async function applyCorrections(q: Question, rows: AnswerState[]) {
  const updates = rows.flatMap((r): { attempt_id: string; response: AnswerResponse; original_response: AnswerResponse | null }[] => {
    const base = r.original_response ?? r.response;
    const fixed = correctedResponse(q, base, r.item_scores);
    if (fixed !== base) return [{ attempt_id: r.attempt_id, response: fixed, original_response: base }];
    return r.original_response ? [{ attempt_id: r.attempt_id, response: base, original_response: null }] : [];
  });
  if (!updates.length) return;
  await sql`
    update answers x set response = u.response, original_response = u.original_response
    from jsonb_to_recordset(${sql.json(updates as never)}) as u(attempt_id uuid, response jsonb, original_response jsonb)
    where x.question_id = ${q.id} and x.attempt_id = u.attempt_id
      and exists (select 1 from attempts a where a.id = x.attempt_id and a.section = 'done')`;
}

/**
 * Багш түлхүүрээс өөр хариултад оноо өгвөл түүнийг асуултын «хүлээн зөвшөөрсөн хариулт»-д
 * нэмж, ижил хариулттай бусад сурагчдын 0 оноог тэр оноо хүртэл өсгөнө (хэзээ ч бууруулахгүй),
 * тэдний хариултыг ч оноонд таарсан хариулт болгоно. Багш 0 болговол жагсаалтаас хасна.
 * Тайлбар мессеж буцаана (өөрчлөлтгүй бол null).
 */
async function learnFromGrade(q: Question, attemptId: string, response: AnswerResponse, scores: (number | null)[]) {
  const l = learnAccepted(q, response, scores);
  if (!l.added.length && !l.removed.length) return null;
  await sql`
    update questions set answer_key = ${sql.json(l.answer_key as never)}, rubric = ${sql.json(l.rubric as never)}
    where id = ${q.id}`;
  if (!l.added.length) return "Энэ хариултыг хүлээн зөвшөөрсөн хариултаас хаслаа.";

  const updated = { ...q, answer_key: l.answer_key, rubric: l.rubric } as Question;
  const others = await sql<AnswerState[]>`
    select attempt_id, response, original_response, item_scores from answers
    where question_id = ${q.id} and attempt_id <> ${attemptId} and item_scores is not null`;
  const raised = others.flatMap((o) => {
    const auto = autoScore(updated, o.original_response ?? o.response);
    const next = [...o.item_scores];
    let changed = false;
    for (const i of l.added) {
      if (next[i] === 0 && (auto[i] ?? 0) > 0) {
        next[i] = auto[i];
        changed = true;
      }
    }
    return changed ? [{ ...o, item_scores: next }] : [];
  });
  if (raised.length) {
    await sql`
      update answers x set item_scores = r.item_scores
      from jsonb_to_recordset(${sql.json(raised.map((r) => ({ attempt_id: r.attempt_id, item_scores: r.item_scores })) as never)})
        as r(attempt_id uuid, item_scores jsonb)
      where x.question_id = ${q.id} and x.attempt_id = r.attempt_id`;
    await applyCorrections(updated, raised);
  }
  return `Энэ хариултыг зөв хариултад нэмлээ${raised.length ? `, ижил хариулттай ${raised.length} сурагчийн оноо нэмэгдлээ` : ""}.`;
}

// ── Асуулт засах ────────────────────────────────────────────────────

export type QuestionDraft = {
  id?: string;
  examId: string;
  section: "A" | "B";
  type: "mcq" | "open" | "task";
  number: string;
  points: number;
  prompt: string;
  options?: [string, string][];
  answer?: string;
  input?: ResponseInput;
  rubric?: TaskRubricItem[];
  key?: string;
  /** task: payload-ийн бусад хэсэг (title, tools, files, images, workspace, parts). */
  task?: Record<string, unknown>;
};

function draftError(d: QuestionDraft): string | null {
  if (!d.number.trim()) return "Дугаар хоосон байна.";
  if (!d.prompt.trim()) return "Асуултын бичвэр хоосон байна.";
  if (!(d.points > 0)) return "Оноо 0-ээс их байна.";
  if (d.type === "mcq") {
    const opts = d.options ?? [];
    if (opts.length < 2 || opts.some(([k, t]) => !k.trim() || !t.trim())) return "Хамгийн багадаа 2 бөглөсөн сонголт хэрэгтэй.";
    if (!opts.some(([k]) => k === d.answer)) return "Зөв хариултыг сонгоно уу.";
    return null;
  }
  const rubric = d.rubric ?? [];
  if (rubric.length === 0) return "Шалгуур (рубрик) дор хаяж нэг мөртэй байна.";
  if (rubric.some((r) => !r.label.trim() || !(r.points > 0))) return "Шалгуур бүр нэр, 0-ээс их оноотой байна.";
  const sum = rubric.reduce((s, r) => s + r.points, 0);
  if (Math.abs(sum - d.points) > 1e-9) return `Шалгууруудын нийлбэр (${sum}) асуултын оноотой (${d.points}) тэнцүү байх ёстой.`;
  if (rubric.some((r) => r.blank && !r.accept?.length)) return "Автомат шалгах нүд бүрт зөв хариулт бичнэ үү.";
  if (d.type === "task") {
    const parts = (d.task?.parts ?? []) as { n: string; points: number }[];
    if (parts.length === 0 || parts.some((p) => !p.n.trim())) return "Даалгавар дор хаяж нэг дугаартай хэсэгтэй байна.";
    const partSum = parts.reduce((s, p) => s + p.points, 0);
    if (Math.abs(partSum - d.points) > 1e-9) return `Хэсгүүдийн нийлбэр (${partSum}) даалгаврын оноотой (${d.points}) тэнцүү байх ёстой.`;
    if (!d.task?.title) return "Даалгаврын гарчиг хоосон байна.";
    const tools = d.task.tools;
    if (tools !== "offline" && (!Array.isArray(tools) || tools.length === 0)) return "Ажлын орчноо сонгоно уу.";
    if (Array.isArray(tools) && tools.includes("typing")) {
      const typing = d.task.typing as { text?: string; seconds?: number } | null | undefined;
      if (!typing?.text?.trim()) return "Шивэх текстээ бичнэ үү.";
      if (!(Number(typing.seconds) >= 30 && Number(typing.seconds) <= 1800)) return "Шивэх хугацаа 30–1800 секунд байна.";
    }
  }
  return null;
}

export async function saveQuestion(d: QuestionDraft): Promise<FormState & { id?: string }> {
  await requireTeacher();
  const error = draftError(d);
  if (error) return { error };
  const payload =
    d.type === "mcq" ? { options: d.options } : d.type === "open" ? { input: d.input ?? "text" } : (d.task ?? {});
  const answerKey: Question["answer_key"] = d.type === "mcq" ? { answer: d.answer } : { key: d.key ?? "" };
  const rubric = d.type === "mcq" ? [] : (d.rubric ?? []);
  let id = d.id;
  if (id && d.type === "mcq") {
    // Үнэлгээнээс хүлээн зөвшөөрсөн сонголтуудыг хадгална (шинэ зөв хариулт ба устсан сонголтоос бусад).
    const [old] = await sql<{ answer_key: Question["answer_key"] }[]>`select answer_key from questions where id = ${id}`;
    const keys = new Set((d.options ?? []).map(([k]) => k));
    const kept = old?.answer_key.accepted?.filter((a) => a.choice !== d.answer && keys.has(a.choice));
    if (kept?.length) answerKey.accepted = kept;
  }
  if (id) {
    await sql`
      update questions set number = ${d.number.trim()}, points = ${d.points}, prompt = ${d.prompt},
        payload = ${sql.json(payload as never)}, answer_key = ${sql.json(answerKey as never)}, rubric = ${sql.json(rubric as never)}
      where id = ${id} and exam_id = ${d.examId}`;
  } else {
    const [row] = await sql<{ id: string }[]>`
      insert into questions (exam_id, section, position, number, type, points, prompt, payload, answer_key, rubric)
      values (${d.examId}, ${d.section},
        (select coalesce(max(position) + 1, 0) from questions where exam_id = ${d.examId} and section = ${d.section}),
        ${d.number.trim()}, ${d.type}, ${d.points}, ${d.prompt},
        ${sql.json(payload as never)}, ${sql.json(answerKey as never)}, ${sql.json(rubric as never)})
      returning id`;
    id = row.id;
  }
  revalidatePath("/admin", "layout");
  return { ok: "Хадгалагдлаа.", id };
}

export async function deleteQuestion(questionId: string, examId: string) {
  await requireTeacher();
  await sql`delete from questions where id = ${questionId} and exam_id = ${examId}`;
  revalidatePath("/admin", "layout");
  redirect(`/admin/exams/${examId}?tab=questions`);
}

export async function moveQuestion(questionId: string, direction: -1 | 1) {
  await requireTeacher();
  await sql.begin(async (tx) => {
    const [q] = await tx<Question[]>`select * from questions where id = ${questionId}`;
    if (!q) return;
    const [other] =
      direction < 0
        ? await tx<Question[]>`
            select * from questions where exam_id = ${q.exam_id} and section = ${q.section} and position < ${q.position}
            order by position desc limit 1`
        : await tx<Question[]>`
            select * from questions where exam_id = ${q.exam_id} and section = ${q.section} and position > ${q.position}
            order by position limit 1`;
    if (!other) return;
    await tx`update questions set position = ${other.position} where id = ${q.id}`;
    await tx`update questions set position = ${q.position} where id = ${other.id}`;
  });
  revalidatePath("/admin", "layout");
}

// ── Багш нар ────────────────────────────────────────────────────────

export async function addTeacher(_prev: FormState, form: FormData): Promise<FormState> {
  await requireTeacher();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const values = { email, name };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Имэйл буруу байна.", values };
  if (!name) return { error: "Нэрээ оруулна уу.", values };
  if (password.length < 8) return { error: "Нууц үг дор хаяж 8 тэмдэгт байна.", values };
  const [exists] = await sql`select 1 from teachers where email = ${email}`;
  if (exists) return { error: "Энэ имэйлтэй багш бүртгэлтэй байна.", values };
  await sql`insert into teachers (email, name, password_hash) values (${email}, ${name}, ${await hashPassword(password)})`;
  revalidatePath("/admin/teachers");
  return { ok: `${name} нэмэгдлээ.` };
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireTeacher();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const [t] = await sql<{ password_hash: string }[]>`select password_hash from teachers where id = ${me.id}`;
  if (!(await verifyPassword(current, t.password_hash))) return { error: "Одоогийн нууц үг буруу байна." };
  if (next.length < 8) return { error: "Шинэ нууц үг дор хаяж 8 тэмдэгт байна." };
  await sql`update teachers set password_hash = ${await hashPassword(next)} where id = ${me.id}`;
  return { ok: "Нууц үг солигдлоо." };
}

export async function removeTeacher(teacherId: string) {
  const me = await requireTeacher();
  if (teacherId === me.id) return;
  await sql`delete from teachers where id = ${teacherId}`;
  revalidatePath("/admin/teachers");
}

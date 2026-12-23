import { attemptAnswers, padScores } from "@/lib/admin";
import { sql } from "@/lib/db";
import { fullQuestions, getExam, hasOwnCode } from "@/lib/exam";
import { needsTeacher, scoreAttempt, scoreSecond, secondScores } from "@/lib/scoring";
import type { Attempt } from "@/lib/types";
import { isOnlineTask, workspaceOwner } from "@/lib/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AttemptHeaderActions, FocusLog, GradeCard, McqTable } from "./Grading";

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export default async function AttemptPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ grader?: string }>;
}) {
  const { id } = await params;
  const grader = (await searchParams).grader === "2" ? 2 : 1;
  const [attempt] = await sql<Attempt[]>`select * from attempts where id = ${id}`;
  if (!attempt) notFound();
  const exam = (await getExam(attempt.exam_id))!;
  const questions = await fullQuestions(exam.id);
  const answers = await attemptAnswers(id);
  const first = new Map([...answers].map(([k, v]) => [k, v.item_scores]));
  const score = scoreAttempt(questions, first);
  const score2 = scoreSecond(questions, first, new Map([...answers].map(([k, v]) => [k, v.item_scores_2])));
  const hasOpen = questions.some(needsTeacher);

  const [next] = await sql<{ id: string }[]>`
    select id from attempts
    where exam_id = ${exam.id} and section = 'done' and id <> ${id} and student_name > ${attempt.student_name}
    order by student_name limit 1`;

  const mcqs = questions.filter((q) => q.type === "mcq");
  const others = questions.filter((q) => q.type !== "mcq");

  return (
    <main className="flex flex-col gap-6">
      <div>
        <Link href={`/admin/exams/${exam.id}`} className="text-sm text-indigo hover:underline">
          ← {exam.title}
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{attempt.student_name}</h1>
            <p className="text-muted">
              {attempt.class_name && `${attempt.class_name} бүлэг · `}
              {hasOwnCode(attempt) && `Сурагчийн код ${attempt.student_code} · `}
              {attempt.section === "done" ? "Шалгалт дууссан" : `${attempt.section === "A" ? "А" : "Б"} хэсгийг өгч байна`}
            </p>
          </div>
          <dl className="flex gap-6 text-right">
            <div>
              <dt className="text-sm text-muted">А хэсэг</dt>
              <dd className="font-mono text-xl font-bold tabular-nums">
                {fmt(score.A.score)}/{score.A.max}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Б хэсэг</dt>
              <dd className="font-mono text-xl font-bold tabular-nums">
                {fmt(score.B.score)}/{score.B.max}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Нийт{score2 ? " · 1-р багш" : ""}</dt>
              <dd className="font-mono text-3xl font-bold text-indigo tabular-nums">{fmt(score.total)}</dd>
            </div>
            {score2 && (
              <div>
                <dt className="text-sm text-muted">2-р багш</dt>
                <dd className="font-mono text-3xl font-bold tabular-nums">{fmt(score2.total)}</dd>
              </div>
            )}
          </dl>
        </div>
        <p className={`mt-3 text-sm ${score.pending ? "text-warn" : "text-good"}`}>
          {score.pending ? `${score.pending} даалгаврыг шалгах шаардлагатай.` : "Бүх даалгаврыг шалгасан."}
          {score2 && (
            <span className={score2.diffs ? "font-semibold text-warn" : "text-muted"}>
              {" "}
              2-р багш: {score2.graded} даалгавар шалгасан
              {score2.pending ? `, ${score2.pending} үлдсэн` : ""}
              {score2.diffs ? ` · ${score2.diffs} даалгаварт оноо зөрсөн` : " · зөрүүгүй"}.
            </span>
          )}
        </p>
        {hasOpen && (
          <nav className="mt-3 flex flex-wrap items-center gap-2 text-sm" aria-label="Дүгнэж буй багш">
            <span className="text-muted">Дүгнэж буй:</span>
            {([1, 2] as const).map((g) => (
              <Link
                key={g}
                href={g === 1 ? `/admin/attempts/${id}` : `/admin/attempts/${id}?grader=2`}
                className={`rounded-full border px-3 py-1 font-semibold ${
                  grader === g ? "border-indigo bg-indigo text-white" : "border-line bg-surface text-ink hover:bg-tint"
                }`}
                aria-current={grader === g ? "page" : undefined}
              >
                {g}-р багш
              </Link>
            ))}
            <span className="text-muted">
              {grader === 1 ? "Албан ёсны дүн нь 1-р багшийн оноо." : "2-р багшийн оноо тусдаа хадгалагдана, албан ёсны дүнг өөрчлөхгүй."}
            </span>
          </nav>
        )}
        <AttemptHeaderActions attemptId={attempt.id} examId={exam.id} note={attempt.note} nextId={next?.id} grader={grader} />
      </div>

      {attempt.focus_log.length > 0 && (
        <FocusLog
          attemptId={attempt.id}
          log={attempt.focus_log}
          count={attempt.focus_count}
          limit={exam.focus_limit}
          ended={attempt.ended_by_focus}
          canReset={attempt.section !== "done" && attempt.focus_count > 0}
        />
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold">Олон сонголттой</h2>
        <McqTable
          attemptId={attempt.id}
          rows={mcqs.map((q) => ({
            id: q.id,
            number: q.number,
            points: q.points,
            prompt: q.prompt,
            options: q.type === "mcq" ? q.payload.options : [],
            answer: q.answer_key.answer ?? "",
            choice: answers.get(q.id)?.response.choice ?? null,
            original: answers.get(q.id)?.original_response?.choice ?? null,
            score: padScores(q, answers.get(q.id)?.item_scores)[0],
          }))}
        />
      </section>

      {(["A", "B"] as const).map((section) => {
        const qs = others.filter((q) => q.section === section);
        if (qs.length === 0) return null;
        return (
          <section key={section} className="flex flex-col gap-4">
            <h2 className="text-xl font-bold">{section === "A" ? "Задгай даалгавар" : "Практик"}</h2>
            {qs.map((q) => {
              const owner = workspaceOwner(questions, q);
              const sharedFrom = owner.id !== q.id ? owner.number : null;
              return (
                <GradeCard
                  key={`${q.id}:${grader}`}
                  grader={grader}
                  attemptId={attempt.id}
                  question={{
                    id: q.id,
                    type: q.type,
                    number: q.number,
                    points: q.points,
                    prompt: q.prompt,
                    payload: q.payload,
                    rubric: q.rubric,
                    keyText: q.answer_key.key ?? "",
                    offline: q.type === "task" && !isOnlineTask(q),
                  }}
                  response={answers.get(owner.id)?.response ?? {}}
                  original={answers.get(owner.id)?.original_response ?? null}
                  sharedFrom={sharedFrom}
                  initialScores={
                    grader === 1
                      ? padScores(q, answers.get(q.id)?.item_scores)
                      : padScores(q, secondScores(q, answers.get(q.id)?.item_scores, answers.get(q.id)?.item_scores_2) ??
                          q.rubric.map((r, i) => (r.blank ? (answers.get(q.id)?.item_scores?.[i] ?? null) : null)))
                  }
                  otherScores={
                    grader === 1
                      ? secondScores(q, answers.get(q.id)?.item_scores, answers.get(q.id)?.item_scores_2)
                      : padScores(q, answers.get(q.id)?.item_scores)
                  }
                  initialComment={answers.get(q.id)?.comment ?? ""}
                />
              );
            })}
          </section>
        );
      })}
    </main>
  );
}

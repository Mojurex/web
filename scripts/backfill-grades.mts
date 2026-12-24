// Багшийн өмнө өгсөн оноонд «хүлээн зөвшөөрсөн хариулт» болон «оноонд таарсан хариулт»-ыг
// нөхөж хэрэглэнэ (админы saveGrade одоо хадгалах бүрд хийдэгтэй ижил). Бусад сурагчдын
// оноог өөрчлөхгүй.
// Хэрэглээ:
//   npm run db:backfill-grades            — юу өөрчлөгдөхийг тоолж харуулна (өөрчлөхгүй)
//   npm run db:backfill-grades -- --apply — өөрчилнө
//   --only-correct — хүлээн зөвшөөрсөн жагсаалтыг хөндөхгүй, зөвхөн хариултыг засна
import postgres from "postgres";
import { autoScore, correctedResponse, learnAccepted } from "@/lib/grading";
import type { AnswerResponse, Question } from "@/lib/types";

const apply = process.argv.includes("--apply");
const verbose = process.argv.includes("--verbose");
const onlyCorrect = process.argv.includes("--only-correct");
// numeric-ийг аппын db.ts шиг тоо болгоно (эс бөгөөс оноо jsonb-д "2" гэх мэт текст болж бичигдэнэ).
const sql = postgres(process.env.DATABASE_URL!, {
  max: 1,
  prepare: false,
  types: { numeric: { to: 1700, from: [1700], serialize: String, parse: Number } },
});

type Row = {
  attempt_id: string;
  response: AnswerResponse;
  original_response: AnswerResponse | null;
  item_scores: (number | null)[];
};
type Q = Question & { grade: number; term: number; subject: string };

const totals = new Map<string, { accepted: number; raised: number; corrected: number }>();

await sql.begin(apply ? "read write" : "read only", async (tx) => {
  // Сонгох болон задгай асуултууд (задгайн нүд, бичвэр/код хариулт).
  const questions = await tx<Q[]>`
    select q.*, e.grade, e.term, e.subject from questions q join exams e on e.id = q.exam_id
    where q.type in ('mcq', 'open')
    order by e.grade, e.term, q.exam_id, q.section, q.position`;

  for (const q0 of questions) {
    const rows = await tx<Row[]>`
      select x.attempt_id, x.response, x.original_response, x.item_scores
      from answers x join attempts a on a.id = x.attempt_id
      where x.question_id = ${q0.id} and a.section = 'done' and jsonb_typeof(x.item_scores) = 'array'`;
    if (!rows.length) continue;
    const base = (r: Row) => r.original_response ?? r.response;

    // 1. Багшийн оноо өгсөн буруу хариултуудыг хүлээн зөвшөөрнө (хасахгүй, их оноог авна).
    let q: Question = q0;
    let accepted = 0;
    for (const r of onlyCorrect ? [] : rows) {
      const l = learnAccepted(q, base(r), r.item_scores);
      const before = autoScore(q, base(r));
      // Мөр бүрээс зөвхөн өсөх нүдийг авна (өөр багш бага оноо өгсөн бол буулгахгүй).
      const up = l.added.filter((i) => (r.item_scores[i] ?? 0) > (before[i] ?? 0));
      if (!up.length) continue;
      q =
        q.type === "mcq"
          ? ({ ...q, answer_key: l.answer_key } as Question)
          : ({ ...q, rubric: q.rubric.map((item, i) => (up.includes(i) ? l.rubric[i] : item)) } as Question);
      accepted += up.length;
    }
    if (accepted && apply) {
      await tx`
        update questions set answer_key = ${tx.json(q.answer_key as never)}, rubric = ${tx.json(q.rubric as never)}
        where id = ${q.id}`;
    }

    // 2. Багшийн бүтэн оноо өгсөн мөрийг зөв хариулт болгоно (бусдын оноог өөрчлөхгүй).
    const raised = 0;
    let corrected = 0;
    const updates = rows.flatMap((r) => {
      const scores = r.item_scores;
      const scoresChanged = false;
      const fixed = correctedResponse(q, base(r), scores);
      const response = fixed !== base(r) ? fixed : base(r);
      const original = fixed !== base(r) ? base(r) : null;
      const responseChanged = JSON.stringify(response) !== JSON.stringify(r.response) || (original === null) !== (r.original_response === null);
      if (!scoresChanged && !responseChanged) return [];
      if (responseChanged && original) corrected++;
      return [{ attempt_id: r.attempt_id, item_scores: scores, response, original_response: original }];
    });
    if (updates.length && apply) {
      await tx`
        update answers x set item_scores = u.item_scores, response = u.response, original_response = u.original_response
        from jsonb_to_recordset(${tx.json(updates as never)})
          as u(attempt_id uuid, item_scores jsonb, response jsonb, original_response jsonb)
        where x.question_id = ${q.id} and x.attempt_id = u.attempt_id`;
    }

    if (verbose && (accepted || raised || corrected)) {
      console.log(`  ${q0.grade}-р анги ${q0.subject} ${q0.section}${q0.number}: +${accepted} хүлээн зөвшөөрсөн, ${raised} оноо, ${corrected} хариулт`);
      for (const u of updates) {
        const r = rows.find((x) => x.attempt_id === u.attempt_id)!;
        console.log(`     ${u.attempt_id.slice(0, 8)} оноо ${JSON.stringify(r.item_scores)} → ${JSON.stringify(u.item_scores)}; хариулт ${JSON.stringify(base(r)).slice(0, 80)}`);
      }
    }
    if (accepted || raised || corrected) {
      const key = `${q0.subject === "programming" ? "" : `${q0.subject} `}${q0.grade}-р анги ХӨ-${q0.term}`;
      const t = totals.get(key) ?? { accepted: 0, raised: 0, corrected: 0 };
      totals.set(key, { accepted: t.accepted + accepted, raised: t.raised + raised, corrected: t.corrected + corrected });
    }
  }
});

console.log(apply ? "Өөрчиллөө:" : "Өөрчлөгдөх (одоохондоо юу ч өөрчлөөгүй, --apply гэж нэмбэл өөрчилнө):");
for (const [k, t] of totals) {
  console.log(`  ${k}: хүлээн зөвшөөрсөн хариулт ${t.accepted}, оноо нэмэгдэх ${t.raised}, зөв хариулт болох ${t.corrected}`);
}
if (!totals.size) console.log("  өөрчлөх зүйл алга");
await sql.end();

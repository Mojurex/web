import { examList } from "@/lib/admin";
import { LiveRefresh } from "@/components/LiveRefresh";
import { subjectNames } from "@/content/types";
import Link from "next/link";
import { OpenToggle } from "./OpenToggle";

export default async function AdminHome() {
  const exams = await examList();
  // Шинэ улирал эхэнд: ХӨ-2, дараа нь ХӨ-1. Улирал бүрт анги бүр нэг мөр.
  const groups = [...new Set(exams.map((e) => `${e.term}:${e.subject}:${e.grade}`))].map((k) => {
    const [t, subject, g] = k.split(":");
    const [term, grade] = [Number(t), Number(g)];
    return {
      term,
      subject: subject as keyof typeof subjectNames,
      grade,
      variants: exams.filter((e) => e.term === term && e.subject === subject && e.grade === grade),
    };
  });
  return (
    <main>
      <h1 className="text-3xl font-bold">Шалгалтууд</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Шалгалтыг нээгээд кодыг сурагчдад өгнө. Хувилбар А, Б-г зэргэлдээ суусан сурагчдад ээлжлэн өгнө.
      </p>
      <div className="mt-4">
        <LiveRefresh topic="exams" />
      </div>
      <div className="mt-6 flex flex-col gap-4">
        {groups.map(({ term, subject, grade, variants }, i) => {
          const heading = i === 0 || groups[i - 1].term !== term || groups[i - 1].subject !== subject;
          return (
            <div key={`${term}:${subject}:${grade}`} className="flex flex-col gap-4">
            {heading && (
              <h2 className={`text-xl font-bold ${i > 0 ? "mt-4" : ""}`}>
                ХӨ-{term} · {term === 1 ? "1-р улирал" : `${term}-р улирал`}
                {subject !== "programming" && ` · ${subjectNames[subject]}`}
              </h2>
            )}
            <section className="grid gap-4 rounded-2xl border border-line bg-surface p-5 md:grid-cols-[10rem_1fr]">
              <div>
                <h2 className="text-2xl font-bold">{grade}-р анги</h2>
                <p className="text-sm text-muted">{variants[0].topic}</p>
                {variants[0].classes.length > 0 && (
                  <p className="mt-1 text-sm font-semibold">Бүлэг: {variants[0].classes.join(", ")}</p>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {variants.map((e) => (
                  <div key={e.id} className="flex flex-col gap-3 rounded-xl border border-line p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Link href={`/admin/exams/${e.id}`} className="font-semibold text-indigo hover:underline">
                        Хувилбар {e.variant === "A" ? "А" : "Б"}
                      </Link>
                      <OpenToggle examId={e.id} open={e.is_open} />
                    </div>
                    <p className="font-mono text-2xl font-bold tracking-[0.2em]">{e.access_code}</p>
                    <p className="text-sm text-muted">
                      {e.started === 0
                        ? "Одоогоор сурагч ороогүй"
                        : `${e.started} сурагч · ${e.active} өгч байна · ${e.finished} дууссан`}
                    </p>
                  </div>
                ))}
              </div>
            </section>
            </div>
          );
        })}
      </div>
    </main>
  );
}

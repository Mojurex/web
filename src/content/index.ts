import grade4 from "./grade4";
import grade6 from "./grade6";
import grade7 from "./grade7";
import grade8 from "./grade8";
import grade9 from "./grade9";
import grade10 from "./grade10";
import grade11 from "./grade11";
import grade12 from "./grade12";
import term2Grade4 from "./term2/grade4";
import term2Grade6 from "./term2/grade6";
import term2Grade7 from "./term2/grade7";
import term2Grade8 from "./term2/grade8";
import type { GradeContent } from "./types";

/** ХӨ-1 (1-р улирал). */
export const grades: GradeContent[] = [grade4, grade6, grade7, grade8, grade9, grade10, grade11, grade12];

/** ХӨ-2 (2-р улирал): цаасан шалгалтыг вэбэд хөрвүүлсэн, зөвхөн А хэсэг. */
export const term2Grades: GradeContent[] = [term2Grade4, term2Grade6, term2Grade7, term2Grade8];

/** Бүх улирлын шалгалт (seed, шалгалт). */
export const allGrades: GradeContent[] = [...grades, ...term2Grades];

export function findGrade(grade: number): GradeContent | undefined {
  return grades.find((g) => g.grade === grade);
}

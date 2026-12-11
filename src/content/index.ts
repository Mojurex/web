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
import design2Grade6 from "./design2/grade6";
import design2Grade7 from "./design2/grade7";
import design2Grade8 from "./design2/grade8";
import design2Grade9 from "./design2/grade9";
import design2Grade10 from "./design2/grade10";
import design2Grade11 from "./design2/grade11";
import design2Grade12 from "./design2/grade12";
import software2Grade4 from "./software2/grade4";
import software2Grade9 from "./software2/grade9";
import software2Grade10 from "./software2/grade10";
import software2Grade11 from "./software2/grade11";
import software2Grade12 from "./software2/grade12";
import type { GradeContent } from "./types";

/** ХӨ-1 (1-р улирал). */
export const grades: GradeContent[] = [grade4, grade6, grade7, grade8, grade9, grade10, grade11, grade12];

/** ХӨ-2 (2-р улирал): цаасан шалгалтыг вэбэд хөрвүүлсэн, зөвхөн А хэсэг. */
export const term2Grades: GradeContent[] = [term2Grade4, term2Grade6, term2Grade7, term2Grade8];

/** Бүх улирлын шалгалт (seed, шалгалт). */
/** График дизайн · ХӨ-2. */
export const design2Grades: GradeContent[] = [design2Grade6, design2Grade7, design2Grade8, design2Grade9, design2Grade10, design2Grade11, design2Grade12];

/** «Программ хангамж» ХӨ-2 (4-р анги нь зөвхөн 4-2 бүлэгт). */
export const software2Grades: GradeContent[] = [software2Grade4, software2Grade9, software2Grade10, software2Grade11, software2Grade12];

export const allGrades: GradeContent[] = [...grades, ...term2Grades, ...design2Grades, ...software2Grades];

export function findGrade(grade: number): GradeContent | undefined {
  return grades.find((g) => g.grade === grade);
}

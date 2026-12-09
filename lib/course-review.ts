import { getCourseHref } from "@/lib/course";
import type { StudyProgressState } from "@/lib/study-progress";

export const REVIEW_THRESHOLD = 75;

export function getCourseReviewItems<T extends { id: string; name: string; slug?: string | null; units: Array<{ id: string; number: number; name: string }> }>(
  courses: T[],
  progress: StudyProgressState | null
) {
  return courses.flatMap(course => course.units.flatMap(unit => {
    const score = progress?.courses[course.id]?.units[unit.id]?.unitExamScores?.at(-1);
    if (typeof score !== "number" || score < 0 || score >= REVIEW_THRESHOLD) return [];
    return [{ course, unit, score, href: getCourseHref(course) + "/unit/" + unit.id + "/quiz" }];
  })).sort((a, b) => a.score - b.score);
}

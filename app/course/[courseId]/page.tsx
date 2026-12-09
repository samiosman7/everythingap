import { notFound, redirect } from "next/navigation";
import { getViewerContext } from "@/lib/viewer";
import { getCourseByIdentifier, getCourseHref } from "@/lib/course";
import CourseUnitOrganizer, { type CourseSection } from "@/components/CourseUnitOrganizer";
import type { Chapter } from "@/types";

function hasExamQuestions(exam: unknown) {
  if (!exam || typeof exam !== "object") return false;
  const { multiple_choice, free_response } = exam as { multiple_choice?: unknown; free_response?: unknown };
  return (Array.isArray(multiple_choice) && multiple_choice.length > 0) ||
    (Array.isArray(free_response) && free_response.length > 0);
}

export default async function CoursePage({
  params, searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const [{ courseId }, { view }] = await Promise.all([params, searchParams]);
  const section: CourseSection = view === "notes" || view === "flashcards" || view === "quizzes" ? view : "overview";
  const { supabase, user, isGuest } = await getViewerContext();
  if (!user && !isGuest) redirect("/sign-in");

  const { data: course, error: courseError } = await getCourseByIdentifier(supabase, courseId, "id, slug, name, full_exam");
  if (courseError) throw new Error("Could not load course.");
  if (!course) notFound();

  const { data: units, error: unitsError } = await supabase
    .from("units").select("id, unit_number, name, unit_exam").eq("course_id", course.id).order("unit_number");

  const unitIds = (units ?? []).map(unit => unit.id);
  const chapterColumns = section === "quizzes"
    ? "id, unit_id, chapter_number, name, quiz" as const
    : "id, unit_id, chapter_number, name" as const;
  const [chapters, cards] = await Promise.all([
    unitIds.length
      ? supabase.from("chapters").select(chapterColumns).in("unit_id", unitIds).order("chapter_number").order("id")
        .returns<Pick<Chapter, "id" | "unit_id" | "chapter_number" | "name" | "quiz">[]>()
      : { data: [], error: null },
    unitIds.length && section === "flashcards"
      ? supabase.from("flashcards").select("unit_id").in("unit_id", unitIds)
      : { data: [], error: null },
  ]);

  const organizedUnits = (units ?? []).map(unit => ({
    id: String(unit.id),
    number: unit.unit_number,
    name: unit.name,
    hasQuiz: hasExamQuestions(unit.unit_exam),
    hasFlashcards: (cards.data ?? []).some(card => card.unit_id === unit.id),
    chapters: (chapters.data ?? []).filter(chapter => chapter.unit_id === unit.id).map(chapter => ({
      id: String(chapter.id),
      number: chapter.chapter_number,
      name: chapter.name,
      hasQuiz: "quiz" in chapter && Array.isArray(chapter.quiz) && chapter.quiz.length > 0,
    })),
  }));

  return (
    <CourseUnitOrganizer
      courseId={String(course.id)}
      courseName={course.name}
      courseHref={getCourseHref(course)}
      units={organizedUnits}
      section={section}
      hasFullExam={hasExamQuestions(course.full_exam)}
      isGuest={isGuest}
      loadError={Boolean(unitsError || chapters.error || cards.error)}
    />
  );
}

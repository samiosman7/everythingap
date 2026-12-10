export type TutorialTargets = {
  courseName: string;
  unitName: string;
  chapterName: string;
  hasFullExam: boolean;
  unitNumber: number;
  notesExcerpt: string;
  available?: { chapterQuiz: boolean; flashcards: boolean; keyConcepts: boolean; unitExam: boolean };
};

function hasExamQuestions(exam: unknown) {
  if (!exam || typeof exam !== "object") return false;
  const { multiple_choice, free_response } = exam as { multiple_choice?: unknown; free_response?: unknown };
  return (Array.isArray(multiple_choice) && multiple_choice.length > 0) ||
    (Array.isArray(free_response) && free_response.length > 0);
}

export async function buildTutorialTargets(supabase: any, selectedCourseIds: string[]): Promise<TutorialTargets | null> {
  if (!selectedCourseIds.length) return null;

  const { data: courses } = await supabase
    .from("courses")
    .select("id, slug, name, full_exam")
    .in("id", selectedCourseIds);

  if (!courses?.length) return null;

  const orderedCourses = selectedCourseIds
    .map(courseId => courses.find((course: any) => course.id === courseId))
    .filter(Boolean) as Array<{ id: string; slug?: string | null; name: string; full_exam?: unknown }>;

  const course = orderedCourses[0];
  if (!course) return null;

  const { data: units } = await supabase
    .from("units")
    .select("id, name, unit_number, key_concepts, unit_exam")
    .eq("course_id", course.id)
    .order("unit_number");

  if (!units?.length) return null;

  const unitIds = units.map((unit: any) => unit.id);
  const [{ data: chapters }, { data: flashcards }] = await Promise.all([
    supabase
      .from("chapters")
      .select("id, unit_id, chapter_number, name, notes, quiz")
      .in("unit_id", unitIds)
      .order("chapter_number"),
    supabase
      .from("flashcards")
      .select("id, unit_id")
      .in("unit_id", unitIds),
  ]);

  const unitWithContent =
    units
      .map((unit: any) => {
        const unitChapters = (chapters ?? []).filter((chapter: any) => chapter.unit_id === unit.id);
        const flashcardCount = (flashcards ?? []).filter((card: any) => card.unit_id === unit.id).length;
        const chapterWithNotesAndQuiz = unitChapters.find(
          (chapter: any) =>
            typeof chapter.notes === "string" &&
            chapter.notes.trim().length > 0 &&
            Array.isArray(chapter.quiz) &&
            chapter.quiz.length > 0
        );

        const score =
          (chapterWithNotesAndQuiz ? 5 : 0) +
          (flashcardCount > 0 ? 2 : 0) +
          (Array.isArray(unit.key_concepts) && unit.key_concepts.length > 0 ? 2 : 0) +
          ((unit.unit_exam?.multiple_choice?.length ?? 0) > 0 || (unit.unit_exam?.free_response?.length ?? 0) > 0 ? 2 : 0);

        return { unit, unitChapters, chapterWithNotesAndQuiz, flashcardCount, score };
      })
      .filter((item: { unitChapters: unknown[] }) => item.unitChapters.length > 0)
      .sort((a: any, b: any) => b.score - a.score)[0] ?? null;

  if (!unitWithContent) return null;

  const unit = unitWithContent.unit;
  const chapter =
    unitWithContent.chapterWithNotesAndQuiz ??
    unitWithContent.unitChapters.find((item: any) => typeof item.notes === "string" && item.notes.trim().length > 0) ??
    unitWithContent.unitChapters[0];

  if (!chapter) return null;

  return {
    courseName: course.name,
    unitName: unit.name,
    unitNumber: unit.unit_number,
    chapterName: chapter.name,
    notesExcerpt: typeof chapter.notes === "string" ? chapter.notes.trim().slice(0, 550) : "",
    hasFullExam: hasExamQuestions(course.full_exam),
    available: {
      chapterQuiz: Array.isArray(chapter.quiz) && chapter.quiz.length > 0,
      flashcards: unitWithContent.flashcardCount > 0,
      keyConcepts: Array.isArray(unit.key_concepts) && unit.key_concepts.length > 0,
      unitExam: hasExamQuestions(unit.unit_exam),
    },
  };
}

export const SETUP_TUTORIAL_KEY = "everythingap_setup_tutorial_v3";

export type TutorialTargets = {
  courseName: string;
  unitName: string;
  chapterName: string;
  courseHref: string;
  unitHref: string;
  chapterNotesHref: string;
  chapterQuizHref: string;
  chapterReflectionHref: string;
  flashcardsHref: string;
  keyConceptsHref: string;
  unitExamHref: string;
  unitReflectionHref: string;
  fullExamHref?: string | null;
  available?: { chapterQuiz: boolean; flashcards: boolean; keyConcepts: boolean; unitExam: boolean };
};

export type TutorialState = {
  active: boolean;
  stepIndex: number;
  startedAt: string;
  targets?: TutorialTargets;
};

export type TutorialStep = {
  id: string;
  href: string;
  title: string;
  description: string;
  ctaLabel: string;
};

export function readTutorialState(): TutorialState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(SETUP_TUTORIAL_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TutorialState;
  } catch {
    return null;
  }
}

export function saveTutorialState(state: TutorialState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SETUP_TUTORIAL_KEY, JSON.stringify(state));
}

export function clearTutorialState() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SETUP_TUTORIAL_KEY);
}

export function createTutorialState(targets?: TutorialTargets): TutorialState {
  return {
    active: true,
    stepIndex: 0,
    startedAt: new Date().toISOString(),
    targets,
  };
}

export function getTutorialSteps(targets?: TutorialTargets): TutorialStep[] {
  if (!targets) return [];

  const walkthrough: TutorialStep[] = [
    {
      id: "course",
      href: targets.courseHref,
      title: "Explore " + targets.courseName,
      description: "See how much of the course you’ve opened, get a suggested next step, or choose Notes, Flashcards, or Quizzes.",
      ctaLabel: "Open a unit",
    },
    {
      id: "notes-index",
      href: targets.courseHref + "?view=notes",
      title: "Find your chapter notes",
      description: "Expand a unit to choose a chapter. Use the sidebar to switch study tools or the links above to return to the overview or home.",
      ctaLabel: "Next",
    },
    {
      id: "unit",
      href: targets.unitHref,
      title: targets.unitName,
      description: "Each unit groups its lessons, flashcards, key concepts, and practice in one place.",
      ctaLabel: "Open chapter notes",
    },
    {
      id: "chapter-notes",
      href: targets.chapterNotesHref,
      title: `These are your chapter notes for ${targets.chapterName}`,
      description:
        "This is where students relearn the lesson fast. Chapter notes are the first stop when something feels fuzzy before you move into practice.",
      ctaLabel: "Next: chapter quiz",
    },
    {
      id: "quizzes-index",
      href: targets.courseHref + "?view=quizzes",
      title: "Choose how much to practice",
      description: "Chapter quizzes cover one lesson. Unit quizzes cover a whole unit. The full-length practice test brings the course together.",
      ctaLabel: "Next",
    },
    {
      id: "chapter-quiz",
      href: targets.chapterQuizHref,
      title: "Now test that chapter immediately",
      description:
        "Chapter quizzes are the quick comprehension check. They tell you whether the notes actually clicked before you keep moving.",
      ctaLabel: "Next: chapter reflection",
    },
    {
      id: "chapter-reflection",
      href: targets.chapterReflectionHref,
      title: "This is your chapter reflection stop",
      description:
        "Leave one clean chapter reflection here instead of stuffing the notes page with extra forms. This is where your confidence, reminders, and weak spots live.",
      ctaLabel: "Next: flashcards",
    },
    {
      id: "flashcards-index",
      href: targets.courseHref + "?view=flashcards",
      title: "Find a flashcard deck",
      description: "Open a unit that has flashcards to review its terms and ideas.",
      ctaLabel: "Next",
    },
    {
      id: "flashcards",
      href: targets.flashcardsHref,
      title: `Here are your ${targets.unitName} flashcards`,
      description:
        "Flashcards are for reinforcement and speed. This is the fastest way to tighten vocabulary, formulas, and details after reading.",
      ctaLabel: "Next: key concepts",
    },
    {
      id: "key-concepts",
      href: targets.keyConceptsHref,
      title: "Key concepts pull the unit into one reference sheet",
      description:
        "Use this page when you want the must-know ideas without rereading everything. It is the cleaner cram view for the unit.",
      ctaLabel: "Next: unit exam",
    },
    {
      id: "unit-exam",
      href: targets.unitExamHref,
      title: "Unit exams are where practice starts feeling real",
      description:
        "This is the bigger checkpoint: multiple choice plus FRQs when they exist, all organized around one unit instead of the whole course.",
      ctaLabel: "Next: unit reflection",
    },
    {
      id: "unit-reflection",
      href: targets.unitReflectionHref,
      title: "This is your unit reflection space",
      description:
        "Unit reflection now lives in its own place too. Use it for one useful unit-level reminder or confidence check after the bigger practice set.",
      ctaLabel: targets.fullExamHref ? "Next: full AP mock" : "Finish tutorial",
    },
  ];

  if (targets.fullExamHref) {
    walkthrough.push({
      id: "full-exam",
      href: targets.fullExamHref,
      title: `And this is the full AP mock exam for ${targets.courseName}`,
      description:
        "When students want a real pressure test, this is the closest full-course practice loop in the app.",
      ctaLabel: "Finish tutorial",
    });
  }

  const availability = targets.available;
  if (!availability) return walkthrough;

  const optionalSteps: Partial<Record<string, boolean>> = {
    "chapter-quiz": availability.chapterQuiz,
    flashcards: availability.flashcards,
    "key-concepts": availability.keyConcepts,
    "unit-exam": availability.unitExam,
  };
  return walkthrough.filter(step => optionalSteps[step.id] !== false);
}

export function getNextTutorialHref(state: TutorialState | null): string | null {
  if (!state?.active) return null;
  const steps = getTutorialSteps(state.targets);
  const nextStep = steps[state.stepIndex + 1];
  return nextStep?.href ?? null;
}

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
  const courseHref = `/course/${course.slug ?? course.id}`;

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

  const unitHref = `${courseHref}/unit/${unit.id}`;

  return {
    courseName: course.name,
    unitName: unit.name,
    chapterName: chapter.name,
    courseHref,
    unitHref,
    chapterNotesHref: `${unitHref}/chapter/${chapter.id}`,
    chapterQuizHref: `${unitHref}/chapter/${chapter.id}/quiz`,
    chapterReflectionHref: `/student-space?focus=chapter&courseId=${encodeURIComponent(course.id)}&unitId=${encodeURIComponent(
      String(unit.id)
    )}&chapterId=${encodeURIComponent(String(chapter.id))}&courseName=${encodeURIComponent(course.name)}&unitName=${encodeURIComponent(
      unit.name
    )}&chapterName=${encodeURIComponent(chapter.name)}&href=${encodeURIComponent(`${unitHref}/chapter/${chapter.id}`)}`,
    flashcardsHref: `${unitHref}/flashcards`,
    keyConceptsHref: `${unitHref}/key-concepts`,
    unitExamHref: `${unitHref}/quiz`,
    unitReflectionHref: `/student-space?focus=unit&courseId=${encodeURIComponent(course.id)}&unitId=${encodeURIComponent(
      String(unit.id)
    )}&courseName=${encodeURIComponent(course.name)}&unitName=${encodeURIComponent(unit.name)}&href=${encodeURIComponent(unitHref)}`,
    fullExamHref: hasExamQuestions(course.full_exam) ? `${courseHref}/exam` : null,
    available: {
      chapterQuiz: Array.isArray(chapter.quiz) && chapter.quiz.length > 0,
      flashcards: unitWithContent.flashcardCount > 0,
      keyConcepts: Array.isArray(unit.key_concepts) && unit.key_concepts.length > 0,
      unitExam: hasExamQuestions(unit.unit_exam),
    },
  };
}

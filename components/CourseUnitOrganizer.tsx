"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ClipboardList, Layers3 } from "lucide-react";
import CourseFeedback from "@/components/CourseFeedback";
import { getCourseReviewItems } from "@/lib/course-review";
import { getCourseProgress, readStudyProgress, syncStudyProgressFromAccount } from "@/lib/study-progress";

const sections = [
  { id: "notes", label: "Notes", icon: BookOpen },
  { id: "flashcards", label: "Flashcards", icon: Layers3 },
  { id: "quizzes", label: "Quizzes", icon: ClipboardList },
] as const;

export type CourseSection = "overview" | typeof sections[number]["id"];

type CourseUnit = {
  id: string;
  name: string;
  number: number;
  hasQuiz: boolean;
  hasFlashcards: boolean;
  chapters: { id: string; name: string; number: number; hasQuiz: boolean }[];
};

const rowClass = "flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm hover:bg-[var(--accent-soft)] hover:underline";

export default function CourseUnitOrganizer({
  courseId, courseName, courseHref, units, section, hasFullExam, isGuest, loadError,
}: {
  courseId: string;
  courseName: string;
  courseHref: string;
  units: CourseUnit[];
  section: CourseSection;
  hasFullExam: boolean;
  isGuest: boolean;
  loadError: boolean;
}) {
  const [progress, setProgress] = useState<ReturnType<typeof readStudyProgress> | null>(null);
  useEffect(() => {
    if (isGuest || section !== "overview") return;
    let active = true;
    setProgress(readStudyProgress());
    void syncStudyProgressFromAccount().then(next => {
      if (active) setProgress(next);
    });
    return () => { active = false; };
  }, [courseId, isGuest, section]);

  const summary = progress && getCourseProgress(courseId, units.map(unit => ({ id: unit.id, chapterCount: unit.chapters.length })));
  const review = getCourseReviewItems([{ id: courseId, name: courseName, slug: courseHref.split("/").pop(), units: units.filter(unit => unit.hasQuiz) }], progress)[0];
  const recent = progress?.lastVisited?.courseId === courseId ? progress.lastVisited : null;
  const firstUnit = units.find(unit => unit.chapters.length);
  const firstChapter = firstUnit?.chapters[0];
  const nextHref = review?.href ?? recent?.href ?? (firstUnit && firstChapter
    ? courseHref + "/unit/" + firstUnit.id + "/chapter/" + firstChapter.id
    : courseHref + "?view=notes");
  const sectionLabel = sections.find(item => item.id === section)?.label;
  const visibleUnits = units.filter(unit => section !== "flashcards" || unit.hasFlashcards)
    .filter(unit => section !== "quizzes" || unit.hasQuiz || unit.chapters.some(chapter => chapter.hasQuiz));

  return (
    <main className="app-page mx-auto max-w-7xl">
      <nav aria-label="Course breadcrumbs" className="mb-6 flex flex-wrap items-center gap-4 text-sm app-muted">
        <Link href="/" className="inline-flex items-center gap-2 hover:underline"><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Home</Link>
        <Link href="/dashboard" className="hover:underline">Dashboard</Link>
        {section !== "overview" && <Link href={courseHref} className="theme-accent hover:underline">Course overview</Link>}
      </nav>
      <header className="mb-6">
        <h1 className="app-title">{courseName}</h1>
      </header>
      {loadError && <p role="alert" className="mb-4 text-sm app-muted">Some course content couldn’t load. Refresh to try again.</p>}

      {section === "overview" ? (
        <>
          <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <section className="app-panel p-5 sm:p-7">
              <h2 className="app-section-title">Course progress</h2>
              {isGuest ? <p className="app-copy mt-3">Sign in to save and see your progress.</p> : (
                <>
                  <p className="mt-4 font-display text-4xl font-bold tabular-nums">{summary?.percent ?? 0}%</p>
                  <progress aria-label="Course completion" className="mt-3 h-2 w-full" style={{ accentColor: "var(--accent)" }} value={summary?.percent ?? 0} max={100} />
                  <p className="mt-2 text-sm app-muted">{summary?.viewedChapterCount ?? 0} of {units.reduce((total, unit) => total + unit.chapters.length, 0)} chapters opened</p>
                </>
              )}
            </section>
            <section className="app-panel p-5 sm:p-7" style={{ background: "linear-gradient(115deg, var(--accent-soft), var(--panel))" }}>
              <h2 className="app-section-title">Suggested next step</h2>
              <p className="app-copy mt-3">{review ? review.unit.name + " · " + review.score + "% on your latest unit quiz" : recent?.label ?? firstChapter?.name ?? "Explore the course notes."}</p>
              <Link href={nextHref} className="app-primary-button mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm">
                {review ? "Practice unit" : recent ? "Resume studying" : firstChapter ? "Start reading" : "Browse notes"}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </section>
          </div>
          <nav aria-label="Study options" className="mt-5 grid gap-3 sm:grid-cols-3">
            {sections.map(({ id, label, icon: Icon }) => (
              <Link key={id} href={courseHref + "?view=" + id} className="app-card flex items-center gap-3 p-5 font-display font-semibold hover:border-[var(--accent)]">
                <Icon aria-hidden="true" className="h-5 w-5 theme-accent" /> {label}
                <ArrowRight aria-hidden="true" className="ml-auto h-4 w-4 app-muted" />
              </Link>
            ))}
          </nav>
          <Link href={"/setup-guide?course=" + encodeURIComponent(courseId)} className="mt-5 inline-block text-sm font-semibold theme-accent hover:underline">Take the course tour</Link>
        </>
      ) : (
        <div className="grid items-start gap-5 md:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="Study sections" className="app-panel flex flex-wrap gap-1 p-2 md:sticky md:top-4 md:flex-col">
            {sections.map(({ id, label, icon: Icon }) => (
              <Link key={id} href={courseHref + "?view=" + id} aria-current={section === id ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl border border-transparent px-3 py-2.5 text-sm font-semibold hover:bg-[var(--accent-soft)]"
                style={section === id ? { background: "var(--accent-soft)", color: "var(--accent)", borderColor: "var(--line)" } : undefined}>
                <Icon aria-hidden="true" className="h-4 w-4" /> {label}
              </Link>
            ))}
          </nav>
          <section aria-label={sectionLabel} className="min-w-0 space-y-3">
            <h2 className="app-section-title mb-4">{sectionLabel}</h2>
            {section === "quizzes" && (
              <div className="app-panel px-3 py-2">
                {hasFullExam ? <Link href={courseHref + "/exam"} className={rowClass}><strong>Full-length AP practice test</strong><ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
                  : <p className="px-3 py-3 text-sm app-muted">A full-length AP practice test is unavailable for this course.</p>}
              </div>
            )}
            {visibleUnits.length === 0 && <p className="app-copy">No {sectionLabel?.toLowerCase()} available yet.</p>}
            {visibleUnits.map((unit, index) => {
              const unitHref = courseHref + "/unit/" + unit.id;
              const chapters = section === "quizzes" ? unit.chapters.filter(chapter => chapter.hasQuiz) : unit.chapters;
              return (
                <details key={section + unit.id} open={index === 0} className="app-panel group px-3 py-2 sm:px-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-3 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                    <span><span className="mr-2 theme-accent">Unit {unit.number}</span>{unit.name}</span>
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 group-open:rotate-180" />
                  </summary>
                  <div className="border-t pb-1 pt-2" style={{ borderColor: "var(--line)" }}>
                    {section === "flashcards" ? (
                      <Link href={unitHref + "/flashcards"} className={rowClass}>Open unit flashcards <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
                    ) : (
                      <>
                        {section === "quizzes" && unit.hasQuiz && <Link href={unitHref + "/quiz"} className={rowClass}><strong>Unit quiz</strong><ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>}
                        {chapters.map(chapter => (
                          <Link key={chapter.id} href={unitHref + "/chapter/" + chapter.id + (section === "quizzes" ? "/quiz" : "")} className={rowClass}>
                            <span><span className="mr-2 app-muted">Chapter {chapter.number}{section === "quizzes" ? " quiz" : ""}</span>{chapter.name}</span>
                            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                          </Link>
                        ))}
                        {section === "notes" && <Link href={unitHref + "/key-concepts"} className={rowClass}>Unit key concepts <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>}
                        <Link href={unitHref} className={rowClass}>Unit overview <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
                      </>
                    )}
                  </div>
                </details>
              );
            })}
          </section>
        </div>
      )}
      {!isGuest && <CourseFeedback key={courseId + section} courseId={courseId} section={section} />}
    </main>
  );
}

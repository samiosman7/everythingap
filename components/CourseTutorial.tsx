"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ClipboardList, Layers3, LayoutDashboard, Star } from "lucide-react";
import { GUEST_COOKIE_NAME } from "@/lib/auth-constants";
import type { TutorialTargets } from "@/lib/tutorial";

type View = "overview" | "notes" | "reading" | "flashcards" | "quizzes" | "review";
type Step = { view: View; target: string; title: string; description: string };

export default function CourseTutorial({ targets, signedIn }: { targets: TutorialTargets; signedIn: boolean }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const activeControl = useRef<HTMLButtonElement>(null);
  const started = useRef(false);
  const availability = targets.available;
  const steps: Step[] = [
    { view: "overview", target: "progress", title: "See your course progress", description: "Course progress shows your completion percentage and how many chapters you’ve opened. Select the highlighted card to continue." },
    { view: "overview", target: "suggestion", title: "Find a suggested next step", description: "The overview can suggest quiz review, your last activity, or a lesson to start with." },
    { view: "overview", target: "notes", title: "Find a lesson in Notes", description: "Select Notes in the study menu to find a lesson organized by unit." },
    { view: "notes", target: "unit", title: "Expand a unit", description: "The Notes section groups lessons by unit. Open the highlighted unit to see its chapters." },
    { view: "notes", target: "chapter", title: "Open a chapter", description: "Select the chapter to see a preview of its notes. The study menu stays on the left on desktop and above the content on mobile." },
    { view: "reading", target: "flashcards", title: "Switch from reading to review", description: "Use the Flashcards button in the study menu to find a deck by unit." },
    { view: "flashcards", target: "deck", title: "Find a flashcard deck", description: "Open the unit deck to practice recalling terms and ideas." },
    { view: "review", target: "quizzes", title: "Check what you remember", description: "Choose Quizzes from the study menu. You can practice one chapter, a whole unit, or the entire course." },
    { view: "quizzes", target: "chapter-quiz", title: "Practice one chapter", description: "Chapter quizzes check the material from a single lesson. Select the highlighted row to move on to unit practice." },
    { view: "quizzes", target: "unit-quiz", title: "Practice the whole unit", description: "A unit quiz combines material from multiple chapters and may include free-response questions." },
    { view: "quizzes", target: "full-exam", title: "Try a full-length AP practice test", description: "Use the full test for a practice run across the course when it’s available." },
    { view: "quizzes", target: "overview", title: "Return to the course overview", description: "Use Course overview to return to progress and recommendations from any study section." },
    { view: "overview", target: "feedback", title: "Rate a course or report an issue", description: "When signed in, use this control to leave a star rating, add a comment, or tell us what needs fixing. Select it here to finish the tour and choose your courses." },
  ];
  const step = steps[index];

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      return;
    }
    activeControl.current?.focus({ preventScroll: true });
    activeControl.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [index]);

  function finish() {
    if (!signedIn) {
      document.cookie = GUEST_COOKIE_NAME + "=1; path=/; max-age=604800; samesite=lax";
    }
    router.replace("/onboarding");
  }

  function advance() {
    if (index === steps.length - 1) {
      finish();
      return;
    }
    setIndex(current => current + 1);
  }

  function control(id: string, label: string, icon?: React.ReactNode) {
    const active = step.target === id;
    return (
      <button
        ref={active ? activeControl : undefined}
        type="button"
        disabled={!active}
        onClick={advance}
        aria-describedby={active ? "tutorial-instruction" : undefined}
        className="app-card relative flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold disabled:opacity-[.55]"
        style={active ? {
          background: "color-mix(in srgb, var(--accent) 20%, var(--panel))",
          borderColor: "var(--accent)",
          boxShadow: "0 0 0 2px var(--accent), 0 0 24px var(--accent-soft)",
        } : undefined}
      >
        {icon}<span>{label}</span>
        {active && <ArrowRight aria-hidden="true" className="ml-auto h-5 w-5 shrink-0 theme-accent" />}
      </button>
    );
  }

  const inNotes = step.view === "notes";
  const reading = step.view === "reading";
  const inQuizzes = step.view === "quizzes";
  const inFlashcards = step.view === "flashcards" || step.view === "review";
  const overview = step.view === "overview";

  return (
    <main className="app-page mx-auto max-w-6xl">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="app-title">Course tutorial</h1>
        <button type="button" onClick={finish} className="app-secondary-button px-4 py-2 text-sm font-semibold">Skip tutorial</button>
      </header>

      <section className="app-panel mb-6 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6" style={{ borderColor: "var(--accent)" }}>
        <div className="max-w-3xl" aria-live="polite">
          <p className="text-sm font-semibold theme-accent">Step {index + 1} of {steps.length}</p>
          <h2 className="app-section-title mt-2">{step.title}</h2>
          <p id="tutorial-instruction" className="app-copy mt-2">{step.description}</p>
        </div>
        <button type="button" disabled={index === 0} onClick={() => setIndex(current => current - 1)} className="app-secondary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold disabled:opacity-50">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back
        </button>
      </section>

      <section className="app-panel p-4 sm:p-6" aria-label="Interactive sample course">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="app-section-title">{targets.courseName}</h2>
          <div className="w-full sm:w-52">{control("overview", "Course overview", <LayoutDashboard aria-hidden="true" className="h-4 w-4 shrink-0" />)}</div>
        </header>

        <div className="grid gap-5 md:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="Sample study sections" className="grid content-start gap-2 sm:grid-cols-3 md:grid-cols-1">
            {control("notes", "Notes", <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />)}
            {control("flashcards", "Flashcards", <Layers3 aria-hidden="true" className="h-4 w-4 shrink-0" />)}
            {control("quizzes", "Quizzes", <ClipboardList aria-hidden="true" className="h-4 w-4 shrink-0" />)}
          </nav>

          <div className="min-w-0 space-y-3">
            {overview && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  {control("progress", "Course progress")}
                  {control("suggestion", "Suggested next step")}
                </div>
                {control("feedback", "Rate this course or report an issue", <Star aria-hidden="true" className="h-4 w-4 shrink-0" />)}
              </>
            )}
            {inNotes && (
              <>
                <h3 className="font-display text-lg font-semibold">Notes</h3>
                {control("unit", "Unit " + targets.unitNumber + " · " + targets.unitName, <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />)}
                {step.target === "chapter" && control("chapter", targets.chapterName, <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />)}
              </>
            )}
            {reading && (
              <article className="app-card p-4">
                <h3 className="font-display text-lg font-semibold">{targets.chapterName}</h3>
                {targets.notesExcerpt && <p className="app-copy mt-3 whitespace-pre-line">{targets.notesExcerpt}{targets.notesExcerpt.length === 550 ? "…" : ""}</p>}
              </article>
            )}
            {inFlashcards && (
              <>
                <h3 className="font-display text-lg font-semibold">Flashcards</h3>
                {control("deck", availability?.flashcards ? targets.unitName : "Sample unit deck")}
                {step.view === "review" && <p className="app-copy px-1">In a deck, try recalling the answer before flipping a card.</p>}
              </>
            )}
            {inQuizzes && (
              <>
                <h3 className="font-display text-lg font-semibold">Quizzes</h3>
                {control("chapter-quiz", "Chapter quiz · " + targets.chapterName)}
                {control("unit-quiz", "Unit quiz · " + targets.unitName)}
                {control("full-exam", "Full-length AP practice test")}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { COURSE_CATALOG_HREF } from "@/lib/auth-constants";
import { AP_EXAM_SCHEDULE_URL, getUpcomingExam } from "@/lib/ap-exam-schedule";
import { getCourseHref } from "@/lib/course";
import type { StudyProgressState } from "@/lib/study-progress";
import type { Course } from "@/types";

export type DashboardCourse = Course & {
  units: Array<{ id: string; name: string; number: number; chapterCount: number }>;
};

const buttonClass = "inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold";
const reviewThreshold = 75;

export default function DashboardOverview({
  courses, progress, isGuest, today,
}: {
  courses: DashboardCourse[];
  progress: StudyProgressState | null;
  isGuest: boolean;
  today: Date | null;
}) {
  const recent = progress?.lastVisited;
  const recentCourse = courses.find(course => course.id === recent?.courseId);
  const exams = new Map(courses.map(course => [course.id, today && getUpcomingExam(course.name, today)]));
  const nextExam = courses
    .flatMap(course => {
      const exam = exams.get(course.id);
      return exam ? [{ ...exam, course }] : [];
    })
    .sort((a, b) => a.days - b.days)[0];

  const weakSpots = courses.flatMap(course => course.units.flatMap(unit => {
    const score = progress?.courses[course.id]?.units[unit.id]?.unitExamScores?.at(-1);
    if (typeof score !== "number" || score < 0 || score >= reviewThreshold) return [];
    return [{ course, unit, score, href: getCourseHref(course) + "/unit/" + unit.id + "/quiz" }];
  })).sort((a, b) => a.score - b.score).slice(0, 4);

  const priority = weakSpots[0];
  const resume = recent && recentCourse ? recent : null;
  const primaryHref = priority?.href ?? resume?.href ?? (courses[0] ? getCourseHref(courses[0]) : COURSE_CATALOG_HREF);
  const primaryLabel = priority ? "Start practice" : resume ? "Continue studying" : courses.length ? "Open course" : "Browse AP courses";
  const primaryTitle = priority ? "Practice " + priority.unit.name : resume?.label ?? courses[0]?.name ?? "Find your AP course";
  const primaryDetail = priority
    ? priority.course.name + " · Unit " + priority.unit.number + " · " + priority.score + "% on your last unit quiz"
    : recentCourse?.name ?? (courses.length ? "Open a unit to get started." : "Choose a class to open its lessons and practice.");

  return (
    <main className="app-page mx-auto max-w-7xl space-y-8 lg:space-y-10">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="app-title">Study overview</h1>
        <div className="flex items-center gap-4 text-sm app-muted">
          {today && <time>{today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</time>}
          {isGuest && <Link href={courses.length ? "/sign-up?redirect_url=%2Fdashboard" : "/sign-up"} className="theme-accent font-semibold hover:underline">Sign up to save progress</Link>}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,0.34fr)]">
        <section id="resume-section" className="app-panel scroll-mt-6 p-6 sm:p-8" style={{
          background: "linear-gradient(115deg, color-mix(in srgb, var(--accent) 26%, var(--panel)), var(--bg-elevated))",
          borderColor: "color-mix(in srgb, var(--accent) 42%, var(--line))",
        }}>
          <p className="app-kicker">Your next step</p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">{primaryTitle}</h2>
          <p className="app-copy mt-3">{primaryDetail}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={primaryHref} className={buttonClass + " app-primary-button"}>
              {primaryLabel}<ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            {priority && resume && resume.href !== primaryHref && (
              <Link href={resume.href} className={buttonClass + " app-secondary-button"}>Resume last activity</Link>
            )}
          </div>
        </section>

        <section className="app-panel flex flex-col p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-sm font-semibold app-muted">
            <CalendarDays aria-hidden="true" className="h-4 w-4 theme-accent" /> Next AP exam
          </h2>
          {nextExam ? (
            <div className="mt-3">
              <p className="font-display text-5xl font-bold tabular-nums">{nextExam.days === 0 ? "Today" : nextExam.days}</p>
              <p className="mt-2 font-semibold">{nextExam.days === 0 ? nextExam.course.name : "days to " + nextExam.course.name}</p>
              <p className="mt-1 text-sm app-muted">{nextExam.label}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm app-muted">{courses.length ? "No upcoming exam date for your courses." : "Pick your classes to see upcoming exam dates."}</p>
          )}
          <a href={AP_EXAM_SCHEDULE_URL} className="mt-auto pt-4 text-sm font-semibold theme-accent hover:underline">College Board schedule</a>
        </section>
      </div>

      <section id="my-courses" className="scroll-mt-6" aria-labelledby="courses-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="courses-heading" className="app-section-title">Your courses</h2>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            {!isGuest && <Link href="/onboarding?manage=1" className="theme-accent hover:underline">Manage courses</Link>}
            <Link href={COURSE_CATALOG_HREF} className="theme-accent hover:underline">Browse all</Link>
          </div>
        </div>
        {courses.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map(course => {
              const exam = exams.get(course.id);
              const units = course.units.map(unit => {
                const viewed = progress?.courses[course.id]?.units[unit.id]?.viewedChapterIds.length ?? 0;
                return unit.chapterCount ? Math.min(1, viewed / unit.chapterCount) : 0;
              });
              const finished = units.filter(value => value === 1).length;
              const latestMock = progress?.courses[course.id]?.fullExamScores?.at(-1);
              return (
                <li key={course.id}>
                  <Link href={getCourseHref(course)} className="app-card block h-full p-5 transition-colors hover:border-[var(--accent)] sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-bold">{course.name}</h3>
                      {exam && <span className="shrink-0 pt-1 text-xs app-muted">{exam.shortLabel}</span>}
                    </div>
                    {latestMock === undefined ? (
                      <p className="mt-5 text-sm app-muted">No mock exam taken yet</p>
                    ) : (
                      <p className="mt-4 flex flex-wrap items-baseline gap-2">
                        <span className="font-display text-4xl font-bold tabular-nums">{latestMock}%</span>
                        <span className="text-sm app-muted">latest mock exam</span>
                      </p>
                    )}
                    {units.length > 0 && (
                      <div aria-hidden="true" className="mt-5 flex gap-1">
                        {units.map((fraction, index) => (
                          <span key={course.units[index].id} className="h-2 flex-1 overflow-hidden rounded-sm" style={{ background: "var(--line-strong)" }}>
                            <span className="block h-full" style={{ width: fraction * 100 + "%", background: "var(--accent)" }} />
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="mt-3 text-sm app-muted">{units.length ? finished + " of " + units.length + " units read" : "No units available yet"}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="app-panel p-5 text-sm app-muted">
            {isGuest ? "Sign in to keep your classes and progress together." : "Add your AP classes or open a lesson to see your courses here."}
          </p>
        )}
      </section>

      <section className="app-panel p-6 sm:p-8" aria-labelledby="weak-spots-heading">
        <h2 id="weak-spots-heading" className="app-section-title">Weak spots</h2>
        {weakSpots.length ? (
          <ul className="mt-4">
            {weakSpots.map(({ course, unit, score, href }) => (
              <li key={href} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t py-4 last:pb-0" style={{ borderColor: "var(--line)" }}>
                <div>
                  <h3 className="font-semibold">{unit.name}</h3>
                  <p className="mt-1 text-sm app-muted">{course.name} · Unit {unit.number}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm tabular-nums app-muted">{score}% correct</span>
                  <Link href={href} aria-label={"Practice " + unit.name} className={buttonClass + " app-secondary-button"}>Practice</Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm app-muted">Unit quizzes scored below {reviewThreshold}% will appear here for review.</p>
        )}
      </section>
    </main>
  );
}

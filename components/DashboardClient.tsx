"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import DashboardOverview, { type DashboardCourse } from "@/components/DashboardOverview";
import DashboardSidebar from "@/components/DashboardSidebar";
import { GUEST_COOKIE_NAME } from "@/lib/auth-constants";
import { getCourseHref } from "@/lib/course";
import { groupCoursesByCategory } from "@/lib/course-display";
import { clearOnboardingCourseIds, readOnboardingCourseIds, readSelectedCourseIds, saveSelectedCourseIds } from "@/lib/course-preferences";
import { readStudyProgress, syncStudyProgressFromAccount, type StudyProgressState } from "@/lib/study-progress";

export default function DashboardClient({
  courses, emailLabel, isGuest, showCatalog, loadError,
}: {
  courses: DashboardCourse[];
  emailLabel: string;
  isGuest: boolean;
  showCatalog: boolean;
  loadError: boolean;
}) {
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<StudyProgressState | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
    if (isGuest) {
      setSelectedIds(readOnboardingCourseIds() ?? []);
      setProgress(null);
      return;
    }

    // The server has confirmed a Clerk session. Drop any leftover guest cookie.
    if (document.cookie.split("; ").includes(GUEST_COOKIE_NAME + "=1")) {
      document.cookie = GUEST_COOKIE_NAME + "=; path=/; max-age=0; samesite=lax";
    }
    const savedIds = readSelectedCourseIds();
    const pendingIds = readOnboardingCourseIds();
    if (pendingIds) {
      const combinedIds = [...new Set([...savedIds, ...pendingIds])];
      saveSelectedCourseIds(combinedIds);
      clearOnboardingCourseIds();
      setSelectedIds(combinedIds);
    } else {
      setSelectedIds(savedIds);
    }
    if (showCatalog) return;

    let active = true;
    setProgress(readStudyProgress());
    void syncStudyProgressFromAccount().then(next => {
      if (active) setProgress(next);
    });
    return () => { active = false; };
  }, [isGuest, showCatalog]);

  const selectedCourses = courses.filter(course => selectedIds.includes(course.id));
  const overviewCourses = [
    ...selectedCourses,
    ...courses.filter(course => !selectedIds.includes(course.id) && Boolean(
      progress?.courses[course.id] || progress?.lastVisited?.courseId === course.id
    )),
  ];
  const search = query.trim().toLowerCase();
  const matches = courses.filter(course => course.name.toLowerCase().includes(search));

  return (
    <div className="app-shell">
      <DashboardSidebar
        emailLabel={emailLabel}
        isGuest={isGuest}
        selectedCourses={selectedCourses.map(course => ({
          id: course.id, name: course.name, emoji: course.emoji, href: getCourseHref(course),
        }))}
      />
      <div className="app-main">
        {loadError && <p role="alert" className="px-6 pt-5 text-sm app-muted">Some course information couldn’t load. Refresh to try again.</p>}
        {showCatalog ? (
          <main id="browse-courses" className="app-page mx-auto max-w-7xl">
            <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="app-title">Browse AP courses</h1>
                <p className="app-copy mt-2">Choose a course to open its units and lessons.</p>
              </div>
              <label className="app-input flex w-full max-w-sm items-center gap-3">
                <Search aria-hidden="true" className="h-4 w-4 shrink-0 app-muted" />
                <input
                  aria-label="Search AP courses"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Search AP courses"
                  className="w-full min-w-0 bg-transparent text-sm"
                />
              </label>
            </header>
            {matches.length === 0 && !loadError && (
              <p role="status" className="app-copy">{search ? "No AP courses match your search." : "No courses are available yet."}</p>
            )}
            <div className="space-y-8">
              {Object.entries(groupCoursesByCategory(matches)).map(([category, items]) => (
                <section key={category}>
                  <h2 className="app-section-title mb-3">{category}</h2>
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map(course => (
                      <li key={course.id}>
                        <Link href={getCourseHref(course)} className="app-card flex h-full items-center gap-3 p-4 hover:border-[var(--accent)]">
                          <span aria-hidden="true" className="text-xl">{course.emoji}</span>
                          <span className="font-display font-semibold">{course.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </main>
        ) : (
          <DashboardOverview courses={overviewCourses} progress={progress} isGuest={isGuest} today={today} />
        )}
      </div>
    </div>
  );
}

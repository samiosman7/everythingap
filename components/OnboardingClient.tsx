"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import GuestModeButton from "@/components/GuestModeButton";
import { groupCoursesByCategory } from "@/lib/course-display";
import {
  readOnboardingCourseIds,
  readSelectedCourseIds,
  saveOnboardingCourseIds,
  saveSelectedCourseIds,
} from "@/lib/course-preferences";
import { createClient } from "@/lib/supabase";
import { clearTutorialState } from "@/lib/tutorial";
import type { Course } from "@/types";

const primary = "app-primary-button inline-flex items-center justify-center px-5 py-3 text-sm";
const secondary = "app-secondary-button inline-flex items-center justify-center px-5 py-3 text-sm font-semibold";

export default function OnboardingClient({ signedIn, manageCourses }: { signedIn: boolean; manageCourses: boolean }) {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showAccountChoice, setShowAccountChoice] = useState(false);

  useEffect(() => {
    clearTutorialState();
    setSelectedIds(signedIn ? readSelectedCourseIds() : readOnboardingCourseIds() ?? []);
    let active = true;
    void (async () => {
      try {
        const { data, error } = await createClient()
          .from("courses")
          .select("id, slug, name, color, accent, emoji")
          .order("name");
        if (!active) return;
        setCourses(data ?? []);
        setLoadError(Boolean(error));
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [signedIn]);

  function continueWithCourses() {
    if (signedIn) {
      saveSelectedCourseIds(selectedIds);
      router.push("/dashboard");
      return;
    }
    saveOnboardingCourseIds(selectedIds);
    setShowAccountChoice(true);
  }

  if (showAccountChoice) {
    return (
      <main className="app-page mx-auto max-w-2xl">
        <section className="app-panel p-6 sm:p-9">
          <h1 className="app-title">Save your study progress</h1>
          <p className="app-copy mt-4">
            Create an account to keep your selected courses and save your progress as you study.
            If you continue as a guest, your quiz results, reflections, and study history are discarded.
            Your selected courses are available for this browser tab.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/sign-up?redirect_url=%2Fdashboard" className={primary}>Create account</Link>
            <GuestModeButton href="/dashboard" label="Continue as guest" className={secondary} />
          </div>
          <div className="mt-5 flex flex-wrap gap-5 text-sm">
            <Link href="/sign-in?redirect_url=%2Fdashboard" className="theme-accent hover:underline">Sign in</Link>
            <button type="button" onClick={() => setShowAccountChoice(false)} className="app-copy hover:underline">Change courses</button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="app-page mx-auto max-w-6xl">
      <section className="app-panel p-6 sm:p-9">
        <h1 className="app-title">{manageCourses ? "Manage courses" : "Choose your AP courses"}</h1>
        <p className="app-copy mt-3">Choose the classes you want on your dashboard.</p>
        {loading && <p role="status" className="app-copy mt-6">Loading courses…</p>}
        {!loading && !courses.length && (
          <p role="status" className="app-copy mt-6">{loadError ? "Courses couldn’t load. Refresh to try again." : "No courses are available yet."}</p>
        )}
        <div className="mt-6 space-y-6">
          {Object.entries(groupCoursesByCategory(courses)).map(([category, items]) => (
            <section key={category}>
              <h2 className="mb-3 font-display text-lg font-semibold">{category}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map(course => {
                  const selected = selectedIds.includes(course.id);
                  return (
                    <button
                      key={course.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedIds(ids => selected ? ids.filter(id => id !== course.id) : [...ids, course.id])}
                      className="app-card p-4 text-left font-semibold"
                      style={selected ? { borderColor: "var(--accent)", background: "var(--accent-soft)" } : undefined}
                    >
                      <span aria-hidden="true" className="mr-2">{course.emoji}</span>{course.name}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="button" onClick={continueWithCourses} disabled={loading} className={primary + " disabled:opacity-60"}>
            {signedIn ? "Save courses" : selectedIds.length ? "Continue" : "Continue without picking courses"}
          </button>
          {signedIn && <Link href="/dashboard" className={secondary}>Back to dashboard</Link>}
        </div>
      </section>
    </main>
  );
}

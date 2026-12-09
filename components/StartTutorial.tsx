"use client";

import Link from "next/link";
import { useEffect } from "react";
import { GUEST_COOKIE_NAME } from "@/lib/auth-constants";
import { createTutorialState, saveTutorialState, type TutorialTargets } from "@/lib/tutorial";

export default function StartTutorial({ targets, signedIn }: { targets: TutorialTargets; signedIn: boolean }) {
  useEffect(() => {
    document.cookie = signedIn
      ? GUEST_COOKIE_NAME + "=; path=/; max-age=0; samesite=lax"
      : GUEST_COOKIE_NAME + "=1; path=/; max-age=604800; samesite=lax";
    saveTutorialState(createTutorialState(targets));
    window.location.replace(targets.courseHref);
  }, [signedIn, targets]);

  return (
    <main className="app-page mx-auto max-w-xl">
      <p role="status" className="app-copy">Opening {targets.courseName}…</p>
      <Link href="/onboarding" className="theme-accent hover:underline">Skip to course selection</Link>
    </main>
  );
}

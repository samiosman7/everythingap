"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { clearTutorialState, getTutorialSteps, readTutorialState, saveTutorialState, type TutorialState } from "@/lib/tutorial";

function matchesStep(pathname: string, params: URLSearchParams, href: string) {
  const [targetPath, targetQuery = ""] = href.split("?");
  if (targetPath !== pathname) return false;
  const targetParams = new URLSearchParams(targetQuery);
  return params.get("view") === targetParams.get("view") &&
    Array.from(targetParams).every(([key, value]) => params.get(key) === value);
}

export default function SetupTutorialOverlay() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [tutorial, setTutorial] = useState<TutorialState | null>(null);
  const steps = getTutorialSteps(tutorial?.targets);
  const step = tutorial?.active ? steps[tutorial.stepIndex] : null;
  const visible = Boolean(step && /^\/(course\/|student-space(?:\/|$))/.test(pathname));

  useEffect(() => {
    const saved = readTutorialState();
    const matchingIndex = saved?.active
      ? getTutorialSteps(saved.targets).findIndex(item => matchesStep(pathname, new URLSearchParams(searchParams.toString()), item.href))
      : -1;
    if (saved && matchingIndex >= 0 && matchingIndex !== saved.stepIndex) {
      const matchingState = { ...saved, stepIndex: matchingIndex };
      saveTutorialState(matchingState);
      setTutorial(matchingState);
    } else {
      setTutorial(saved);
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    const modal = dialog.current;
    if (!visible || !modal) return;
    const previousOverflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  useEffect(() => { title.current?.focus(); }, [step?.id]);

  function finish() {
    clearTutorialState();
    setTutorial(null);
    router.replace("/onboarding");
  }

  if (!visible || !tutorial || !step) return null;
  const onStep = matchesStep(pathname, new URLSearchParams(searchParams.toString()), step.href);
  const next = steps[tutorial.stepIndex + 1];

  function advance() {
    if (!onStep) {
      router.replace(step!.href);
      return;
    }
    if (!next) {
      finish();
      return;
    }
    // The next page updates the active step after navigation succeeds.
    router.replace(next.href);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tutorial-title"
      aria-describedby="tutorial-description"
      onCancel={event => { event.preventDefault(); finish(); }}
      className="app-panel fixed inset-x-0 bottom-4 top-auto m-0 mx-auto max-h-[75dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto p-5 backdrop:bg-black/75 sm:bottom-8 sm:p-7"
      style={{ color: "var(--text)" }}
    >
      <p className="text-sm font-semibold theme-accent">Course tour · {tutorial.stepIndex + 1} of {steps.length}</p>
      <h2 ref={title} tabIndex={-1} id="tutorial-title" className="app-section-title mt-3">{step.title}</h2>
      <p id="tutorial-description" className="app-copy mt-3">{step.description}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={finish} className="app-secondary-button px-4 py-2 text-sm font-semibold">Skip tutorial</button>
        <button type="button" onClick={advance} className="app-primary-button inline-flex items-center gap-2 px-4 py-2 text-sm">
          {onStep ? next ? "Next" : "Choose my courses" : "Resume tutorial"}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </dialog>
  );
}

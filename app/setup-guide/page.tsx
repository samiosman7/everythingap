import { redirect } from "next/navigation";
import { getViewerContext } from "@/lib/viewer";
import { buildTutorialTargets, type TutorialTargets } from "@/lib/tutorial";
import StartTutorial from "@/components/StartTutorial";

export default async function SetupGuidePage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams;
  const { supabase, userId } = await getViewerContext();
  if (course) {
    const targets = await buildTutorialTargets(supabase, [course]);
    if (targets) return <StartTutorial targets={targets} signedIn={Boolean(userId)} />;
  }
  const { data: courses } = await supabase.from("courses").select("id, name").order("name").limit(12);
  const candidates = [...(courses ?? [])].sort((a, b) =>
    Number(b.name === "AP Calculus AB") - Number(a.name === "AP Calculus AB")
  );
  let sample: TutorialTargets | null = null;
  let bestScore = -1;
  for (const course of candidates.slice(0, 5)) {
    const targets = await buildTutorialTargets(supabase, [course.id]);
    if (!targets) continue;
    const score = Object.values(targets.available ?? {}).filter(Boolean).length + Number(Boolean(targets.fullExamHref));
    if (score > bestScore) {
      sample = targets;
      bestScore = score;
    }
    if (score === 5) break;
  }
  if (!sample) redirect("/onboarding");
  return <StartTutorial targets={sample} signedIn={Boolean(userId)} />;
}

import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { getViewerContext } from "@/lib/viewer";
import DashboardClient from "@/components/DashboardClient";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const { view } = await searchParams;
  const showCatalog = view === "courses";
  const { supabase, userId, isGuest } = await getViewerContext();
  if (!userId && !isGuest) redirect("/sign-in");

  const [clerkUser, coursesResult, unitsResult, chaptersResult] = await Promise.all([
    isGuest ? Promise.resolve(null) : currentUser().catch(() => null),
    supabase.from("courses").select("id, slug, name, emoji, color, accent").order("name"),
    showCatalog ? Promise.resolve({ data: [], error: null }) : supabase.from("units").select("id, course_id, name, unit_number").order("unit_number"),
    showCatalog ? Promise.resolve({ data: [], error: null }) : supabase.from("chapters").select("id, unit_id"),
  ]);

  const units = unitsResult.data ?? [];
  const chapters = chaptersResult.data ?? [];

  const courses = (coursesResult.data ?? []).map(course => {
    const courseUnits = units.filter(unit => unit.course_id === course.id);

    return {
      ...course,
      units: courseUnits.map(unit => ({
        id: String(unit.id),
        name: unit.name,
        number: unit.unit_number,
        chapterCount: chapters.filter(chapter => chapter.unit_id === unit.id).length,
      })),
    };
  });

  return (
    <DashboardClient
      courses={courses}
      emailLabel={isGuest ? "Guest mode" : clerkUser?.primaryEmailAddress?.emailAddress ?? "Signed in"}
      isGuest={isGuest}
      showCatalog={showCatalog}
      loadError={Boolean(coursesResult.error || unitsResult.error || chaptersResult.error)}
    />
  );
}

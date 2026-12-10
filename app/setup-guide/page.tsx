import { redirect } from "next/navigation";

export default async function SetupGuidePage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams;
  redirect(course ? "/tutorial?course=" + encodeURIComponent(course) : "/tutorial");
}

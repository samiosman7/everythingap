import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import OnboardingClient from "@/components/OnboardingClient";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ tutorial?: string; manage?: string }>;
}) {
  const { tutorial, manage } = await searchParams;
  if (tutorial === "1") redirect("/setup-guide");
  const { userId } = await auth();

  return <OnboardingClient signedIn={Boolean(userId)} manageCourses={manage === "1" && Boolean(userId)} />;
}

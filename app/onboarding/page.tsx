import OnboardingClient from "@/components/OnboardingClient";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ tutorial?: string; manage?: string }>;
}) {
  const { tutorial, manage } = await searchParams;
  const tutorialMode = tutorial === "1";

  const manageCourses = manage === "1" && !tutorialMode;
  return (
    <OnboardingClient
      continueHref={tutorialMode || manageCourses ? "/dashboard" : "/sign-up"}
      allowGuest={!manageCourses}
      tutorialMode={tutorialMode}
      manageCourses={manageCourses}
    />
  );
}

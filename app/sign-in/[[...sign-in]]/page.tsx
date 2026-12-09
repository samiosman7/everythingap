import AccountForm from "@/components/AccountForm";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string | string[] }>;
}) {
  const { reason } = await searchParams;
  return <AccountForm mode="sign-in" expiredLink={reason === "expired-link"} />;
}

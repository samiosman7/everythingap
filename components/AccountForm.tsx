import Link from "next/link";
import { SignIn, SignUp } from "@clerk/nextjs";
import GuestModeButton from "@/components/GuestModeButton";
import { COURSE_CATALOG_HREF } from "@/lib/auth-constants";

const appearance = {
  elements: {
    rootBox: "w-full",
    cardBox: "w-full",
    card: "shadow-none border rounded-[28px]",
    headerTitle: "text-[var(--text)] text-2xl font-semibold",
    headerSubtitle: "text-[var(--text-muted)]",
    socialButtonsBlockButton: "border rounded-2xl shadow-none bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--panel-muted)]",
    socialButtonsBlockButtonText: "text-[var(--text)] font-semibold",
    dividerLine: "bg-[var(--line)]",
    dividerText: "text-[var(--text-muted)]",
    formFieldLabel: "text-[var(--text)]",
    formFieldInput: "border rounded-2xl bg-[var(--surface)] text-[var(--text)] shadow-none",
    formButtonPrimary: "rounded-2xl bg-[var(--accent)] text-white hover:opacity-95 shadow-none",
    footerActionText: "text-[var(--text-muted)]",
    footerActionLink: "text-[var(--accent)] hover:opacity-85",
    formResendCodeLink: "text-[var(--accent)]",
    identityPreviewText: "text-[var(--text)]",
    identityPreviewEditButton: "text-[var(--accent)]",
  },
  variables: {
    colorBackground: "var(--bg-elevated)",
    colorInputBackground: "var(--surface)",
    colorInputText: "var(--text)",
    colorText: "var(--text)",
    colorTextSecondary: "var(--text-muted)",
    colorPrimary: "var(--accent)",
    colorDanger: "var(--danger)",
    borderRadius: "1rem",
  },
};

export default function AccountForm({
  mode,
  expiredLink = false,
}: {
  mode: "sign-in" | "sign-up";
  expiredLink?: boolean;
}) {
  const fallback = <p role="status" className="app-copy p-6">Loading account form…</p>;

  return (
    <main className="app-page mx-auto max-w-lg py-10 sm:py-16">
      <Link href="/" className="mb-5 inline-block font-display text-lg font-bold">Everything AP</Link>
      {expiredLink && (
        <p role="status" className="app-panel mb-4 p-4 text-sm">
          This link no longer works. Sign in below or request a new link from the form.
        </p>
      )}
      {mode === "sign-in" ? (
        <SignIn
          path="/sign-in"
          routing="path"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/dashboard"
          signUpFallbackRedirectUrl="/setup-guide"
          appearance={appearance}
          fallback={fallback}
        />
      ) : (
        <SignUp
          path="/sign-up"
          routing="path"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/setup-guide"
          signInFallbackRedirectUrl="/dashboard"
          appearance={appearance}
          fallback={fallback}
        />
      )}
      <p className="mt-5 text-sm app-muted">Guest study progress is discarded. Create an account to save your progress as you study.</p>
      <GuestModeButton
        href={COURSE_CATALOG_HREF}
        label="Browse courses as a guest"
        className="app-secondary-button mt-5 w-full px-4 py-3 text-sm font-medium"
      />
    </main>
  );
}

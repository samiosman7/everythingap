"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { GUEST_COOKIE_NAME } from "@/lib/auth-constants";
import { cn } from "@/lib/utils";

export default function LogoutButton({ isGuest = false, className }: { isGuest?: boolean; className?: string }) {
  const router = useRouter();
  const { signOut } = useClerk();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleLogout() {
    setPending(true);
    setError(false);
    if (!isGuest) {
      try {
        await signOut({ redirectUrl: "/" });
      } catch {
        setError(true);
        setPending(false);
      }
      return;
    }
    document.cookie = `${GUEST_COOKIE_NAME}=; path=/; max-age=0; samesite=lax`;
    router.replace("/");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        className={cn(
          "rounded-lg border border-[#1e1e2e] px-3 py-1.5 text-sm font-body text-[#8888aa] transition-colors hover:border-[#2a2a3a] hover:text-[#e8e8f0] disabled:opacity-60",
          className
        )}
      >
        {isGuest ? "Exit guest mode" : pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs app-copy">Sign-out failed. Please try again.</p>}
    </>
  );
}

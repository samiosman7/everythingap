import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { GUEST_COOKIE_NAME } from "@/lib/auth-constants";

const isStudyRoute = createRouteMatcher(["/dashboard", "/settings", "/student-space", "/course/(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  if (!isStudyRoute(request) || request.cookies.get(GUEST_COOKIE_NAME)?.value === "1") return;

  const { userId } = await auth();
  if (userId) return;

  const signInUrl = new URL("/sign-in", request.url);
  signInUrl.searchParams.set("redirect_url", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    "/(api|trpc)(.*)",
  ],
};

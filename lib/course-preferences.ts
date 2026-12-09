import { GUEST_COOKIE_NAME } from "@/lib/auth-constants";

export const SELECTED_COURSES_KEY = "everythingap_selected_courses";

function isGuestModeActive() {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some(cookie => cookie === `${GUEST_COOKIE_NAME}=1`);
}

export function readSelectedCourseIds() {
  if (typeof window === "undefined") return [];
  if (isGuestModeActive()) return [];

  try {
    const value = window.localStorage.getItem(SELECTED_COURSES_KEY);
    if (!value) return [];
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function saveSelectedCourseIds(courseIds: string[]) {
  if (typeof window === "undefined") return;
  if (isGuestModeActive()) return;
  window.localStorage.setItem(SELECTED_COURSES_KEY, JSON.stringify(courseIds));
}
const ONBOARDING_COURSES_KEY = "everythingap_onboarding_courses";

export function readOnboardingCourseIds(): string[] | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(ONBOARDING_COURSES_KEY) ?? "null");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : null;
  } catch {
    return null;
  }
}

export function saveOnboardingCourseIds(ids: string[]) {
  sessionStorage.setItem(ONBOARDING_COURSES_KEY, JSON.stringify(ids));
}

export function clearOnboardingCourseIds() {
  sessionStorage.removeItem(ONBOARDING_COURSES_KEY);
}

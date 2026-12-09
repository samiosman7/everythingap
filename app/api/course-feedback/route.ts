import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in to send feedback." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const { courseId, section, kind, rating, description } = body ?? {};
  const message = typeof description === "string" ? description.trim() : "";
  const validRating = Number.isInteger(rating) && rating >= 1 && rating <= 5;
  if (typeof courseId !== "string" || !courseId || courseId.length > 128 ||
      !["overview", "notes", "flashcards", "quizzes"].includes(section) ||
      !["rating", "issue"].includes(kind) || message.length > 2000 ||
      (kind === "rating" && !validRating) || (kind === "issue" && !message)) {
    return NextResponse.json({ error: "Check your feedback and try again." }, { status: 400 });
  }

  try {
    const supabase = createAdminSupabaseClient();
    const { data: course, error: lookupError } = await supabase.from("courses").select("id").eq("id", courseId).maybeSingle();
    if (lookupError) throw lookupError;
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });

    const { error } = await supabase.from("course_feedback").insert({
      course_id: String(course.id), user_id: userId, section, kind,
      rating: kind === "rating" ? rating : null, description: message || null,
    });
    if (error) throw error;
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Feedback couldn’t be saved. Try again later." }, { status: 503 });
  }
}

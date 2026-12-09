"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";

export default function CourseFeedback({ courseId, section }: { courseId: string; section: string }) {
  const [kind, setKind] = useState<"rating" | "issue">("rating");
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setStatus("");
    setFailed(false);
    try {
      const response = await fetch("/api/course-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, section, kind, rating, description }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error ?? "Feedback couldn’t be saved.");
      }
      setStatus(kind === "rating" ? "Your rating was saved." : "Your issue was reported.");
      setRating(0);
      setDescription("");
    } catch (error) {
      setFailed(true);
      setStatus(error instanceof Error ? error.message : "Feedback couldn’t be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="app-panel mt-7 max-w-2xl p-5">
      <summary className="cursor-pointer font-semibold">Rate this course or report an issue</summary>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm font-semibold">
          Feedback type
          <select className="app-select mt-1 px-3 py-2" disabled={pending} value={kind} onChange={event => {
            setKind(event.target.value === "issue" ? "issue" : "rating");
            setStatus("");
          }}>
            <option value="rating">Course rating</option>
            <option value="issue">Report an issue</option>
          </select>
        </label>
        {kind === "rating" && (
          <fieldset disabled={pending}>
            <legend className="mb-2 text-sm font-semibold">Rating</legend>
            <div className="flex flex-wrap gap-1">
              {[1, 2, 3, 4, 5].map(value => (
                <label key={value} className="cursor-pointer">
                  <input type="radio" className="peer sr-only" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} required aria-label={value + (value === 1 ? " star" : " stars")} />
                  <span className="block rounded-lg p-2 theme-accent peer-focus-visible:ring-2">
                    <Star aria-hidden="true" className="h-5 w-5" fill={value <= rating ? "currentColor" : "none"} />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <label className="block text-sm font-semibold">
          {kind === "issue" ? "Describe the issue" : "Comments (optional)"}
          <textarea className="app-textarea mt-2 px-3 py-2" rows={3} value={description} maxLength={2000} required={kind === "issue"} onChange={event => setDescription(event.target.value)} />
        </label>
        <button type="submit" disabled={pending || (kind === "rating" ? rating === 0 : !description.trim())} className="app-primary-button px-4 py-2 text-sm disabled:opacity-60">
          {pending ? "Sending…" : kind === "issue" ? "Report issue" : "Submit rating"}
        </button>
        {status && <p role={failed ? "alert" : "status"} className="text-sm app-copy">{status}</p>}
      </form>
    </details>
  );
}

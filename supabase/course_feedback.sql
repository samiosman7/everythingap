create table if not exists public.course_feedback (
  id uuid primary key default gen_random_uuid(),
  course_id text not null,
  user_id text not null,
  section text not null check (section in ('overview', 'notes', 'flashcards', 'quizzes')),
  kind text not null check (kind in ('rating', 'issue')),
  rating smallint check (rating between 1 and 5),
  description text check (char_length(description) <= 2000),
  created_at timestamptz not null default now(),
  check (
    (kind = 'rating' and rating is not null) or
    (kind = 'issue' and rating is null and description is not null and char_length(btrim(description)) > 0)
  )
);

alter table public.course_feedback enable row level security;
revoke all on table public.course_feedback from public, anon, authenticated;
grant insert on table public.course_feedback to service_role;

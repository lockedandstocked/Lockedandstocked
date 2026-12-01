-- Lets a student have more than one tutor (and a tutor more than one student).
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.

create table if not exists public.student_tutors (
  student_id uuid not null references public.students(id) on delete cascade,
  tutor_id uuid not null references public.tutors(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (student_id, tutor_id)
);

create index if not exists student_tutors_tutor_idx on public.student_tutors (tutor_id);

alter table public.student_tutors enable row level security;
grant all on public.student_tutors to service_role;

-- Carry over every existing one-to-one pairing.
insert into public.student_tutors (student_id, tutor_id)
select id, assigned_tutor from public.students where assigned_tutor is not null
on conflict do nothing;

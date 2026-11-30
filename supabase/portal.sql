-- Locked and Stocked portal: accounts, pairings, assignments, documents, feedback and session logs.
-- Run this once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.
-- Requires schema.sql (students and tutors tables) to have been run first.

-- Portal accounts. Each row belongs to one login (auth.users). New accounts start as "pending"
-- and see nothing until staff approve them and link them to a student or tutor record.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('student', 'guardian', 'tutor')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  details text,
  student_id uuid references public.students(id) on delete set null,
  tutor_id uuid references public.tutors(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Parents/guardians can be linked to more than one student.
create table if not exists public.guardian_links (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  primary key (profile_id, student_id)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  created_by_name text,
  title text not null,
  description text,
  due_date date,
  status text not null default 'assigned' check (status in ('assigned', 'submitted', 'done')),
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  uploaded_by uuid references auth.users(id) on delete set null,
  uploader_name text,
  kind text not null default 'other'
    check (kind in ('transcript', 'essay', 'assignment', 'recommendation', 'other')),
  file_path text not null unique,
  file_name text not null,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  document_id uuid references public.documents(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  author_role text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.tutoring_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  tutor_id uuid references public.tutors(id) on delete set null,
  logged_by uuid references auth.users(id) on delete set null,
  logged_by_name text,
  session_date date not null,
  minutes int not null check (minutes > 0 and minutes <= 600),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists assignments_student_idx on public.assignments (student_id, created_at desc);
create index if not exists documents_student_idx on public.documents (student_id, created_at desc);
create index if not exists comments_student_idx on public.comments (student_id, created_at);
create index if not exists sessions_student_idx on public.tutoring_sessions (student_id, session_date desc);
create index if not exists students_tutor_idx on public.students (assigned_tutor);

-- Locked down: with RLS on and no policies, the public key can't touch these tables.
-- The website reads and writes only through the server, which checks who is allowed to see what.
alter table public.profiles enable row level security;
alter table public.guardian_links enable row level security;
alter table public.assignments enable row level security;
alter table public.documents enable row level security;
alter table public.comments enable row level security;
alter table public.tutoring_sessions enable row level security;

grant usage on schema public to service_role;
grant all on public.profiles, public.guardian_links, public.assignments, public.documents,
  public.comments, public.tutoring_sessions to service_role;

-- Private file storage for transcripts, essays and assignment uploads (10 MB per file).
-- Files are only ever reached through short-lived links the server creates after checking access.
insert into storage.buckets (id, name, public, file_size_limit)
values ('student-documents', 'student-documents', false, 10485760)
on conflict (id) do update set public = false, file_size_limit = 10485760;

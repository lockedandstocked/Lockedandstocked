-- Locked and Stocked database schema.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'matched', 'active', 'waitlist', 'inactive')),
  submitted_by text not null check (submitted_by in ('parent', 'student', 'school')),
  student_first_name text not null,
  student_last_name text not null,
  grade text not null,
  school text,
  city text not null,
  programs text[] not null default '{}',
  subjects text,
  languages text,
  guardian_name text not null,
  guardian_email text not null,
  guardian_phone text,
  student_email text,
  referral_source text,
  notes text,
  guardian_consent boolean not null default false,
  staff_notes text,
  assigned_tutor uuid
);

create table if not exists public.tutors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'onboarded', 'active', 'waitlist', 'inactive')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  school text not null,
  grad_year text,
  city text not null,
  format text not null check (format in ('in_person', 'virtual', 'either')),
  programs text[] not null default '{}',
  subjects text,
  languages text,
  hours_per_week text,
  motivation text,
  referral_source text,
  agreed_to_policy boolean not null default false,
  staff_notes text
);

alter table public.students
  drop constraint if exists students_assigned_tutor_fkey,
  add constraint students_assigned_tutor_fkey foreign key (assigned_tutor) references public.tutors(id) on delete set null;

-- Lock both tables down. With RLS on and no policies, the public (anon) key can't read or write anything.
-- The website writes through the server using the service-role key, which never reaches the browser.
alter table public.students enable row level security;
alter table public.tutors enable row level security;

create index if not exists students_created_idx on public.students (created_at desc);
create index if not exists tutors_created_idx on public.tutors (created_at desc);

-- Let the website's server key (service_role) read and write these tables.
grant usage on schema public to service_role;
grant all on public.students, public.tutors to service_role;

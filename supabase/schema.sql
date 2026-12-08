-- English AI Hub — Production Supabase Schema (Teacher & Student RBAC)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('teacher', 'student')) default 'student',
  preferred_language text not null check (preferred_language in ('en', 'kz')) default 'en',
  default_grade int not null check (default_grade between 5 and 11) default 8,
  default_level text not null check (default_level in ('A1', 'A2', 'B1', 'B2')) default 'B1',
  created_at timestamptz not null default now()
);

create table if not exists public.saved_materials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  tool text not null,
  grade int not null check (grade between 5 and 11),
  level text not null check (level in ('A1', 'A2', 'B1', 'B2')),
  topic text not null,
  mode text not null check (mode in ('demo', 'live')) default 'live',
  summary text,
  content jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  module_label text not null,
  score int not null check (score between 0 and 100),
  vocabulary_count int not null default 0,
  completed_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.saved_materials enable row level security;
alter table public.student_progress enable row level security;

create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Teachers manage own materials" on public.saved_materials
  for all using (auth.uid() = owner_id);

create policy "Students manage own progress" on public.student_progress
  for all using (auth.uid() = student_id);

-- Gleekids admin schema: content (CMS), users/clients, teachers, schedules, bookings.
-- Safe to run once on a fresh Supabase project (SQL Editor or CLI).

-- Extensions ---------------------------------------------------------------
create extension if not exists pgcrypto;

-- Profiles (mirrors auth.users) -------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('superadmin', 'admin', 'teacher', 'client')),
  first_name text,
  last_name text,
  email text,
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Helper: role check that avoids RLS recursion ----------------------------
-- Defined after profiles so the SQL function body validates correctly.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'superadmin')
  );
$$;

-- Content tables (CMS) -----------------------------------------------------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  icon text,
  title text not null,
  description text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text,
  bio text,
  color text default 'sun',
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  student text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Scheduling ---------------------------------------------------------------
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.teachers (id) on delete cascade,
  title text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'available' check (status in ('available', 'booked', 'blocked')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.profiles (id) on delete set null,
  teacher_id uuid references public.teachers (id) on delete set null,
  course_id uuid references public.courses (id) on delete set null,
  schedule_id uuid references public.schedules (id) on delete set null,
  client_name text,
  scheduled_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'scheduled', 'completed', 'cancelled')),
  is_trial boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- New user trigger ---------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, first_name, last_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'role', 'client'),
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row level security -------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.teachers enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.schedules enable row level security;
alter table public.bookings enable row level security;

-- Public read for CMS content (landing page)
drop policy if exists "content public read" on public.courses;
create policy "content public read" on public.courses for select using (true);
drop policy if exists "content admin write" on public.courses;
create policy "content admin write" on public.courses for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "content public read" on public.teachers;
create policy "content public read" on public.teachers for select using (true);
drop policy if exists "content admin write" on public.teachers;
create policy "content admin write" on public.teachers for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "content public read" on public.testimonials;
create policy "content public read" on public.testimonials for select using (true);
drop policy if exists "content admin write" on public.testimonials;
create policy "content admin write" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "content public read" on public.faqs;
create policy "content public read" on public.faqs for select using (true);
drop policy if exists "content admin write" on public.faqs;
create policy "content admin write" on public.faqs for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "content public read" on public.site_settings;
create policy "content public read" on public.site_settings for select using (true);
drop policy if exists "content admin write" on public.site_settings;
create policy "content admin write" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: self read/update, admin full
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());
drop policy if exists "profiles admin write" on public.profiles;
create policy "profiles admin write" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Schedules: authenticated read, admin full
drop policy if exists "schedules read" on public.schedules;
create policy "schedules read" on public.schedules for select using (auth.role() = 'authenticated' or public.is_admin());
drop policy if exists "schedules admin write" on public.schedules;
create policy "schedules admin write" on public.schedules for all using (public.is_admin()) with check (public.is_admin());

-- Bookings: admin full, clients see their own
drop policy if exists "bookings admin all" on public.bookings;
create policy "bookings admin all" on public.bookings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "bookings client read" on public.bookings;
create policy "bookings client read" on public.bookings for select using (auth.uid() = client_id or public.is_admin());
drop policy if exists "bookings client insert" on public.bookings;
create policy "bookings client insert" on public.bookings for insert with check (auth.uid() = client_id or public.is_admin());

-- Seed content (only when tables are empty) --------------------------------
do $$
begin
  if not exists (select 1 from public.courses) then
    insert into public.courses (icon, title, description, sort) values
      ('READ', 'Reading', 'Build fluency, comprehension, and a love for stories through age-friendly passages and guided reading tasks.', 1),
      ('PEN', 'Grammar', 'Learn sentence patterns, tenses, and everyday language rules with interactive examples and simple practice.', 2),
      ('BIZ', 'Business English', 'Practice professional vocabulary, clear speaking, and workplace communication for teen and adult learners.', 3),
      ('TEST', 'KET/PET/FCE Tests Preparation', 'Prepare for Cambridge-style exams with focused lessons, mock practice, feedback, and progress checkpoints.', 4),
      ('A-Z', 'Phonics', 'Connect sounds and letters through songs, blending games, and playful pronunciation routines.', 5);
  end if;

  if not exists (select 1 from public.teachers) then
    insert into public.teachers (name, role_title, bio, color, sort) values
      ('Teacher Mia', 'Phonics & Reading Coach', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. She keeps lessons warm, clear, and full of practice.', 'sun', 1),
      ('Teacher Ben', 'Grammar & Speaking Tutor', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. He helps students explain ideas with courage.', 'sky', 2),
      ('Teacher Lani', 'Test Prep Specialist', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. She guides learners through steady exam routines.', 'mint', 3);
  end if;

  if not exists (select 1 from public.testimonials) then
    insert into public.testimonials (quote, student, sort) values
      ('My child became more excited to answer in English after the free trial. The lessons feel playful and organized.', 'Minh, Vietnam', 1),
      ('The teacher is patient and uses pictures, questions, and games. We can see steady progress every week.', 'Soojin, Korea', 2),
      ('Gleekids helped me prepare for speaking tasks with simple steps and lots of useful feedback.', 'Wei, Taiwan', 3);
  end if;

  if not exists (select 1 from public.faqs) then
    insert into public.faqs (question, answer, sort) values
      ('How long is the free trial?', 'The free trial is 25 minutes and helps families experience the Gleekids lesson style.', 1),
      ('Do you teach beginners?', 'Yes. Tutors can support Starter, Intermediate, and Advanced learners with level-friendly lessons.', 2),
      ('Can adults enroll too?', 'Yes. Gleekids tutors can teach kids and adults, including Business English learners.', 3);
  end if;
end $$;

insert into public.site_settings (key, value) values
  ('contact', '{"phone": "+63 900 000 0000", "email": "hello@gleekids.com", "address": "Lorem ipsum building, Cebu City, Philippines", "wechat": "Gleekids WeChat QR"}'::jsonb)
on conflict (key) do nothing;

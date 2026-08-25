-- =============================================================================
-- Gleekids — FULL DATABASE BOOTSTRAP (portable)
-- =============================================================================
-- One self-contained, idempotent script that recreates the entire schema used
-- by the app: tables, helper functions, the auth trigger, row-level security
-- policies, and seed data.
--
-- Use this when moving the project to a NEW Supabase project / server:
--   Option A (Supabase Dashboard): open SQL Editor -> paste this whole file -> Run.
--   Option B (psql):  psql "<connection-string>" -f supabase/schema.sql
--   Option C (CLI):   supabase db push   (uses the numbered files in migrations/)
--
-- Notes:
--   * Targets a Supabase-compatible database (expects the `auth` schema, i.e.
--     auth.users, auth.uid(), auth.role()). On vanilla Postgres those do not
--     exist and the profiles FK / trigger / policies would need adjusting.
--   * Safe to re-run: tables use IF NOT EXISTS, policies are dropped first,
--     and seeds only insert when the target table is empty.
--   * This mirrors migrations 0001–0004 combined.
-- =============================================================================

begin;

-- Extensions ------------------------------------------------------------------
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

-- Profiles (mirrors auth.users)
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

-- CMS content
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

create table if not exists public.overview_cards (
  id uuid primary key default gen_random_uuid(),
  icon text,
  title text not null,
  description text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.nationalities (
  id uuid primary key default gen_random_uuid(),
  icon text,
  title text not null,
  description text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollment_steps (
  id uuid primary key default gen_random_uuid(),
  step text,
  title text not null,
  description text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tutor_highlights (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.nav_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Page builder: ordered, toggleable landing-page blocks
create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text,
  settings jsonb not null default '{}'::jsonb,
  visible boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- Scheduling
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

-- ----------------------------------------------------------------------------
-- Functions & triggers
-- ----------------------------------------------------------------------------

-- Role check used by policies (SECURITY DEFINER avoids RLS recursion).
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

-- Create a profile row automatically for every new auth user.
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

-- ----------------------------------------------------------------------------
-- Row level security
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.teachers enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.overview_cards enable row level security;
alter table public.nationalities enable row level security;
alter table public.enrollment_steps enable row level security;
alter table public.tutor_highlights enable row level security;
alter table public.nav_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.page_sections enable row level security;
alter table public.schedules enable row level security;
alter table public.bookings enable row level security;

-- Public-read / admin-write for all CMS/content tables.
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'courses', 'teachers', 'testimonials', 'faqs', 'overview_cards',
    'nationalities', 'enrollment_steps', 'tutor_highlights', 'nav_links',
    'site_settings', 'page_sections'
  ]
  loop
    execute format('drop policy if exists "content public read" on public.%I;', tbl);
    execute format('create policy "content public read" on public.%I for select using (true);', tbl);
    execute format('drop policy if exists "content admin write" on public.%I;', tbl);
    execute format(
      'create policy "content admin write" on public.%I for all using (public.is_admin()) with check (public.is_admin());',
      tbl
    );
  end loop;
end $$;

-- Profiles: self read/update, admin full.
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());
drop policy if exists "profiles admin write" on public.profiles;
create policy "profiles admin write" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Schedules: authenticated read, admin full.
drop policy if exists "schedules read" on public.schedules;
create policy "schedules read" on public.schedules for select using (auth.role() = 'authenticated' or public.is_admin());
drop policy if exists "schedules admin write" on public.schedules;
create policy "schedules admin write" on public.schedules for all using (public.is_admin()) with check (public.is_admin());

-- Bookings: admin full, clients see/create their own.
drop policy if exists "bookings admin all" on public.bookings;
create policy "bookings admin all" on public.bookings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "bookings client read" on public.bookings;
create policy "bookings client read" on public.bookings for select using (auth.uid() = client_id or public.is_admin());
drop policy if exists "bookings client insert" on public.bookings;
create policy "bookings client insert" on public.bookings for insert with check (auth.uid() = client_id or public.is_admin());

-- ----------------------------------------------------------------------------
-- Seed data (only inserts when the target table is empty)
-- ----------------------------------------------------------------------------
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

  if not exists (select 1 from public.overview_cards) then
    insert into public.overview_cards (icon, title, description, sort) values
      ('ABC', 'Company Background', 'Gleekids brings cheerful online ESL learning to young learners through caring teachers, flexible lessons, and confidence-building practice.', 1),
      ('GO', 'Mission & Vision', 'Our mission is to make English joyful and useful. Our vision is to help learners speak with confidence anywhere in the world.', 2),
      ('PIN', 'Location & Service Areas', 'Based in the Philippines and serving families across Vietnam, China, Mongolia, Korea, Taiwan, and nearby communities online.', 3);
  end if;

  if not exists (select 1 from public.nationalities) then
    insert into public.nationalities (icon, title, description, sort) values
      ('VN', 'Vietnamese Learners', 'Friendly lessons for curious Vietnamese students.', 1),
      ('CN', 'Chinese Learners', 'Supportive English practice for Chinese families.', 2),
      ('MN', 'Mongolian Learners', 'Clear activities for young Mongolian speakers.', 3),
      ('KR', 'Korean Learners', 'Confidence-building classes for Korean students.', 4),
      ('TW', 'Taiwanese Learners', 'Bright lessons for Taiwanese kids and teens.', 5);
  end if;

  if not exists (select 1 from public.enrollment_steps) then
    insert into public.enrollment_steps (step, title, description, sort) values
      ('01', 'Free Trial', 'Start with a 25-minute trial class so the learner can meet a tutor and try the lesson style.', 1),
      ('02', 'Class Scheduling', 'Choose a practical schedule that fits school, family routines, and learner availability.', 2),
      ('03', 'Payment', 'Confirm the selected package and complete payment before the first official class.', 3),
      ('04', 'Actual Class', 'Join class, practice actively, and receive helpful guidance from a Gleekids tutor.', 4);
  end if;

  if not exists (select 1 from public.tutor_highlights) then
    insert into public.tutor_highlights (label, sort) values
      ('Flexible lesson handling for different learning needs', 1),
      ('Capable of teaching kids, teens, and adult learners', 2),
      ('Engaging support for Starter, Intermediate, and Advanced levels', 3);
  end if;

  if not exists (select 1 from public.nav_links) then
    insert into public.nav_links (label, href, sort) values
      ('Courses', '#courses', 1),
      ('Teachers', '#teachers', 2),
      ('Enrollment', '#enrollment', 3),
      ('Partners', '#partners', 4),
      ('Contact', '#contact', 5);
  end if;

  if not exists (select 1 from public.page_sections) then
    insert into public.page_sections (type, title, position, settings) values
      ('hero', 'Hero', 0, '{"eyebrow":"Online ESL for bright young learners","title":"Playful English classes that help kids speak with glee.","lead":"Gleekids connects families with quality Philippine-based teachers for reading, phonics, grammar, test preparation, and confidence-building conversations.","primaryCta":"Schedule a Free Trial","secondaryCta":"Explore Courses","stats":[{"value":"25 min","label":"free trial"},{"value":"5+","label":"course tracks"},{"value":"3","label":"learner levels"}]}'::jsonb),
      ('overview', 'Overview cards', 1, '{"eyebrow":"Company Overview","title":"A friendly ESL space built around confidence.","description":"We keep lessons structured, encouraging, and lively so young learners can enjoy English while building practical skills."}'::jsonb),
      ('courses', 'Courses', 2, '{"eyebrow":"Courses Offered","title":"Choose the right path for every learner.","description":"Each course uses clear goals, playful practice, and tutor feedback to help students move forward."}'::jsonb),
      ('teachers', 'Teachers', 3, '{"eyebrow":"Teachers","title":"Meet cheerful tutors who guide every step.","description":"Teacher photos are represented with playful placeholders until final team images are ready."}'::jsonb),
      ('testimonials', 'Testimonials', 4, '{"eyebrow":"Student Testimonials","title":"Families notice happier practice and clearer progress.","description":"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae sem id justo cursus laoreet."}'::jsonb),
      ('enrollment', 'Enrollment steps', 5, '{"eyebrow":"Enrollment Process","title":"Start learning in four simple steps.","description":"From trial class to actual lessons, the process is clear for parents, students, and partners."}'::jsonb),
      ('tutors_partners', 'Tutors & Partners', 6, '{"tutors":{"eyebrow":"Gleek Tutors","title":"Flexible lessons for many learning styles.","description":"Our tutors adapt lessons for kids and adults while keeping students engaged across skill levels."},"partners":{"eyebrow":"Partnership Opportunities","title":"Partner with quality teachers based in the Philippines.","body":"We welcome schools, agencies, and learning communities looking for dependable ESL support. Lorem ipsum dolor sit amet, consectetur adipiscing elit.","cta":"Become a Partner"}}'::jsonb),
      ('demographics_faqs', 'Demographics & FAQs', 7, '{"demographics":{"eyebrow":"Student Demographics","title":"Welcoming learners across Asia.","description":"Gleekids lessons support students from different backgrounds with patient, clear communication."},"faqs":{"eyebrow":"FAQs","title":"Quick answers for families.","description":"Common questions before scheduling a free trial."}}'::jsonb),
      ('contact', 'Contact', 8, '{"eyebrow":"Contact Us","title":"Ready for a cheerful English class?","description":"Book a free trial, ask about class schedules, or start a partnership conversation with Gleekids.","wechatNote":"WeChat QR Code placeholder"}'::jsonb);
  end if;
end $$;

-- site_settings: contact details + all landing-page copy
insert into public.site_settings (key, value) values
  ('contact', '{"phone": "+63 900 000 0000", "email": "hello@gleekids.com", "address": "Lorem ipsum building, Cebu City, Philippines", "wechat": "Gleekids WeChat QR"}'::jsonb)
on conflict (key) do nothing;

insert into public.site_settings (key, value) values (
  'copy',
  '{
    "header": { "cta": "Free Trial" },
    "hero": {
      "eyebrow": "Online ESL for bright young learners",
      "title": "Playful English classes that help kids speak with glee.",
      "lead": "Gleekids connects families with quality Philippine-based teachers for reading, phonics, grammar, test preparation, and confidence-building conversations.",
      "primaryCta": "Schedule a Free Trial",
      "secondaryCta": "Explore Courses",
      "stats": [
        { "value": "25 min", "label": "free trial" },
        { "value": "5+", "label": "course tracks" },
        { "value": "3", "label": "learner levels" }
      ]
    },
    "overview": {
      "eyebrow": "Company Overview",
      "title": "A friendly ESL space built around confidence.",
      "description": "We keep lessons structured, encouraging, and lively so young learners can enjoy English while building practical skills."
    },
    "courses": {
      "eyebrow": "Courses Offered",
      "title": "Choose the right path for every learner.",
      "description": "Each course uses clear goals, playful practice, and tutor feedback to help students move forward."
    },
    "teachers": {
      "eyebrow": "Teachers",
      "title": "Meet cheerful tutors who guide every step.",
      "description": "Teacher photos are represented with playful placeholders until final team images are ready."
    },
    "testimonials": {
      "eyebrow": "Student Testimonials",
      "title": "Families notice happier practice and clearer progress.",
      "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae sem id justo cursus laoreet."
    },
    "enrollment": {
      "eyebrow": "Enrollment Process",
      "title": "Start learning in four simple steps.",
      "description": "From trial class to actual lessons, the process is clear for parents, students, and partners."
    },
    "tutors": {
      "eyebrow": "Gleek Tutors",
      "title": "Flexible lessons for many learning styles.",
      "description": "Our tutors adapt lessons for kids and adults while keeping students engaged across skill levels."
    },
    "partners": {
      "eyebrow": "Partnership Opportunities",
      "title": "Partner with quality teachers based in the Philippines.",
      "body": "We welcome schools, agencies, and learning communities looking for dependable ESL support. Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      "cta": "Become a Partner"
    },
    "demographics": {
      "eyebrow": "Student Demographics",
      "title": "Welcoming learners across Asia.",
      "description": "Gleekids lessons support students from different backgrounds with patient, clear communication."
    },
    "faqs": {
      "eyebrow": "FAQs",
      "title": "Quick answers for families.",
      "description": "Common questions before scheduling a free trial."
    },
    "contact": {
      "eyebrow": "Contact Us",
      "title": "Ready for a cheerful English class?",
      "description": "Book a free trial, ask about class schedules, or start a partnership conversation with Gleekids.",
      "wechatNote": "WeChat QR Code placeholder"
    },
    "footer": {
      "tagline": "Playful ESL learning for kids, teens, and partners."
    }
  }'::jsonb
)
on conflict (key) do nothing;

commit;

-- =============================================================================
-- After running this on a fresh project, create your admin login by running:
--   SUPABASE_SERVICE_ROLE_KEY=xxxx npm run create-admin
-- (see scripts/create-admin.mjs and SUPABASE_SETUP.md)
-- =============================================================================

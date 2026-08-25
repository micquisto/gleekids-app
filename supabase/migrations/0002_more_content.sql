-- Move the remaining static landing content into the database:
-- overview cards, student demographics (nationalities), enrollment steps,
-- tutor highlights, and navigation links.

-- Tables -------------------------------------------------------------------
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

-- Row level security: public read, admin write ----------------------------
alter table public.overview_cards enable row level security;
alter table public.nationalities enable row level security;
alter table public.enrollment_steps enable row level security;
alter table public.tutor_highlights enable row level security;
alter table public.nav_links enable row level security;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['overview_cards', 'nationalities', 'enrollment_steps', 'tutor_highlights', 'nav_links']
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

-- Seed content (only when tables are empty) --------------------------------
do $$
begin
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
end $$;

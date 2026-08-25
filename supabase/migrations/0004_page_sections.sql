-- Block-based page builder: an ordered, toggleable list of landing sections.
-- Each row is a "block" with a type, JSON settings (copy/options), a position,
-- and a visibility flag. Collection-backed blocks (courses, teachers, etc.)
-- render items from their existing CMS tables.

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text,
  settings jsonb not null default '{}'::jsonb,
  visible boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.page_sections enable row level security;

drop policy if exists "content public read" on public.page_sections;
create policy "content public read" on public.page_sections for select using (true);
drop policy if exists "content admin write" on public.page_sections;
create policy "content admin write" on public.page_sections for all using (public.is_admin()) with check (public.is_admin());

-- Seed the default layout (only when empty) ---------------------------------
do $$
begin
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

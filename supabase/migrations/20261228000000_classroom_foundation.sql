-- PASSJAMB classroom foundation. Apply only to the dedicated PASSJAMB Supabase project.
create table if not exists public.classroom_teachers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 60),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.classroom_questions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(btrim(subject)) between 2 and 80),
  topic text not null check (char_length(btrim(topic)) between 2 and 120),
  question text not null check (char_length(btrim(question)) between 8 and 1200),
  status text not null default 'open' check (status in ('open','answered','hidden')),
  created_at timestamptz not null default now()
);
create table if not exists public.classroom_replies (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.classroom_questions(id) on delete cascade,
  teacher_id uuid not null references public.classroom_teachers(user_id) on delete restrict,
  reply text not null check (char_length(btrim(reply)) between 2 and 3000),
  created_at timestamptz not null default now()
);
create table if not exists public.teacher_announcements (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.classroom_teachers(user_id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 4 and 120),
  body text not null check (char_length(btrim(body)) between 10 and 2000),
  subject text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.classroom_teachers enable row level security;
alter table public.classroom_questions enable row level security;
alter table public.classroom_replies enable row level security;
alter table public.teacher_announcements enable row level security;

create policy "Students can read own questions and teachers can read all"
on public.classroom_questions for select to authenticated
using (student_id = (select auth.uid()) or exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active));
create policy "Students can submit their own questions"
on public.classroom_questions for insert to authenticated
with check (student_id = (select auth.uid()) and status = 'open');
create policy "Teachers can update question status"
on public.classroom_questions for update to authenticated
using (exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active))
with check (exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active));
create policy "Users can read teacher directory"
on public.classroom_teachers for select to authenticated using (active = true);
create policy "Teachers can reply to classroom questions"
on public.classroom_replies for insert to authenticated
with check (teacher_id = (select auth.uid()) and exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active));
create policy "Question owners and teachers can read replies"
on public.classroom_replies for select to authenticated
using (
  exists (select 1 from public.classroom_questions q where q.id = question_id and q.student_id = (select auth.uid()))
  or exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active)
);
create policy "Students can read published announcements"
on public.teacher_announcements for select to authenticated using (published = true);
create policy "Teachers can manage their announcements"
on public.teacher_announcements for all to authenticated
using (teacher_id = (select auth.uid()) and exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active))
with check (teacher_id = (select auth.uid()) and exists (select 1 from public.classroom_teachers t where t.user_id = (select auth.uid()) and t.active));
grant select, insert on public.classroom_questions to authenticated;
grant update (status) on public.classroom_questions to authenticated;
grant select, insert on public.classroom_replies to authenticated;
grant select on public.classroom_teachers, public.teacher_announcements to authenticated;
grant insert, update, delete on public.teacher_announcements to authenticated;

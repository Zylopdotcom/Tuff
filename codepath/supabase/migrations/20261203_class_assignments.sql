-- Already applied to the codepath Supabase project; kept here as a record.
-- Class assignments: a teacher creates an assignment (with EduBot's help) for the students of one
-- class who are on one path. Students submit their code, EduBot checks it against the teacher's
-- checks, and the result is stored so the teacher can follow it.

-- 1. Assignments ------------------------------------------------------------------------------
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references public.users(id) on delete cascade,
  -- Only the class's students on this path get the assignment.
  path text not null check (char_length(path) between 1 and 40),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  instructions text not null check (char_length(btrim(instructions)) between 1 and 4000),
  starter_code text not null default '' check (char_length(starter_code) <= 4000),
  -- The editor language the student writes in (e.g. html or javascript on the web path).
  editor text not null default 'javascript'
    check (editor in ('javascript', 'html', 'python', 'shell', 'swift', 'csharp', 'kotlin', 'cpp')),
  -- What the work must do to pass; EduBot checks each one.
  checks text[] not null check (cardinality(checks) between 1 and 8 and char_length(array_to_string(checks, '')) <= 2000),
  -- The levels of the path the assignment uses, for the teacher's overview.
  topics text[] not null default '{}' check (cardinality(topics) <= 20),
  due_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists assignments_class_idx on public.assignments (class_id, created_at);

-- True when the signed-in user is a student of that class on that path.
create or replace function public.is_assigned(cid uuid, p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.users u
    where u.id = (select auth.uid()) and u.role = 'student' and u.class_id = cid and u.language = p
  )
$$;
revoke all on function public.is_assigned(uuid, text) from public, anon;
grant execute on function public.is_assigned(uuid, text) to authenticated;

alter table public.assignments enable row level security;
create policy "Teachers manage their class assignments" on public.assignments for all to authenticated
  using (teacher_id = (select auth.uid()))
  with check (
    teacher_id = (select auth.uid())
    and exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = (select auth.uid()))
  );
create policy "Students read their assignments" on public.assignments for select to authenticated
  using (public.is_assigned(class_id, path));

-- 2. Submissions (one row per student and assignment; resubmitting updates it) -----------------
create table if not exists public.assignment_submissions (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.users(id) on delete cascade,
  code text not null check (char_length(code) <= 8000),
  passed boolean not null default false,
  feedback text not null default '' check (char_length(feedback) <= 2000),
  -- One entry per check of the assignment, in the same order.
  check_results boolean[] not null default '{}' check (cardinality(check_results) <= 8),
  attempts integer not null default 1,
  submitted_at timestamptz not null default now(),
  first_passed_at timestamptz,
  primary key (assignment_id, student_id)
);
create index if not exists assignment_submissions_student_idx on public.assignment_submissions (student_id);

-- The time and the attempt count come from the database. A passed assignment is final.
create or replace function public.stamp_submission() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.submitted_at := now();
  if tg_op = 'INSERT' then
    new.attempts := 1;
  else
    if old.passed then
      raise exception 'This assignment is already passed';
    end if;
    new.assignment_id := old.assignment_id;
    new.student_id := old.student_id;
    new.attempts := old.attempts + 1;
  end if;
  new.first_passed_at := case when new.passed then now() end;
  return new;
end;
$$;
drop trigger if exists stamp_submission on public.assignment_submissions;
create trigger stamp_submission before insert or update on public.assignment_submissions
  for each row execute function public.stamp_submission();
revoke all on function public.stamp_submission() from public, anon, authenticated;

alter table public.assignment_submissions enable row level security;
create policy "Students read their submissions" on public.assignment_submissions for select to authenticated
  using (student_id = (select auth.uid()));
create policy "Students submit their work" on public.assignment_submissions for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and exists (select 1 from public.assignments a where a.id = assignment_id and public.is_assigned(a.class_id, a.path))
  );
create policy "Students resubmit their work" on public.assignment_submissions for update to authenticated
  using (student_id = (select auth.uid()))
  with check (
    student_id = (select auth.uid())
    and exists (select 1 from public.assignments a where a.id = assignment_id and public.is_assigned(a.class_id, a.path))
  );
create policy "Teachers read submissions to their assignments" on public.assignment_submissions for select to authenticated
  using (exists (select 1 from public.assignments a where a.id = assignment_id and a.teacher_id = (select auth.uid())));

-- 3. Assignment checks are part of the attempt log too ----------------------------------------
alter table public.learning_events drop constraint if exists learning_events_kind_check;
alter table public.learning_events add constraint learning_events_kind_check
  check (kind in ('quiz', 'review', 'hint', 'error_explained', 'interview', 'run', 'tutor', 'assignment'));

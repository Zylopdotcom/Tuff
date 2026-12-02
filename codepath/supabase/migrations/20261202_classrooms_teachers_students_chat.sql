-- Already applied to the codepath Supabase project; kept here as a record.
-- Classrooms: teachers (role 'teacher') own classes; students (role 'student') belong to one class
-- and are created by their teacher through the class-admin Edge Function. Each class has a group chat.

-- 1. Roles and classes ------------------------------------------------------------------------
alter table public.users add column if not exists role text not null default 'learner'
  check (role in ('learner', 'teacher', 'student'));

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now()
);
create index if not exists classes_teacher_idx on public.classes (teacher_id);

alter table public.users add column if not exists class_id uuid references public.classes(id) on delete set null;
create index if not exists users_class_idx on public.users (class_id);

-- 2. Helper functions (security definer, so policies can use them without recursion) --------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.users where id = (select auth.uid())
$$;

create or replace function public.is_teacher_of(student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.users s join public.classes c on c.id = s.class_id
    where s.id = student and c.teacher_id = (select auth.uid())
  )
$$;

create or replace function public.is_class_member(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes c where c.id = cid and c.teacher_id = (select auth.uid()))
      or exists (select 1 from public.users u where u.id = (select auth.uid()) and u.class_id = cid)
$$;

revoke all on function public.my_role() from public, anon;
revoke all on function public.is_teacher_of(uuid) from public, anon;
revoke all on function public.is_class_member(uuid) from public, anon;
grant execute on function public.my_role() to authenticated;
grant execute on function public.is_teacher_of(uuid) to authenticated;
grant execute on function public.is_class_member(uuid) to authenticated;

-- 3. Profiles ----------------------------------------------------------------------------------
-- Self-signup may only create learners and teachers; students are created by the Edge Function.
drop policy if exists "Users create own profile" on public.users;
create policy "Users create own profile" on public.users for insert to authenticated
  with check (id = (select auth.uid()) and role in ('learner', 'teacher') and class_id is null);

create policy "Teachers read their students" on public.users for select to authenticated
  using (public.is_teacher_of(id));

-- Signed-in users can never change their own role or class, and students cannot change their path.
-- (The Edge Function uses the service role, which this guard does not apply to.)
create or replace function public.guard_profile_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if coalesce((select auth.jwt()) ->> 'role', '') = 'authenticated' then
    if new.role is distinct from old.role or new.class_id is distinct from old.class_id then
      raise exception 'Role and class can only be changed by a teacher';
    end if;
    if old.role = 'student' and new.language is distinct from old.language then
      raise exception 'Your teacher chooses your path';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_profile_update on public.users;
create trigger guard_profile_update before update on public.users
  for each row execute function public.guard_profile_update();

-- 4. Classes -----------------------------------------------------------------------------------
alter table public.classes enable row level security;
create policy "Teachers and members read classes" on public.classes for select to authenticated
  using (teacher_id = (select auth.uid()) or public.is_class_member(id));
create policy "Teachers create classes" on public.classes for insert to authenticated
  with check (teacher_id = (select auth.uid()) and public.my_role() = 'teacher');
create policy "Teachers rename their classes" on public.classes for update to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy "Teachers delete their classes" on public.classes for delete to authenticated
  using (teacher_id = (select auth.uid()));

-- 5. Teachers can read their students' attempt log (for progress and time per level) -----------
create policy "Teachers read their students' events" on public.learning_events for select to authenticated
  using (public.is_teacher_of(user_id));

-- 6. Class group chat --------------------------------------------------------------------------
create table if not exists public.class_messages (
  id bigint generated always as identity primary key,
  class_id uuid not null references public.classes(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  sender_name text not null default '',
  sender_role text not null default '',
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists class_messages_class_time_idx on public.class_messages (class_id, created_at);

-- The sender's name, role and the time come from the database, not from the client.
create or replace function public.stamp_class_message() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select u.username, u.role into new.sender_name, new.sender_role from public.users u where u.id = new.sender_id;
  new.created_at := now();
  return new;
end;
$$;
drop trigger if exists stamp_class_message on public.class_messages;
create trigger stamp_class_message before insert on public.class_messages
  for each row execute function public.stamp_class_message();

alter table public.class_messages enable row level security;
create policy "Members read their class chat" on public.class_messages for select to authenticated
  using (public.is_class_member(class_id));
create policy "Members post in their class chat" on public.class_messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.is_class_member(class_id));

-- Live updates for the chat (Supabase Realtime respects the policies above).
do $$ begin
  alter publication supabase_realtime add table public.class_messages;
exception when duplicate_object then null; end $$;

-- 7. Trigger functions run automatically and must not be callable through the API.
revoke all on function public.stamp_class_message() from public, anon, authenticated;
revoke all on function public.guard_profile_update() from public, anon, authenticated;

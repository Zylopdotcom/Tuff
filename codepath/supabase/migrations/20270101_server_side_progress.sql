-- Already applied to the codepath Supabase project; kept here as a record.
-- Progress decided by the database, AI limits, verifiable certificates, class leaderboard,
-- teacher insights and saved playground snippets. Everything here is additive; the step that
-- stops browsers from writing progress directly is 20270102_lock_progress.sql.

-- 1. Private schema: internal tables and functions the API cannot reach ------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- How many levels each step of each path has (levels are numbered 1..n). Kept in sync with
-- src/data/languages.ts by src/lib/curriculum.test.ts.
create table if not exists private.curriculum (path text primary key, levels int[] not null);
insert into private.curriculum (path, levels) values
  ('javascript', array[5,6,5,5,3]),
  ('python', array[6,5,5,5,3]),
  ('swift', array[5,5,3,3,3]),
  ('csharp', array[6,5,5,4,3]),
  ('kotlin', array[6,5,4,4,3]),
  ('cybersecurity', array[5,5,5,5,4]),
  ('cpp', array[6,4,4,5,4])
on conflict (path) do update set levels = excluded.levels;

-- 2. New profile, class and log fields ----------------------------------------------------------
alter table public.users add column if not exists streak_freezes smallint not null default 1 check (streak_freezes between 0 and 2);
alter table public.users add column if not exists daily_goal smallint not null default 50 check (daily_goal in (20, 50, 100));
alter table public.classes add column if not exists leaderboard boolean not null default true;

alter table public.learning_events drop constraint if exists learning_events_kind_check;
alter table public.learning_events add constraint learning_events_kind_check
  check (kind in ('quiz', 'review', 'hint', 'error_explained', 'interview', 'run', 'tutor', 'assignment', 'practice'));
create index if not exists learning_events_user_time_idx on public.learning_events (user_id, created_at);
drop policy if exists "Users read own events" on public.learning_events;
create policy "Users read own events" on public.learning_events for select to authenticated
  using (user_id = (select auth.uid()));

-- 3. XP ledger: every award once, with its reason ------------------------------------------------
create table if not exists public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  amount integer not null check (amount between 1 and 200),
  reason text not null check (reason in ('level', 'badge', 'login', 'interview', 'assignment', 'practice')),
  -- What it was for (a level key, badge id, date, assignment id...), so nothing is awarded twice.
  ref text not null,
  created_at timestamptz not null default now(),
  unique (user_id, reason, ref)
);
create index if not exists xp_events_user_time_idx on public.xp_events (user_id, created_at);
alter table public.xp_events enable row level security;
create policy "Users read own XP" on public.xp_events for select to authenticated using (user_id = (select auth.uid()));

-- 4. Certificates with a code anyone can check ---------------------------------------------------
create or replace function private.certificate_code() returns text
language sql volatile set search_path = '' as $$
  -- 8 characters without look-alikes (no 0/O, 1/I/L), from the strong random generator.
  select 'CP-' || substr(c, 1, 4) || '-' || substr(c, 5, 4) from (
    select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(b, i) % 31, 1), '') as c
    from (select extensions.gen_random_bytes(8) as b) r, generate_series(0, 7) i
  ) x
$$;

create table if not exists public.certificates (
  id text primary key default private.certificate_code(),
  user_id uuid not null references public.users(id) on delete cascade,
  key text not null, -- "<path>:step:<index>" or "<path>:path"
  earned_at timestamptz not null default now(),
  unique (user_id, key)
);
alter table public.certificates enable row level security;
create policy "Users read own certificates" on public.certificates for select to authenticated using (user_id = (select auth.uid()));
-- Certificates earned before this table existed.
insert into public.certificates (user_id, key, earned_at)
  select u.id, c.key, (c.value #>> '{}')::timestamptz from public.users u, jsonb_each(u.certificates) c
on conflict (user_id, key) do nothing;

create or replace function public.verify_certificate(p_id text)
returns table (holder text, key text, earned_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select u.username, c.key, c.earned_at from public.certificates c join public.users u on u.id = c.user_id
  where c.id = upper(btrim(p_id))
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- 5. Awarding (internal helpers) -----------------------------------------------------------------
create or replace function private.award(uid uuid, amt int, why text, what text) returns int
language plpgsql security definer set search_path = '' as $$
declare added bigint;
begin
  insert into public.xp_events (user_id, amount, reason, ref) values (uid, amt, why, what)
    on conflict (user_id, reason, ref) do nothing returning id into added;
  if added is null then return 0; end if;
  update public.users set xp = xp + amt where id = uid;
  return amt;
end;
$$;

-- Adds the badges the user doesn't have yet (25 XP each) and returns them.
create or replace function private.give_badges(uid uuid, ids text[]) returns text[]
language plpgsql security definer set search_path = '' as $$
declare fresh text[]; b text;
begin
  select coalesce(array_agg(i), '{}') into fresh from unnest(ids) i, public.users u
    where u.id = uid and not i = any (u.badges);
  if cardinality(fresh) > 0 then
    update public.users set badges = badges || fresh where id = uid;
    foreach b in array fresh loop perform private.award(uid, 25, 'badge', b); end loop;
  end if;
  return fresh;
end;
$$;

create or replace function private.step_done(done text[], p text, s int) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(bool_and((p || ':' || s || ':' || l) = any (done)), false)
  from private.curriculum c, generate_series(1, c.levels[s + 1]) l where c.path = p
$$;

-- Issues certificates for every finished step of the path, and for the whole path.
create or replace function private.issue_certificates(uid uuid, p text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare done text[]; issued jsonb;
begin
  select completed_levels into done from public.users where id = uid;
  with steps as (
    select s, private.step_done(done, p, s) as ok
    from private.curriculum c, generate_series(0, cardinality(c.levels) - 1) s where c.path = p
  ), earned as (
    select p || ':step:' || s as k from steps where ok
    union all
    select p || ':path' from steps having bool_and(ok)
  ), added as (
    insert into public.certificates (user_id, key) select uid, k from earned
      on conflict (user_id, key) do nothing returning id, key, earned_at
  )
  select coalesce(jsonb_agg(to_jsonb(added)), '[]'::jsonb) into issued from added;
  return issued;
end;
$$;

create or replace function private.progress(uid uuid, gained int, new_badges text[], new_certs jsonb) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('user', to_jsonb(u), 'xp', gained, 'badges', to_jsonb(new_badges), 'certificates', new_certs)
  from public.users u where u.id = uid
$$;

create or replace function private.require_user() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'Please log in again'; end if;
  return uid;
end;
$$;

-- 6. What the app calls --------------------------------------------------------------------------
create or replace function public.complete_level(p_path text, p_step int, p_level int, p_quiz_first_try boolean default false, p_hints int default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  k text := p_path || ':' || p_step || ':' || p_level;
  done text[]; gained int := 0; fresh text[]; certs jsonb;
begin
  if not exists (select 1 from private.curriculum c where c.path = p_path and p_step >= 0 and p_level between 1 and c.levels[p_step + 1]) then
    raise exception 'Unknown level';
  end if;
  -- The row lock makes two tabs finishing levels at once add up instead of overwriting each other.
  select completed_levels into done from public.users where id = uid for update;
  if not found then raise exception 'No profile'; end if;
  if not k = any (done) then
    update public.users set completed_levels = array_append(completed_levels, k) where id = uid returning completed_levels into done;
    gained := private.award(uid, greatest(20, 50 + case when p_quiz_first_try then 10 else 0 end - 10 * least(greatest(coalesce(p_hints, 0), 0), 3)), 'level', k);
  end if;
  fresh := private.give_badges(uid, array['first-level'] || case when private.step_done(done, p_path, p_step) then array['step-cleared'] else '{}'::text[] end);
  certs := private.issue_certificates(uid, p_path);
  return private.progress(uid, gained, fresh, certs);
end;
$$;

-- Counts today's visit. p_today is the date where the user is, so a streak doesn't break at
-- midnight UTC. Missed days use up streak freezes; every 7 days in a row earns one (at most 2).
create or replace function public.record_visit(p_today date)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  today date := (now() at time zone 'utc')::date;
  d date := case when p_today between today - 1 and today + 1 then p_today else today end;
  me public.users; missed int; s int; f int; used int := 0; gained int := 0; fresh text[] := '{}';
begin
  select * into me from public.users where id = uid for update;
  if not found then raise exception 'No profile'; end if;
  s := coalesce(me.streak, 0); f := me.streak_freezes;
  if me.last_login is null or d > me.last_login then
    missed := case when me.last_login is null then null else d - me.last_login - 1 end;
    if missed is null or s = 0 then s := 1;
    elsif missed = 0 then s := s + 1;
    elsif missed <= f then used := missed; f := f - missed; s := s + 1;
    else s := 1;
    end if;
    if s % 7 = 0 and f < 2 then f := f + 1; end if;
    update public.users set streak = s, streak_freezes = f, last_login = d,
      login_dates = (array_append(coalesce(login_dates, '{}'), d::text))[greatest(1, cardinality(coalesce(login_dates, '{}')) - 118):]
      where id = uid;
    gained := private.award(uid, 5, 'login', d::text);
  end if;
  if me.role <> 'teacher' then
    fresh := private.give_badges(uid, array['pathfinder']
      || case when s >= 3 then array['streak-3'] else '{}'::text[] end
      || case when s >= 7 then array['streak-7'] else '{}'::text[] end
      || case when s >= 30 then array['streak-30'] else '{}'::text[] end);
  end if;
  return private.progress(uid, gained, fresh, '[]'::jsonb) || jsonb_build_object('freezes_used', used);
end;
$$;

-- Half the score as XP, for at most 3 interviews a day.
create or replace function public.finish_interview(p_score int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user(); score int := least(greatest(coalesce(p_score, 0), 0), 100); gained int := 0; fresh text[];
begin
  perform 1 from public.users where id = uid for update;
  if score >= 2 and (select count(*) from public.xp_events where user_id = uid and reason = 'interview' and created_at > now() - interval '24 hours') < 3 then
    gained := private.award(uid, round(score / 2.0)::int, 'interview', gen_random_uuid()::text);
  end if;
  fresh := private.give_badges(uid, array['first-interview']
    || case when score >= 70 then array['interview-70'] else '{}'::text[] end
    || case when score >= 90 then array['interview-90'] else '{}'::text[] end);
  return private.progress(uid, gained, fresh, '[]'::jsonb);
end;
$$;

-- 2 XP per correct answer (at most 20 a session), for at most 3 sessions a day.
create or replace function public.finish_practice(p_correct int, p_total int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user(); gained int := 0;
  ok int := least(greatest(coalesce(p_correct, 0), 0), greatest(coalesce(p_total, 0), 0), 10);
begin
  perform 1 from public.users where id = uid for update;
  if ok > 0 and (select count(*) from public.xp_events where user_id = uid and reason = 'practice' and created_at > now() - interval '24 hours') < 3 then
    gained := private.award(uid, 2 * ok, 'practice', gen_random_uuid()::text);
  end if;
  return private.progress(uid, gained, '{}', '[]'::jsonb);
end;
$$;

-- Passing an assignment: 40 XP, once.
create or replace function private.award_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.passed then perform private.award(new.student_id, 40, 'assignment', new.assignment_id::text); end if;
  return null;
end;
$$;
drop trigger if exists award_assignment on public.assignment_submissions;
create trigger award_assignment after insert or update on public.assignment_submissions
  for each row execute function private.award_assignment();

-- 7. AI requests per person per day --------------------------------------------------------------
create table if not exists private.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  calls int not null default 0,
  primary key (user_id, day)
);
-- Counts one AI request and returns how many are left today, or -1 when the limit is reached.
create or replace function public.use_ai() returns int
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); d date := (now() at time zone 'utc')::date; n int; daily constant int := 250;
begin
  insert into private.ai_usage as a (user_id, day, calls) values (uid, d, 1)
    on conflict (user_id, day) do update set calls = a.calls + 1 returning a.calls into n;
  if n = 1 then delete from private.ai_usage where user_id = uid and day < d - 7; end if;
  return case when n > daily then -1 else daily - n end;
end;
$$;

-- 8. Class leaderboard (last 7 days) --------------------------------------------------------------
create or replace function public.class_leaderboard(p_class uuid)
returns table (student_id uuid, username text, avatar_url text, xp int, week_xp int, streak int)
language sql stable security definer set search_path = '' as $$
  select u.id, u.username, u.avatar_url, u.xp, coalesce(sum(e.amount), 0)::int,
    -- A streak nobody kept up (beyond what freezes cover) is over, even before the next visit says so.
    case when u.last_login >= (now() at time zone 'utc')::date - 1 - u.streak_freezes then coalesce(u.streak, 0) else 0 end
  from public.users u
  left join public.xp_events e on e.user_id = u.id and e.created_at > now() - interval '7 days'
  where u.class_id = p_class and u.role = 'student' and exists (
    select 1 from public.classes c where c.id = p_class and (
      c.teacher_id = (select auth.uid())
      or (c.leaderboard and exists (select 1 from public.users me where me.id = (select auth.uid()) and me.class_id = p_class))))
  group by u.id
  order by 5 desc, u.xp desc, u.username
  limit 100
$$;

-- 9. Teacher insights: each student's work per level, and the class's last 14 days ----------------
create or replace function public.class_insights(p_class uuid, p_tz text default 'UTC')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not exists (select 1 from public.classes where id = p_class and teacher_id = (select auth.uid())) then
    raise exception 'That class is not yours';
  end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then p_tz := 'UTC'; end if;
  with members as (
    select id from public.users where class_id = p_class and role = 'student'
  ), ev as (
    select e.* from public.learning_events e join members m on m.id = e.user_id
  ), topics as (
    select user_id, path, step_index, level_id,
      min(created_at) as started_at, max(created_at) as last_at,
      min(created_at) filter (where kind = 'review' and correct) as passed_at,
      count(*) filter (where kind in ('quiz', 'practice')) as quiz,
      count(*) filter (where kind in ('quiz', 'practice') and correct) as quiz_ok,
      count(*) filter (where kind = 'review' and not correct) as fails,
      count(*) filter (where kind = 'hint') as hints
    from ev where step_index is not null and level_id is not null group by 1, 2, 3, 4
  ), totals as (
    select user_id, max(created_at) as last_at,
      count(*) filter (where kind = 'run') as runs, count(*) filter (where kind = 'tutor') as tutor
    from ev group by 1
  ), days as (
    select (created_at at time zone p_tz)::date as day, count(distinct user_id) as students, count(*) as actions
    from ev where created_at > now() - interval '14 days' group by 1
  )
  select jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'last_at', t.last_at, 'runs', coalesce(t.runs, 0), 'tutor', coalesce(t.tutor, 0),
        'topics', coalesce((select jsonb_agg(to_jsonb(x) - 'user_id') from topics x where x.user_id = m.id), '[]'::jsonb)))
      from members m left join totals t on t.user_id = m.id), '[]'::jsonb),
    'days', coalesce((select jsonb_agg(to_jsonb(d) order by d.day) from days d), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

-- 10. Playground snippets --------------------------------------------------------------------------
create table if not exists public.snippets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  language text not null check (language in ('javascript', 'python', 'html')),
  code text not null check (char_length(code) <= 20000),
  updated_at timestamptz not null default now()
);
create index if not exists snippets_user_idx on public.snippets (user_id, updated_at desc);
alter table public.snippets enable row level security;
create policy "Users manage own snippets" on public.snippets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function private.stamp_snippet() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' and (select count(*) from public.snippets where user_id = new.user_id) >= 50 then
    raise exception 'You can keep up to 50 snippets. Delete one first.';
  end if;
  return new;
end;
$$;
drop trigger if exists stamp_snippet on public.snippets;
create trigger stamp_snippet before insert or update on public.snippets for each row execute function private.stamp_snippet();

-- 11. A daily check keeps the free database from being paused for inactivity (api/health.js) --------
create table if not exists private.heartbeat (only_row boolean primary key default true check (only_row), at timestamptz not null);
create or replace function public.ping() returns timestamptz
language sql volatile security definer set search_path = '' as $$
  insert into private.heartbeat (only_row, at) values (true, now()) on conflict (only_row) do update set at = now() returning at
$$;

-- 12. Students' usernames belong to their login, so only their teacher can choose them --------------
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
    if old.role = 'student' and new.username is distinct from old.username then
      raise exception 'Your teacher chooses your username';
    end if;
  end if;
  return new;
end;
$$;

-- 13. Profile pictures: images up to 2 MB only ------------------------------------------------------
update storage.buckets set file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'] where id = 'avatars';

-- 14. Who may call what ------------------------------------------------------------------------------
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.complete_level(text, int, int, boolean, int), public.record_visit(date), public.finish_interview(int),
  public.finish_practice(int, int), public.use_ai(), public.class_leaderboard(uuid), public.class_insights(uuid, text), public.ping() from public, anon;
grant execute on function public.complete_level(text, int, int, boolean, int), public.record_visit(date), public.finish_interview(int),
  public.finish_practice(int, int), public.use_ai(), public.class_leaderboard(uuid), public.class_insights(uuid, text) to authenticated;
grant execute on function public.ping() to anon, authenticated;
-- The app never reads tables before login, so visitors get no table access at all.
revoke all on all tables in schema public from anon;
revoke insert, update, delete, truncate on public.xp_events, public.certificates from authenticated;

-- Already applied to the codepath Supabase project; kept here as a record.
-- Experience points earned by the learner (levels are computed from this in the app).
alter table public.users add column if not exists xp integer not null default 0 check (xp >= 0);

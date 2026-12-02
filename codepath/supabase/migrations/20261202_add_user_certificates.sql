-- Already applied to the codepath Supabase project; kept here as a record.
-- Certificates earned, as {"<pathId>:step:<n>" or "<pathId>:path": "<ISO date earned>"}.
alter table public.users add column if not exists certificates jsonb not null default '{}'::jsonb;

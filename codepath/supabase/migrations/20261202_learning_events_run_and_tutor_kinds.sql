-- Already applied to the codepath Supabase project; kept here as a record.
-- New attempt-log event types: running code in the browser, and questions to the tutor chat.
alter table public.learning_events drop constraint if exists learning_events_kind_check;
alter table public.learning_events add constraint learning_events_kind_check
  check (kind in ('quiz', 'review', 'hint', 'error_explained', 'interview', 'run', 'tutor'));

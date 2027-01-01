-- Applied right after the app version that uses 20270101_server_side_progress.sql goes live
-- (the previous version wrote these fields from the browser).
-- Signed-in users may only change these profile fields themselves; XP, levels, badges, streaks and
-- certificates change only through the database functions.
revoke insert, update, delete, truncate on public.users from authenticated;
grant insert (id, email, username, language, role) on public.users to authenticated;
grant update (username, avatar_url, language, daily_goal) on public.users to authenticated;

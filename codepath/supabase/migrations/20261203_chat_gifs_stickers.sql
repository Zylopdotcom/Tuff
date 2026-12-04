-- Already applied to the codepath Supabase project; kept here as a record.
-- GIFs and stickers in the class chat, and deleting messages.

-- 1. Message kinds --------------------------------------------------------------------------
-- text: body is the message. gif: body is the GIF's title and media_* describe the image.
-- sticker: body is the id of one of CodePath's own stickers (drawn in the app).
alter table public.class_messages add column if not exists kind text not null default 'text';
alter table public.class_messages add column if not exists media_url text;
alter table public.class_messages add column if not exists media_width smallint;
alter table public.class_messages add column if not exists media_height smallint;

alter table public.class_messages drop constraint if exists class_messages_kind_check;
alter table public.class_messages add constraint class_messages_kind_check
  check (kind in ('text', 'gif', 'sticker'));

-- GIFs can only point at GIPHY's media servers (what the GIF picker sends), so nobody can post
-- an arbitrary image link through the API. A check passes when it is NULL, hence the coalesce:
-- a missing value must fail, not slip through.
alter table public.class_messages drop constraint if exists class_messages_media_check;
alter table public.class_messages add constraint class_messages_media_check check (coalesce(
  case kind
    when 'gif' then media_url is not null
      and char_length(media_url) <= 600
      and media_url ~ '^https://(media[0-9]?\.giphy\.com|i\.giphy\.com)/[A-Za-z0-9._~/?&=%+-]+$'
      and media_width is not null and media_height is not null
      and media_width between 1 and 1000 and media_height between 1 and 1000
    when 'sticker' then media_url is null and media_width is null and media_height is null and body ~ '^[a-z0-9-]{1,40}$'
    else media_url is null and media_width is null and media_height is null
  end, false));

-- 2. Deleting messages ------------------------------------------------------------------------
-- Senders can remove their own messages; teachers can remove any message in their class.
drop policy if exists "Senders and teachers delete chat messages" on public.class_messages;
create policy "Senders and teachers delete chat messages" on public.class_messages for delete to authenticated
  using (
    sender_id = (select auth.uid())
    or exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = (select auth.uid()))
  );

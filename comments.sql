-- The table behind the website's Testing switch (assets/testing.js), in the Supabase project the script names.
-- Run once in a new project to recreate it.
--
-- There is no sign-in: anyone with the site link may read, add, resolve and hide comments.
-- Nothing is deleted through the page: "delete" sets hidden, and the row stays for the owner.

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  num bigint generated always as identity unique,
  created_at timestamptz not null default now(),
  parent_id uuid references public.comments (id),                 -- set on a reply
  page text not null check (char_length(page) <= 200 and page ~ '^[a-z0-9-]+(/[a-z0-9-]+)*\.html$'),
  lang text not null check (lang in ('en', 'ar')),
  device text not null check (device in ('desktop', 'phone')),   -- the layout it was written in
  vw integer not null check (vw between 200 and 10000),
  vh integer not null check (vh between 200 and 10000),
  selector text not null check (char_length(selector) between 1 and 1000),
  fx real not null check (fx between 0 and 1),                   -- how far across the element
  fy real not null check (fy between 0 and 1),                   -- how far down the element
  spot text not null default '' check (char_length(spot) <= 200),
  author text not null default '' check (char_length(author) <= 60),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  resolved boolean not null default false,
  hidden boolean not null default false
);

create index comments_parent_id_idx on public.comments (parent_id);

-- A flood stops here: at most 30 new comments a minute and 5000 in all.
create function public.comments_cap() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if (select count(*) from public.comments where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Too many comments in one minute, try again shortly' using errcode = 'check_violation';
  end if;
  if (select count(*) from public.comments) >= 5000 then
    raise exception 'The comment list is full' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger comments_cap before insert on public.comments
for each row execute function public.comments_cap();

alter table public.comments enable row level security;

create policy "anyone can read comments" on public.comments
for select to anon using (true);

create policy "anyone can add a comment" on public.comments
for insert to anon with check (not resolved and not hidden);

create policy "anyone can resolve or hide a comment" on public.comments
for update to anon using (true) with check (true);

-- The page may set only these columns on a new comment, and change only these two afterwards.
revoke all on public.comments from anon, authenticated;
grant select on public.comments to anon;
grant insert (parent_id, page, lang, device, vw, vh, selector, fx, fy, spot, author, body) on public.comments to anon;
grant update (resolved, hidden) on public.comments to anon;
revoke execute on function public.comments_cap() from public, anon, authenticated;

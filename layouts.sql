-- The layout picked for each section of the test site, for the Testing switch (assets/testing.js).
-- Layout 1 is the site as built; 2 and 3 are the alternatives in assets/layouts.css.
-- One row per section. Anyone with the page can read and change a pick; nothing else can be written.
-- Applied to the Supabase project of the test site (the same one as comments.sql).

create table public.layouts (
  key text primary key check (key ~ '^[a-z-]{2,24}/([0-9]{1,2}|f)$'),   -- page kind and section, e.g. home/3 or area/f
  choice smallint not null check (choice between 1 and 3),
  updated_at timestamptz not null default now()
);

alter table public.layouts enable row level security;

create policy "anyone reads the picks" on public.layouts for select to anon using (true);
create policy "anyone makes a pick" on public.layouts for insert to anon with check (true);
create policy "anyone changes a pick" on public.layouts for update to anon using (true) with check (true);

revoke all on public.layouts from anon, authenticated;
grant select on public.layouts to anon;
grant insert (key, choice) on public.layouts to anon;
grant update (choice) on public.layouts to anon;

-- Keeps the table small and stamps every change.
create function public.layouts_guard() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' and (select count(*) from public.layouts) >= 300 then
    raise exception 'too many layout rows' using errcode = '54000';
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger layouts_guard before insert or update on public.layouts
  for each row execute function public.layouts_guard();

-- The picks, in plain words:  select key, choice, updated_at from public.layouts order by key;

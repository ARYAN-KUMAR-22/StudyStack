create table public.workspaces (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 1 and 80),
 items jsonb not null default '[]' check (jsonb_typeof(items)='array'),
 revision bigint not null default 1 check(revision>0)
);
alter table public.workspaces enable row level security;
revoke all on public.workspaces from anon,authenticated,public;
grant select,insert,update on public.workspaces to authenticated;
create policy own_workspace on public.workspaces for all to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create table public.lessons (
 id uuid primary key default gen_random_uuid(), subject text not null, unit text not null, chapter text not null,
 topic text not null, title text not null, theory text not null, concepts text[] not null default '{}',
 position integer not null default 0, published boolean not null default false,
 unique(subject,unit,chapter,topic,title)
);
alter table public.lessons enable row level security;
revoke all on public.lessons from anon,authenticated,public;
grant select on public.lessons to authenticated;
create policy read_published on public.lessons for select to authenticated using (published);
grant all on public.lessons, public.workspaces to service_role;

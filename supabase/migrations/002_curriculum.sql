-- Personal curriculum is separate from the shared, read-only catalog.
create table public.study_subjects (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null check (length(trim(name)) between 1 and 120),
 created_at timestamptz not null default now(),
 unique (owner_id,name), unique (owner_id,id)
);
create table public.study_lessons (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid(),
 subject_id uuid not null,
 unit text not null, chapter text not null, topic text not null, title text not null,
 theory text not null check (length(trim(theory)) between 1 and 500000),
 concepts text[] not null default '{}',
 created_at timestamptz not null default now(),
 foreign key (owner_id,subject_id) references public.study_subjects(owner_id,id) on delete cascade,
 unique (owner_id,subject_id,unit,chapter,topic,title)
);
alter table public.study_subjects enable row level security;
alter table public.study_lessons enable row level security;
revoke all on public.study_subjects,public.study_lessons from public,anon,authenticated;
grant select,insert,update on public.study_subjects,public.study_lessons to authenticated;
grant all on public.study_subjects,public.study_lessons to service_role;
create policy personal_subjects on public.study_subjects for all to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy personal_lessons on public.study_lessons for all to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create function public.save_study_workspace(expected_revision bigint, student_name text, records jsonb)
returns bigint language plpgsql security invoker set search_path='' as $$
declare new_revision bigint;
begin
 if expected_revision=0 then
  insert into public.workspaces(owner_id,display_name,items) values(auth.uid(),student_name,records)
  on conflict (owner_id) do nothing returning revision into new_revision;
 else
  update public.workspaces set display_name=student_name, items=records,revision=revision+1
  where owner_id=auth.uid() and revision=expected_revision returning revision into new_revision;
 end if;
 if new_revision is null then raise exception 'Your workspace changed elsewhere. Export your changes and reload.' using errcode='PT409'; end if;
 return new_revision;
end $$;
revoke all on function public.save_study_workspace(bigint,text,jsonb) from public,anon;
grant execute on function public.save_study_workspace(bigint,text,jsonb) to authenticated;

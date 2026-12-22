begin;
insert into auth.users (id) values ('8fa92e48-ff1a-4368-a600-de661b96620e'),('03518c81-1299-4fa4-b798-62053c6bfcd2');
set local role authenticated;
set local request.jwt.claims='{"role":"authenticated","sub":"8fa92e48-ff1a-4368-a600-de661b96620e"}';
insert into public.study_subjects(name) values('temporary check');
insert into public.study_lessons(subject_id,unit,chapter,topic,title,theory) select id,'A','B','C','Test','Test' from public.study_subjects;
do $$begin
 if public.save_study_workspace(0,'First','[]')<>1 then raise exception 'insert'; end if;
 if public.save_study_workspace(1,'First','[{"note":true}]')<>2 then raise exception 'update'; end if;
 begin perform public.save_study_workspace(1,'Stale','[]');raise exception 'missing conflict';exception when sqlstate 'PT409' then null;end;
end $$;
set local request.jwt.claims='{"role":"authenticated","sub":"03518c81-1299-4fa4-b798-62053c6bfcd2"}';
select (select count(*) from public.study_subjects) subjects,(select count(*) from public.study_lessons) lessons,(select count(*) from public.workspaces) workspaces;
rollback;

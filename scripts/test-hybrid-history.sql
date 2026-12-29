\set ON_ERROR_STOP on
do $$
begin
 if not (select relrowsecurity from pg_class where oid='public.eduai_hybrid_lab_turns'::regclass) then
   raise exception 'RLS disabled';
 end if;
 if has_table_privilege('anon','public.eduai_hybrid_lab_turns','SELECT')
  or has_table_privilege('authenticated','public.eduai_hybrid_lab_turns','SELECT')
  or has_table_privilege('authenticated','public.eduai_hybrid_lab_turns','INSERT')
  or has_table_privilege('authenticated','public.eduai_hybrid_lab_turns','UPDATE')
  or has_table_privilege('service_role','public.eduai_hybrid_lab_turns','DELETE') then
  raise exception 'Unexpected grants';
 end if;
 if not has_table_privilege('service_role','public.eduai_hybrid_lab_turns','SELECT')
  or not has_table_privilege('service_role','public.eduai_hybrid_lab_turns','UPDATE')
  or not has_table_privilege('service_role','public.eduai_hybrid_lab_turns','INSERT') then
   raise exception 'Missing private server grants';
 end if;
end $$;
insert into auth.users(id) values('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
set role service_role;
insert into public.eduai_hybrid_lab_turns(user_id,id,conversation_id,prompt,area) values
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','Pregunta A','auto'),
 ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','Pregunta B','auto');
do $$
begin
 if (select count(*) from public.eduai_hybrid_lab_turns where user_id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')<>1 then
  raise exception 'Owner lookup failed';
 end if;
 begin
  insert into public.eduai_hybrid_lab_turns(user_id,id,conversation_id,prompt,area) values
   ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','33333333-3333-3333-3333-333333333333','22222222-2222-2222-2222-222222222222','Duplicada','auto');
  raise exception 'Concurrent pending accepted';
 exception when unique_violation then null;
 end;
 begin
  update public.eduai_hybrid_lab_turns set state='answered', completed_at=now()
   where user_id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  raise exception 'Answered without reply accepted';
 exception when check_violation then null;
 end;
end $$;
update public.eduai_hybrid_lab_turns set state='answered',reply='{"text":"Respuesta test"}',completed_at=now()
 where user_id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
reset role;
select 'PASS private history schema, constraints, owner filtering and grants' as result;

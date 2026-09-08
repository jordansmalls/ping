-- Run as postgres in SQL Editor. All fixtures are rolled back, even after success.
begin;
insert into auth.users (id, raw_user_meta_data) values
 ('8bdc5000-0000-4000-8000-000000000001', '{"username":"ping_rls_test_one"}'),
 ('8bdc5000-0000-4000-8000-000000000002', '{"username":"ping_rls_test_two"}');
do $$ begin
 if (select count(*) from public.profiles where id in ('8bdc5000-0000-4000-8000-000000000001','8bdc5000-0000-4000-8000-000000000002')) <> 2 then raise exception 'Signup trigger failed'; end if;
 if public.username_available('ping_rls_test_one') then raise exception 'Duplicate username reported available'; end if;
 begin
  insert into auth.users (id, raw_user_meta_data) values ('8bdc5000-0000-4000-8000-000000000003','{"username":"ping_rls_test_one"}');
  raise exception 'Duplicate username was allowed';
 exception when unique_violation then null; end;
end $$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"8bdc5000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$ declare affected integer; begin
 if (select count(*) from public.profiles) <> 1 then raise exception 'Profile read isolation failed'; end if;
 update public.profiles set contact_email='rls-test@example.com',email_subject='Test',email_message='Hello' where id='8bdc5000-0000-4000-8000-000000000001';
 get diagnostics affected = row_count;
 if affected <> 1 then raise exception 'Own profile update failed'; end if;
 update public.profiles set email_subject='Forbidden' where id='8bdc5000-0000-4000-8000-000000000002';
 get diagnostics affected = row_count;
 if affected <> 0 then raise exception 'Cross-user update allowed'; end if;
 begin
  update public.profiles set username='forbidden' where id='8bdc5000-0000-4000-8000-000000000001';
  raise exception 'Username mutation allowed';
 exception when insufficient_privilege then null; end;
 begin
  update public.profiles set email_message=repeat('x',501) where id='8bdc5000-0000-4000-8000-000000000001';
  raise exception 'Oversized message allowed';
 exception when check_violation then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin
  perform id from public.profiles;
  raise exception 'Anonymous profile read allowed';
 exception when insufficient_privilege then null; end;
 if public.username_available('ping_rls_test_one') then raise exception 'Availability lookup failed'; end if;
end $$;
reset role;
rollback;
select 'PASS: signup trigger, unique usernames, own-profile updates, cross-user isolation, column permissions, message limits, anonymous denial. All fixtures rolled back.' as result;

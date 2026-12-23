-- MASTERMIND (8th grade ELA, formerly Gizmo Lab, then Forge Lab and Brightsmith): setup for the SCHOOL Supabase project (version 1.1).
-- Table and function names still start with gizmo_ so saved progress is kept.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run again.
-- Adds tables and functions that start with gizmo_. It does not change any other program.
-- Sign-in uses the portal's students and 4-digit codes. The teacher password is the portal's.
-- Also adds a Mastermind button to the portal if there isn't one yet.

set search_path = public, extensions;

create table if not exists public.gizmo_progress(
  student_id text primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
create table if not exists public.gizmo_sessions(
  token uuid primary key default gen_random_uuid(),
  student_id text not null,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now());
create table if not exists public.gizmo_log(
  id bigserial primary key,
  student_id text not null,
  at timestamptz not null default now(),
  event text,
  detail text);
alter table public.gizmo_progress enable row level security;
alter table public.gizmo_sessions enable row level security;
alter table public.gizmo_log enable row level security;
revoke all on public.gizmo_progress from anon, authenticated;
revoke all on public.gizmo_sessions from anon, authenticated;
revoke all on public.gizmo_log from anon, authenticated;
create index if not exists gizmo_log_student_at on public.gizmo_log(student_id, at desc);

create or replace function public.gizmo_login(p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare s record; tok uuid; st jsonb;
begin
  select * into s from public.portal_students where lower(trim(name)) = lower(trim(p_name)) limit 1;
  if not found then return json_build_object('ok',false,'error','name'); end if;
  if s.locked_until is not null and s.locked_until > now() then return json_build_object('ok',false,'error','locked'); end if;
  if s.pin_hash is null or s.pin_hash <> crypt(p_pin, s.pin_hash) then
    update public.portal_students set
      fails = case when coalesce(fails,0)+1 >= 5 then 0 else coalesce(fails,0)+1 end,
      locked_until = case when coalesce(fails,0)+1 >= 5 then now() + interval '5 minutes' else locked_until end
      where id = s.id;
    return json_build_object('ok',false,'error','pin');
  end if;
  update public.portal_students set fails = 0, locked_until = null where id = s.id;
  delete from public.gizmo_sessions where last_seen < now() - interval '2 days';
  insert into public.gizmo_sessions(student_id) values (s.id::text) returning token into tok;
  select state into st from public.gizmo_progress where student_id = s.id::text;
  insert into public.gizmo_log(student_id, event) values (s.id::text, 'sign in');
  return json_build_object('ok',true,'token',tok,'name',s.name,'state',coalesce(st,'{}'::jsonb));
end $$;

-- reopening the page in the same tab: carry on without signing in again
create or replace function public.gizmo_resume(p_token uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text; st jsonb; nm text;
begin
  select student_id into sid from public.gizmo_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  update public.gizmo_sessions set last_seen = now() where token = p_token;
  select state into st from public.gizmo_progress where student_id = sid;
  select name into nm from public.portal_students where id::text = sid;
  return json_build_object('ok',true,'name',nm,'state',coalesce(st,'{}'::jsonb));
end $$;

-- saves progress. Finished jobs, submitted writing and coins can never go backwards,
-- so the student cannot change his record from his computer.
create or replace function public.gizmo_save(p_token uuid, p_state jsonb, p_events jsonb default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text; old jsonb; nw jsonb; k text; e jsonb;
begin
  select student_id into sid from public.gizmo_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  update public.gizmo_sessions set last_seen = now() where token = p_token;
  if p_state is not null and jsonb_typeof(p_state) = 'object' then
    select state into old from public.gizmo_progress where student_id = sid;
    nw := p_state;
    if old is not null and old <> '{}'::jsonb then
      nw := jsonb_set(nw, '{done}', coalesce(nw->'done','{}'::jsonb) || coalesce(old->'done','{}'::jsonb));
      if jsonb_typeof(old->'points') = 'number' and (jsonb_typeof(nw->'points') <> 'number' or (nw->>'points')::numeric < (old->>'points')::numeric) then
        nw := jsonb_set(nw, '{points}', old->'points');
      end if;
      nw := jsonb_set(nw, '{writing}', coalesce(nw->'writing','{}'::jsonb));
      for k in select key from jsonb_each(coalesce(old->'writing','{}'::jsonb)) where (value->>'submitted') = 'true' loop
        nw := jsonb_set(nw, array['writing',k], old->'writing'->k, true);
      end loop;
      if old->'placement' is not null and (old->'placement'->>'done') = 'true' and coalesce(nw->'placement'->>'done','false') <> 'true' then
        nw := jsonb_set(nw, '{placement}', old->'placement');
      end if;
    end if;
    insert into public.gizmo_progress(student_id, state, updated_at) values (sid, nw, now())
      on conflict (student_id) do update set state = excluded.state, updated_at = now();
  end if;
  if p_events is not null and jsonb_typeof(p_events) = 'array' then
    for e in select * from jsonb_array_elements(p_events) loop
      insert into public.gizmo_log(student_id, event, detail) values (sid, left(e->>'e',40), left(e->>'d',400));
    end loop;
  end if;
  return json_build_object('ok',true);
end $$;

create or replace function public.gizmo_signout(p_token uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text;
begin
  select student_id into sid from public.gizmo_sessions where token = p_token;
  if sid is not null then
    insert into public.gizmo_log(student_id, event) values (sid, 'sign out');
    delete from public.gizmo_sessions where token = p_token;
  end if;
  return json_build_object('ok',true);
end $$;
-- END OF PART 1 --

-- teacher page: every portal student, with Mastermind progress if he has any
create or replace function public.gizmo_admin_data(p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,
    'students', (select coalesce(json_agg(x order by x.has desc, x.name),'[]'::json) from (
        select s.id::text as id, s.name, p.state, p.updated_at, (p.student_id is not null) as has,
               (select max(l.at) from public.gizmo_log l where l.student_id = s.id::text) as last_seen
        from public.portal_students s left join public.gizmo_progress p on p.student_id = s.id::text) x),
    'log', (select coalesce(json_agg(y),'[]'::json) from (
        select l.student_id, l.at, l.event, l.detail, s.name from public.gizmo_log l
        left join public.portal_students s on s.id::text = l.student_id
        order by l.at desc limit 300) y));
end $$;

-- one student's whole log (the school year)
create or replace function public.gizmo_admin_student(p_pass text, p_student text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,
    'state', (select state from public.gizmo_progress where student_id = p_student),
    'log', (select coalesce(json_agg(y order by y.at desc),'[]'::json) from (
        select at, event, detail from public.gizmo_log where student_id = p_student
        and at > now() - interval '400 days') y));
end $$;

create or replace function public.gizmo_admin_set_level(p_pass text, p_student text, p_level int) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare pl jsonb;
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  if p_level < 0 or p_level > 7 then return json_build_object('ok',false,'error','level'); end if;
  pl := json_build_object('done',true,'start',p_level,'at',(extract(epoch from now())*1000)::bigint,'assigned',p_level)::jsonb;
  insert into public.gizmo_progress(student_id, state) values (p_student, jsonb_build_object('placement',pl))
    on conflict (student_id) do update set state = jsonb_set(public.gizmo_progress.state, '{placement}', pl), updated_at = now();
  delete from public.gizmo_sessions where student_id = p_student;
  insert into public.gizmo_log(student_id, event, detail) values (p_student, 'teacher', 'Teacher set the starting level to Level '||(p_level+1));
  return json_build_object('ok',true);
end $$;

create or replace function public.gizmo_admin_reset(p_pass text, p_student text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  insert into public.gizmo_progress(student_id, state) values (p_student, '{}'::jsonb)
    on conflict (student_id) do update set state = '{}'::jsonb, updated_at = now();
  delete from public.gizmo_sessions where student_id = p_student;
  insert into public.gizmo_log(student_id, event, detail) values (p_student, 'teacher', 'Teacher reset Mastermind');
  return json_build_object('ok',true);
end $$;

grant execute on function public.gizmo_login(text,text) to anon, authenticated;
grant execute on function public.gizmo_resume(uuid) to anon, authenticated;
grant execute on function public.gizmo_save(uuid,jsonb,jsonb) to anon, authenticated;
grant execute on function public.gizmo_signout(uuid) to anon, authenticated;
grant execute on function public.gizmo_admin_data(text) to anon, authenticated;
grant execute on function public.gizmo_admin_student(text,text) to anon, authenticated;
grant execute on function public.gizmo_admin_set_level(text,text,int) to anon, authenticated;
grant execute on function public.gizmo_admin_reset(text,text) to anon, authenticated;

-- Mastermind button on the portal (only if there isn't one)
do $$ begin
  update public.portal_programs set name = 'Mastermind', url = 'https://ydtschool.github.io/PORTAL/mastermind/' where url ilike '%/gizmo/%' or url ilike '%/forge/%' or url ilike '%/brightsmith/%' or name ilike 'gizmo%' or name ilike 'forge lab%' or name ilike 'brightsmith%';
  if not exists (select 1 from public.portal_programs where url ilike '%/mastermind/%' or name ilike 'mastermind%') then
    insert into public.portal_programs(id, name, url, icon, sort)
      values (gen_random_uuid(), 'Mastermind', 'https://ydtschool.github.io/PORTAL/mastermind/', '🏎️',
              coalesce((select max(sort) from public.portal_programs), 0) + 1);
  end if;
end $$;

select 'Mastermind is set up' as result;
-- END OF PART 2 --

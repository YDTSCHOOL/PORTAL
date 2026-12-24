-- BARN RAISING DAYS (Happy Birthday, Kirsten!): setup for the SCHOOL Supabase project (version 1.0, Dec 2026).
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run again.
-- Adds tables and functions that start with birthday_. Saved work in every other program is left alone.
-- At the end it also lists this program on the principal dashboard and the Students page.
-- Sign-in uses the portal's students and PINs. The teacher password is the portal's.

set search_path = public, extensions;

create table if not exists public.birthday_progress(
  student_id uuid primary key,
  level int not null default 0,
  stars jsonb not null default '[]'::jsonb,
  answers jsonb not null default '{}'::jsonb,
  attempts jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
create table if not exists public.birthday_sessions(
  token uuid primary key default gen_random_uuid(),
  student_id uuid not null,
  last_seen timestamptz not null default now());
create table if not exists public.birthday_log(
  id bigserial primary key,
  student_id uuid not null,
  student_name text,
  at timestamptz not null default now(),
  event text,
  detail text);
create table if not exists public.birthday_reviews(   -- a teacher's review of one written answer
  student_id uuid not null,
  key text not null,          -- level and question, such as L4:1
  answer text not null,       -- the answer as it was when the teacher read it
  note text,
  reviewed_at timestamptz not null default now(),
  primary key (student_id, key));
create index if not exists birthday_log_student_at on public.birthday_log(student_id, at desc);
create index if not exists birthday_log_at on public.birthday_log(at desc);

alter table public.birthday_progress enable row level security;
alter table public.birthday_sessions enable row level security;
alter table public.birthday_log enable row level security;
alter table public.birthday_reviews enable row level security;
revoke all on public.birthday_progress, public.birthday_sessions, public.birthday_log, public.birthday_reviews from anon, authenticated;

create or replace function public.birthday_login(p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare s record; tok uuid; p record; ok boolean := true;
begin
  select * into s from public.portal_students where lower(trim(name)) = lower(trim(p_name)) limit 1;
  if not found then return json_build_object('ok', false, 'error', 'name'); end if;
  if s.locked_until is not null and s.locked_until > now() then return json_build_object('ok', false, 'error', 'locked'); end if;
  if s.pin_hash is null or s.pin_hash <> crypt(p_pin, s.pin_hash) then
    update public.portal_students set
      fails = case when coalesce(fails, 0) + 1 >= 5 then 0 else coalesce(fails, 0) + 1 end,
      locked_until = case when coalesce(fails, 0) + 1 >= 5 then now() + interval '5 minutes' else locked_until end
      where id = s.id;
    return json_build_object('ok', false, 'error', 'pin');
  end if;
  update public.portal_students set fails = 0, locked_until = null where id = s.id;
  -- only students whose box is ticked on the portal
  if to_regprocedure('public._dm_gate_ok(text,text)') is not null then
    execute 'select public._dm_gate_ok($1, $2)' into ok using 'birthday', s.name;
    if not coalesce(ok, true) then return json_build_object('ok', false, 'error', 'access'); end if;
  end if;
  delete from public.birthday_sessions where student_id = s.id or last_seen < now() - interval '2 days';
  insert into public.birthday_sessions(student_id) values (s.id) returning token into tok;
  insert into public.birthday_progress(student_id) values (s.id) on conflict (student_id) do nothing;
  select * into p from public.birthday_progress where student_id = s.id;
  insert into public.birthday_log(student_id, student_name, event) values (s.id, s.name, 'in');
  return json_build_object('ok', true, 'token', tok, 'name', s.name, 'level', p.level, 'stars', p.stars,
    'answers', p.answers, 'attempts', p.attempts,
    'notes', (select coalesce(json_agg(json_build_object('key', r.key, 'note', r.note, 'at', r.reviewed_at) order by r.reviewed_at desc), '[]'::json)
                from public.birthday_reviews r where r.student_id = s.id and coalesce(r.note, '') <> ''));
end $$;

create or replace function public.birthday_save(p_token uuid, p_level int, p_stars jsonb, p_answers jsonb, p_attempts jsonb,
  p_event text default null, p_detail text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid;
begin
  select student_id into sid from public.birthday_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok', false, 'error', 'session'); end if;
  if length(coalesce(p_answers, '{}'::jsonb)::text) > 200000 then raise exception 'That is too much to save.'; end if;
  update public.birthday_sessions set last_seen = now() where token = p_token;
  update public.birthday_progress set level = greatest(0, least(22, coalesce(p_level, 0))), stars = coalesce(p_stars, '[]'::jsonb),
    answers = coalesce(p_answers, '{}'::jsonb), attempts = coalesce(p_attempts, '{}'::jsonb), updated_at = now() where student_id = sid;
  if p_event is not null then
    insert into public.birthday_log(student_id, student_name, event, detail)
      select sid, s.name, left(p_event, 40), left(p_detail, 400) from public.portal_students s where s.id = sid;
  end if;
  return json_build_object('ok', true);
end $$;

create or replace function public.birthday_signout(p_token uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid;
begin
  delete from public.birthday_sessions where token = p_token returning student_id into sid;
  if sid is not null then
    insert into public.birthday_log(student_id, student_name, event) select sid, s.name, 'out' from public.portal_students s where s.id = sid;
  end if;
  return json_build_object('ok', true);
end $$;

create or replace function public._birthday_teacher(p_pass text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not coalesce(public._portal_is_admin(coalesce(p_pass, '')), false) then raise exception 'That password doesn''t match.'; end if;
end $$;

create or replace function public.birthday_admin_data(p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._birthday_teacher(p_pass);
  return json_build_object(
    'students', (select coalesce(json_agg(x order by x.name), '[]'::json) from (
      select s.id, s.name, p.level, p.stars, p.answers, p.attempts, p.updated_at,
        (select coalesce(json_agg(r), '[]'::json) from (select key, answer, note, reviewed_at from public.birthday_reviews v where v.student_id = s.id) r) as reviews
      from public.birthday_progress p join public.portal_students s on s.id = p.student_id) x),
    'log', (select coalesce(json_agg(y), '[]'::json) from (
      select student_id, at, event, detail from public.birthday_log order by at desc limit 600) y));
end $$;

create or replace function public.birthday_admin_review(p_pass text, p_student uuid, p_key text, p_answer text, p_note text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._birthday_teacher(p_pass);
  insert into public.birthday_reviews(student_id, key, answer, note) values (p_student, left(p_key, 20), p_answer, nullif(left(trim(p_note), 300), ''))
    on conflict (student_id, key) do update set answer = excluded.answer, note = excluded.note, reviewed_at = now();
  return json_build_object('ok', true);
end $$;

create or replace function public.birthday_admin_set_level(p_pass text, p_student uuid, p_level int) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._birthday_teacher(p_pass);
  delete from public.birthday_sessions where student_id = p_student;   -- an open page can't save over the change
  update public.birthday_progress set level = greatest(0, least(22, p_level)), updated_at = now() where student_id = p_student;
  insert into public.birthday_log(student_id, student_name, event, detail)
    select p_student, s.name, 'teacher', 'Moved to level ' || (greatest(0, least(21, p_level)) + 1) from public.portal_students s where s.id = p_student;
  return json_build_object('ok', true);
end $$;

create or replace function public.birthday_admin_reset(p_pass text, p_student uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._birthday_teacher(p_pass);
  delete from public.birthday_sessions where student_id = p_student;
  delete from public.birthday_reviews where student_id = p_student;
  update public.birthday_progress set level = 0, stars = '[]', answers = '{}', attempts = '{}', updated_at = now() where student_id = p_student;
  insert into public.birthday_log(student_id, student_name, event, detail)
    select p_student, s.name, 'teacher', 'Started over at level 1' from public.portal_students s where s.id = p_student;
  return json_build_object('ok', true);
end $$;

revoke all on function public._birthday_teacher(text) from public, anon, authenticated;
grant execute on function public.birthday_login(text, text), public.birthday_save(uuid, int, jsonb, jsonb, jsonb, text, text),
  public.birthday_signout(uuid), public.birthday_admin_data(text), public.birthday_admin_review(text, uuid, text, text, text),
  public.birthday_admin_set_level(text, uuid, int), public.birthday_admin_reset(text, uuid) to anon, authenticated;

-- List this program on the principal dashboard and the Students page. Each part adds one entry to the
-- function that is there now, and does nothing if the entry is already there or the dashboard isn't set up.
do $dash$
declare d text; r record; n text;
begin
  for r in select * from (values
    ('_dm_programs()', E'    (''folio'',',
     E'    (''birthday'',         ''Barn Raising Days'', ''portal'',  ''birthday_'',     ''%birthday%'',          ''barn raising%''),\n'),
    ('_dash_activity(timestamp with time zone)', E'  select ''Compound'', ps.name, f.at',
     E'  select ''Barn Raising Days'', k.student_name, k.at,\n    case k.event when ''in'' then ''signed in'' when ''out'' then ''signed out'' when ''level'' then ''finished a level'' || coalesce('' ('' || k.detail || '')'','''')\n      when ''retry'' then null when ''teacher'' then null else k.event end from birthday_log k where k.at >= p_since\n  union all\n'),
    ('_dash_progress()', E'  select ''Compound'', ps.name, concat_ws',
     E'  select ''Barn Raising Days'', ps.name, ''Level '' || least(k.level + 1, 22), k.updated_at from birthday_progress k left join portal_students ps on ps.id = k.student_id\n  union all\n')
  ) v(fn, marker, line) loop
    if to_regprocedure('public.' || r.fn) is null then raise notice 'Skipped %: the dashboard is not set up here', r.fn; continue; end if;
    d := pg_get_functiondef(to_regprocedure('public.' || r.fn));
    if position('birthday_' in d) > 0 then continue; end if;
    if position(r.marker in d) = 0 then raise notice 'Skipped %: it is not the version expected', r.fn; continue; end if;
    n := overlay(d placing r.line || r.marker from position(r.marker in d) for length(r.marker));
    begin execute n;
    exception when others then raise notice 'Skipped % on the dashboard: %', r.fn, sqlerrm; end;
  end loop;
end $dash$;

-- Put the button on the portal, and tick it for every student who has Schoolhouse Days ticked.
-- Running this file again won't add a second button or change ticks you have set since.
do $portal$
declare pid uuid; sch uuid[];
begin
  select id into pid from public.portal_programs where url ilike '%birthday.html%' limit 1;
  if pid is null then
    pid := gen_random_uuid();
    insert into public.portal_programs(id, name, url, icon, sort)
      values (pid, 'Barn Raising Days', 'https://ydtschool.github.io/PORTAL/birthday.html', '🎂',
              coalesce((select max(sort) from public.portal_programs), 0) + 1);
  end if;
  if not exists (select 1 from public.portal_students where pid = any(coalesce(programs, '{}'::uuid[]))) then
    select coalesce(array_agg(id), '{}'::uuid[]) into sch from public.portal_programs where url ilike '%schoolhouse%';
    update public.portal_students set programs = array_append(coalesce(programs, '{}'::uuid[]), pid)
      where coalesce(programs, '{}'::uuid[]) && sch;
  end if;
end $portal$;

select 'Barn Raising Days is set up. On the portal for: ' || coalesce((
  select string_agg(s.name, ', ' order by s.name) from public.portal_students s
   where s.programs && (select array_agg(id) from public.portal_programs where url ilike '%birthday.html%')),
  'no one yet. Tick it for the student on the portal''s Students tab.') as result;

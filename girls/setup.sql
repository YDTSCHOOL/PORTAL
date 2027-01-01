-- GIRLS' PROGRAMS: a separate password and dashboard for the girls' resource administrator (version 1.0, Dec 2026).
-- Paste this whole file into Supabase > SCHOOL > SQL Editor > New query, then press Run. Safe to run again.
--
-- What it does
--   * Adds tables and functions that start with gs_. Students' saved work is not changed.
--   * Gives her one password of her own. It opens girls/ (her dashboard) and the Teacher view inside Math Studio,
--     Sketchbook, Passage West, Winter Trail, Schoolhouse Days and Barn Raising Days, and shows ONLY the girls on her list.
--     It is checked here, in the database. It does not open the principal's dashboard or any boys' program.
--   * The principal's teacher password keeps working everywhere exactly as before.
--   * Lets her add new programs for the girls. They save with gs_app_login / gs_app_save, so no new database work is needed.
-- How: the programs' own teacher functions are kept, renamed _own_<name>, with a check in front of each.
-- If you ever run one of those programs' setup files again (or dashboard/students-setup.sql), run this file again afterwards.

set search_path = public, extensions;

-- ---------- 0. check first, so nothing is half done ----------
do $$
declare p text; c text; f text;
begin
  if to_regprocedure('public._portal_is_admin(text)') is null or to_regclass('public.portal_students') is null
     or to_regclass('public.ms_students') is null or to_regclass('public.sketchbook_students') is null then
    raise exception 'The portal, Math Studio and Sketchbook need to be set up first. Nothing was changed.';
  end if;
  foreach p in array array['kirsten','winter','schoolhouse','birthday'] loop
    foreach c in array array['progress.student_id','progress.level','progress.stars','progress.answers','progress.attempts','progress.updated_at',
                             'log.student_id','log.student_name','log.at','log.event','log.detail'] loop
      if not exists (select 1 from pg_attribute a where a.attrelid = to_regclass('public.' || p || '_' || split_part(c,'.',1))
                       and a.attname = split_part(c,'.',2) and not a.attisdropped) then
        raise exception 'Expected %_% in the database and did not find it. Nothing was changed.', p, c;
      end if;
    end loop;
    foreach f in array array['admin_data','admin_set_level','admin_reset'] loop
      if (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname = p || '_' || f) <> 1 then
        raise exception 'Expected one function %_% and did not find it. Nothing was changed.', p, f;
      end if;
    end loop;
  end loop;
end $$;

-- ---------- 1. tables ----------
create table if not exists public.gs_access(
  id int primary key default 1 check (id = 1),
  pass_hash text, fails int not null default 0, locked_until timestamptz, changed_at timestamptz);
insert into public.gs_access(id) values (1) on conflict do nothing;
create table if not exists public.gs_sessions(
  token uuid primary key default gen_random_uuid(), created_at timestamptz not null default now());
create table if not exists public.gs_roster(          -- the girls on her list
  id uuid primary key default gen_random_uuid(),
  portal_id uuid unique,                              -- her line on the portal's student list
  ms_user text unique,                                -- her Math Studio sign-in name (Math Studio has its own list)
  name text not null,
  added_at timestamptz not null default now());
create table if not exists public.gs_programs(
  key text primary key, label text not null, kind text not null, prefix text, total int,
  pid uuid, url text, icon text, sort int not null default 100);
create table if not exists public.gs_data(            -- saved work in programs she adds
  student_id uuid not null, program text not null, data jsonb not null default '{}'::jsonb,
  progress text, updated_at timestamptz not null default now(), primary key (student_id, program));
create table if not exists public.gs_app_sessions(
  token uuid primary key default gen_random_uuid(), student_id uuid not null, program text not null,
  last_seen timestamptz not null default now());
create table if not exists public.gs_log(
  id bigserial primary key, student_id uuid not null, program text not null, at timestamptz not null default now(),
  event text not null, detail text);
create index if not exists gs_log_student on public.gs_log(student_id, at desc);
do $$ declare t text; begin
  foreach t in array array['gs_access','gs_sessions','gs_roster','gs_programs','gs_data','gs_app_sessions','gs_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

insert into public.gs_programs(key, label, kind, prefix, total, icon, sort) values
  ('math-studio',  'Math Studio',       'ms',     'ms_',          100, '🛋️', 1),
  ('sketchbook',   'Sketchbook',        'sketch', 'sketchbook_',  100, '🎨', 2),
  ('passage-west', 'Passage West',      'read',   'kirsten',      null, '🌾', 3),
  ('winter',       'Winter Trail',      'read',   'winter',       null, '❄️', 4),
  ('schoolhouse',  'Schoolhouse Days',  'read',   'schoolhouse',  null, '🏫', 5),
  ('birthday',     'Barn Raising Days', 'read',   'birthday',     null, '🎂', 6)
  on conflict (key) do nothing;
update public.gs_programs g set total = v.t from (values ('passage-west',22),('winter',22),('schoolhouse',22),('birthday',22)) v(k, t) where g.key = v.k;
-- the portal button of each program
update public.gs_programs g set pid = (
  select p.id from public.portal_programs p
   where p.url ilike '%' || case g.key when 'winter' then 'winter' else g.key end || '%' or p.name ilike g.label || '%'
   order by (p.url ilike '%' || g.key || '%') desc, p.sort nulls last limit 1)
 where g.kind <> 'new' and (g.pid is null or not exists (select 1 from public.portal_programs p where p.id = g.pid));

-- ---------- 2. helpers (not callable from a web page) ----------
create or replace function public._gs_norm(t text) returns text language sql immutable as $$
  select lower(regexp_replace(trim(replace(coalesce(t, ''), '.', '')), '\s+', ' ', 'g')) $$;

create or replace function public._gs_pass_ok(p text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select a.pass_hash = crypt(p, a.pass_hash) and (a.locked_until is null or a.locked_until < now())
                     from public.gs_access a where a.id = 1 and a.pass_hash is not null and length(coalesce(p, '')) >= 8), false) $$;

create or replace function public._gs_token_ok(p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from public.gs_sessions where token::text = coalesce(p_token, '') and created_at > now() - interval '12 hours') $$;

create or replace function public._gs_in(p_token text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin if not public._gs_token_ok(p_token) then raise exception 'Please sign in again.'; end if; end $$;

create or replace function public._gs_teacher(p_teacher text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin if not coalesce(public._portal_is_admin(coalesce(p_teacher, '')), false) then raise exception 'That is not the principal''s teacher password.'; end if; end $$;

create or replace function public._gs_girl(p_girl uuid) returns public.gs_roster
language plpgsql stable security definer set search_path = public, extensions as $$
declare g public.gs_roster;
begin
  select * into g from public.gs_roster where id = p_girl;
  if not found then raise exception 'That student is not on your list.'; end if;
  return g;
end $$;

create or replace function public._gs_time(v text) returns timestamptz language plpgsql stable as $$
begin return v::timestamptz; exception when others then return null; end $$;
create or replace function public._gs_num(v text) returns int language plpgsql immutable as $$
begin return round(v::numeric)::int; exception when others then return 0; end $$;

-- minutes worked, per program and day (Michigan time). Reading programs and new programs: gaps of up to 15 minutes between saves.
create or replace function public._gs_minutes(g public.gs_roster, p_from date)
returns table(program text, day date, m numeric)
language plpgsql stable security definer set search_path = public, extensions as $$
declare r record; since timestamptz := p_from::timestamp at time zone 'America/Detroit';
begin
  if g.ms_user is not null then
    return query select 'math-studio'::text, d.day, d.sec / 60.0 from public.ms_days d where d.username = g.ms_user and d.day >= p_from;
  end if;
  if g.portal_id is null then return; end if;
  return query
    select 'sketchbook'::text, (x.s at time zone 'America/Detroit')::date, sum(greatest(1, least(240, extract(epoch from x.e - x.s) / 60.0)))::numeric
      from (select public._gs_time(l->>'start') s, public._gs_time(l->>'end') e, public._gs_num(l->>'q') q
              from public.sketchbook_students k, jsonb_array_elements(case when jsonb_typeof(k.data->'log') = 'array' then k.data->'log' else '[]'::jsonb end) l
             where k.student_id = g.portal_id) x
     where x.s >= since and x.e is not null and x.q > 0 group by 2;
  for r in select * from public.gs_programs where kind = 'read' loop
    return query execute format(
      'select %L::text, d, sum(case when gap <= 900 then gap else 0 end)::numeric / 60.0 from (
         select (l.at at time zone ''America/Detroit'')::date d, extract(epoch from l.at - lag(l.at) over (order by l.at)) gap
           from public.%I l where l.student_id::text = $1 and l.at >= $2 and l.event <> ''teacher'') x group by d', r.key, r.prefix || '_log')
      using g.portal_id::text, since;
  end loop;
  return query
    select x.program, x.d, sum(case when x.gap <= 900 then x.gap else 0 end)::numeric / 60.0 from (
      select l.program, (l.at at time zone 'America/Detroit')::date d,
             extract(epoch from l.at - lag(l.at) over (partition by l.program order by l.at)) gap
        from public.gs_log l where l.student_id = g.portal_id and l.at >= since) x group by 1, 2;
end $$;

-- where she is in one program: {progress, done, total, last, note, review}
create or replace function public._gs_progress(g public.gs_roster, pr public.gs_programs) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare j jsonb; r record; lv int; n int;
begin
  if pr.kind = 'ms' then
    select public._ms_summary(s) into j from public.ms_students s where s.username = g.ms_user;
    if j is null then return null; end if;
    lv := (j->>'lv')::int;
    return jsonb_build_object('progress', 'Level ' || (j->>'level') || ' of 100', 'done', lv, 'total', 100,
      'last', case when j->>'lastActive' is not null then to_timestamp((j->>'lastActive')::bigint / 1000.0) end,
      'note', j->>'where' || ' · ' || (j->>'mastered') || ' of 20 skills mastered'
              || coalesce(' · ' || (j->'all'->>'acc') || '% right first try', ''));
  elsif pr.kind = 'sketch' then
    select k.data, k.updated_at into r from public.sketchbook_students k where k.student_id = g.portal_id;
    if not found then return null; end if;
    select count(*) into n from jsonb_each(case when jsonb_typeof(r.data->'asg') = 'object' then r.data->'asg' else '{}'::jsonb end) e where e.value->>'done' = 'true';
    return jsonb_build_object('progress', 'Unit ' || (public._gs_num(coalesce(r.data->>'unit', '0')) + 1) || ' of 20', 'done', n, 'total', 100,
      'last', r.updated_at, 'note', n || ' of 100 assignments mastered');
  elsif pr.kind = 'read' then
    execute format('select level, stars, answers, updated_at from public.%I where student_id::text = $1', pr.prefix || '_progress') into r using g.portal_id::text;
    if r.level is null then return null; end if;
    n := 0;
    if pr.key = 'birthday' then
      select count(*) into n from jsonb_each(coalesce(r.answers, '{}'::jsonb)) a,
        lateral jsonb_array_elements_text(case when jsonb_typeof(a.value) = 'array' then a.value else '[]'::jsonb end) with ordinality t(v, i)
       where a.key <> '_room' and coalesce(t.v, '') <> '' and not exists (select 1 from public.birthday_reviews v
         where v.student_id = g.portal_id and v.key = a.key || ':' || (t.i - 1) and v.answer = t.v);
    end if;
    return jsonb_build_object('progress', case when r.level >= pr.total then 'Finished' else 'Level ' || (r.level + 1) || ' of ' || pr.total end,
      'done', least(r.level, pr.total), 'total', pr.total, 'last', r.updated_at, 'review', n,
      'note', (select coalesce(sum(public._gs_num(x)), 0) from jsonb_array_elements_text(case when jsonb_typeof(r.stars) = 'array' then r.stars else '[]'::jsonb end) x) || ' of ' || pr.total * 3 || ' stars');
  else
    select progress, updated_at into r from public.gs_data where student_id = g.portal_id and program = pr.key;
    if not found then return null; end if;
    return jsonb_build_object('progress', coalesce(r.progress, 'Started'), 'last', r.updated_at);
  end if;
end $$;

-- is a program turned on for her?
create or replace function public._gs_on(g public.gs_roster, pr public.gs_programs) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select case when pr.kind = 'ms' and g.ms_user is null then false
    when g.portal_id is null then pr.kind = 'ms'
    else coalesce((select pr.pid = any(s.programs) from public.portal_students s where s.id = g.portal_id), false) end $$;

-- ---------- 3. principal's setup (teacher password) ----------
create or replace function public.gs_setup_list(p_teacher text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._gs_teacher(p_teacher);
  return jsonb_build_object('ok', true, 'hasPass', (select pass_hash is not null from public.gs_access where id = 1),
    'students', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name,
        'on', exists (select 1 from public.gs_roster g where g.portal_id = s.id),
        'ms', (select g.ms_user from public.gs_roster g where g.portal_id = s.id),
        'programs', (select coalesce(jsonb_agg(p.label order by p.sort), '[]'::jsonb) from public.gs_programs p where p.pid = any(s.programs))) order by lower(s.name)), '[]'::jsonb)
      from public.portal_students s),
    'ms', (select coalesce(jsonb_agg(jsonb_build_object('user', m.username, 'name', m.name,
        'alone', exists (select 1 from public.gs_roster g where g.ms_user = m.username and g.portal_id is null)) order by lower(m.name)), '[]'::jsonb) from public.ms_students m));
end $$;

-- p_girls: [{"portal": uuid or null, "ms": sign-in name or null}, ...] is the whole list. p_pass: her password, or empty to keep it.
create or replace function public.gs_setup_save(p_teacher text, p_girls jsonb, p_pass text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare x jsonb; nm text; pid uuid; mu text;
begin
  perform public._gs_teacher(p_teacher);
  if coalesce(p_pass, '') <> '' then
    if length(p_pass) < 8 then raise exception 'Her password needs at least 8 characters.'; end if;
    if public._portal_is_admin(p_pass) then raise exception 'Her password must be different from your teacher password.'; end if;
  end if;
  delete from public.gs_roster;
  for x in select * from jsonb_array_elements(coalesce(p_girls, '[]'::jsonb)) loop
    pid := nullif(x->>'portal', '')::uuid; mu := nullif(x->>'ms', '');
    select coalesce((select name from public.portal_students where id = pid), (select name from public.ms_students where username = mu)) into nm;
    if nm is null then continue; end if;
    insert into public.gs_roster(portal_id, ms_user, name) values (pid, mu, nm);
  end loop;
  if coalesce(p_pass, '') <> '' then
    update public.gs_access set pass_hash = crypt(p_pass, gen_salt('bf', 10)), fails = 0, locked_until = null, changed_at = now() where id = 1;
    delete from public.gs_sessions;
  end if;
  return jsonb_build_object('ok', true, 'girls', (select count(*) from public.gs_roster));
end $$;

-- ---------- 4. her dashboard ----------
create or replace function public.gs_login(p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.gs_access; tk uuid;
begin
  select * into a from public.gs_access where id = 1 for update;
  if a.pass_hash is null then return jsonb_build_object('ok', false, 'error', 'Your password has not been set yet. Ask the principal to open Principal setup below.'); end if;
  if a.locked_until > now() then return jsonb_build_object('ok', false, 'error', 'Too many wrong tries. Wait 5 minutes and try again.'); end if;
  if not public._gs_pass_ok(p_pass) then
    update public.gs_access set fails = case when fails + 1 >= 8 then 0 else fails + 1 end,
      locked_until = case when fails + 1 >= 8 then now() + interval '5 minutes' end where id = 1;
    return jsonb_build_object('ok', false, 'error', 'That password is not right.');
  end if;
  update public.gs_access set fails = 0, locked_until = null where id = 1;
  delete from public.gs_sessions where created_at < now() - interval '12 hours';
  insert into public.gs_sessions default values returning token into tk;
  return jsonb_build_object('ok', true, 'token', tk);
end $$;

create or replace function public.gs_logout(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin delete from public.gs_sessions where token::text = p_token; return jsonb_build_object('ok', true); end $$;

create or replace function public.gs_change_pass(p_token text, p_old text, p_new text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._gs_in(p_token);
  if not public._gs_pass_ok(p_old) then raise exception 'Your current password is not right.'; end if;
  if length(coalesce(p_new, '')) < 8 then raise exception 'The new password needs at least 8 characters.'; end if;
  if public._portal_is_admin(p_new) then raise exception 'Please choose a different password.'; end if;
  update public.gs_access set pass_hash = crypt(p_new, gen_salt('bf', 10)), changed_at = now() where id = 1;
  delete from public.gs_sessions where token::text <> p_token;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.gs_home(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t date := (now() at time zone 'America/Detroit')::date; g public.gs_roster; pr public.gs_programs; girls jsonb := '[]'::jsonb; ps jsonb; mm jsonb; r record; feed jsonb := '[]'::jsonb; part jsonb;
begin
  perform public._gs_in(p_token);
  for g in select * from public.gs_roster order by lower(name) loop
    if g.portal_id is not null then g.name := coalesce((select name from public.portal_students where id = g.portal_id), g.name); end if;
    if g.portal_id is not null and not exists (select 1 from public.portal_students where id = g.portal_id) then g.portal_id := null; end if;
    if g.ms_user is not null and not exists (select 1 from public.ms_students where username = g.ms_user) then g.ms_user := null; end if;
    if g.portal_id is null and g.ms_user is null then continue; end if;
    select coalesce(jsonb_agg(jsonb_build_object('p', q.program, 'd', q.day, 'm', q.m)), '[]'::jsonb) into mm from public._gs_minutes(g, t - 13) q;
    ps := '[]'::jsonb;
    for pr in select * from public.gs_programs order by sort, label loop
      part := public._gs_progress(g, pr);
      if part is null and not public._gs_on(g, pr) then continue; end if;
      ps := ps || (coalesce(part, '{}'::jsonb) || jsonb_build_object('key', pr.key, 'on', public._gs_on(g, pr), 'started', part is not null,
        'today', (select coalesce(round(sum((e->>'m')::numeric)), 0) from jsonb_array_elements(mm) e where e->>'p' = pr.key and (e->>'d')::date = t),
        'week', (select coalesce(round(sum((e->>'m')::numeric)), 0) from jsonb_array_elements(mm) e where e->>'p' = pr.key and (e->>'d')::date > t - 7)));
      if pr.kind = 'read' and g.portal_id is not null then
        execute format('select coalesce(jsonb_agg(jsonb_build_object(''g'', $2, ''p'', $3, ''at'', x.at, ''e'', x.event, ''d'', x.detail)), ''[]''::jsonb)
                          from (select at, event, detail from public.%I where student_id::text = $1 order by at desc limit 15) x', pr.prefix || '_log')
          into part using g.portal_id::text, g.name, pr.label;
        feed := feed || part;
      elsif pr.kind = 'new' and g.portal_id is not null then
        select coalesce(jsonb_agg(jsonb_build_object('g', g.name, 'p', pr.label, 'at', x.at, 'e', x.event, 'd', x.detail)), '[]'::jsonb) into part
          from (select at, event, detail from public.gs_log where student_id = g.portal_id and program = pr.key order by at desc limit 15) x;
        feed := feed || part;
      elsif pr.kind = 'ms' and g.ms_user is not null then
        select coalesce(jsonb_agg(jsonb_build_object('g', g.name, 'p', pr.label, 'at', to_timestamp(x.last / 1000.0), 'e', 'worked',
            'd', round(x.sec / 60.0) || ' min, ' || x.q || ' questions, ' || x.lv || ' levels finished')), '[]'::jsonb) into part
          from (select * from public.ms_days where username = g.ms_user and last is not null order by day desc limit 10) x;
        feed := feed || part;
      end if;
    end loop;
    girls := girls || jsonb_build_object('id', g.id, 'name', g.name, 'portal', g.portal_id is not null, 'msUser', g.ms_user, 'programs', ps,
      'locked', coalesce((select locked_until > now() from public.portal_students where id = g.portal_id), false),
      'days', (select jsonb_agg(coalesce((select round(sum((e->>'m')::numeric)) from jsonb_array_elements(mm) e where (e->>'d')::date = d::date), 0) order by d)
                 from generate_series(t - 13, t, interval '1 day') d));
  end loop;
  return jsonb_build_object('ok', true, 'today', t, 'girls', girls,
    'programs', (select coalesce(jsonb_agg(jsonb_build_object('key', p.key, 'label', p.label, 'kind', p.kind, 'icon', coalesce(b.icon, p.icon),
        'url', coalesce(b.url, p.url), 'button', b.id is not null) order by p.sort, p.label), '[]'::jsonb)
      from public.gs_programs p left join public.portal_programs b on b.id = p.pid),
    'feed', (select coalesce(jsonb_agg(f order by f->>'at' desc), '[]'::jsonb) from (select f from jsonb_array_elements(feed) f where f->>'at' is not null order by f->>'at' desc limit 40) q));
end $$;

-- new 4-digit code: her portal sign-in, and Math Studio's own sign-in if she has one
create or replace function public.gs_set_code(p_token text, p_girl uuid, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare g public.gs_roster; h text;
begin
  perform public._gs_in(p_token); g := public._gs_girl(p_girl);
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then raise exception 'The code must be exactly 4 numbers.'; end if;
  h := crypt(p_pin, gen_salt('bf'));
  update public.portal_students set pin_hash = h, fails = 0, locked_until = null where id = g.portal_id;
  update public.ms_students set pin_hash = h, fails = 0, locked_until = null where username = g.ms_user;
  delete from public.ms_sessions where username = g.ms_user;
  return jsonb_build_object('ok', true);
end $$;

-- choose her programs (only the programs on this dashboard; any others she has are left alone). Turning one off keeps her saved work.
create or replace function public.gs_set_programs(p_token text, p_girl uuid, p_keys text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare g public.gs_roster; s record; mine uuid[]; want uuid[]; h text; u text; pin text; i int := 1;
begin
  perform public._gs_in(p_token); g := public._gs_girl(p_girl);
  p_keys := coalesce(p_keys, '{}');
  if exists (select 1 from public.gs_programs where key = any(p_keys) and pid is null) then raise exception 'That program has no button on the portal yet.'; end if;
  select coalesce(array_agg(pid) filter (where pid is not null), '{}'), coalesce(array_agg(pid) filter (where pid is not null and key = any(p_keys)), '{}')
    into mine, want from public.gs_programs;
  if g.portal_id is null then   -- she only has a Math Studio account: put her on the portal with the same code
    if exists (select 1 from public.portal_students where public._gs_norm(name) = public._gs_norm(g.name)) then
      raise exception 'The portal already has another student named %. Ask the principal to match them in Principal setup.', g.name; end if;
    select pin_hash into h from public.ms_students where username = g.ms_user;
    g.portal_id := gen_random_uuid();
    insert into public.portal_students(id, name, pin_hash, programs, fails) values (g.portal_id, g.name, h, '{}'::uuid[], 0);
    update public.gs_roster set portal_id = g.portal_id where id = g.id;
  end if;
  select * into s from public.portal_students where id = g.portal_id;
  if not found then raise exception 'She is no longer on the portal''s student list.'; end if;
  if 'math-studio' = any(p_keys) and g.ms_user is null then   -- Math Studio has its own list: same name, same code
    u := lower(regexp_replace(s.name, '[^A-Za-z0-9]', '', 'g')); pin := u;
    if u = '' then raise exception 'Her name needs at least one letter.'; end if;
    while exists (select 1 from public.ms_students where username = u) loop i := i + 1; u := pin || i; end loop;
    insert into public.ms_students(username, name, pin_hash) values (u, s.name, s.pin_hash);
    update public.gs_roster set ms_user = u where id = g.id; g.ms_user := u;
  elsif g.ms_user is not null then   -- the tick check goes by name, so the two lists must agree
    update public.ms_students set name = s.name where username = g.ms_user and public._gs_norm(name) <> public._gs_norm(s.name);
  end if;
  update public.portal_students set programs = array(
      select distinct x from (select unnest(coalesce(s.programs, '{}'::uuid[])) x except select unnest(mine) union select unnest(want)) q) where id = g.portal_id;
  delete from public.gs_app_sessions where student_id = g.portal_id and not (program = any(p_keys));
  return jsonb_build_object('ok', true, 'msUser', g.ms_user);
end $$;

create or replace function public.gs_add_girl(p_token text, p_name text, p_pin text, p_keys text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare nm text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); sid uuid := gen_random_uuid(); rid uuid;
begin
  perform public._gs_in(p_token);
  if nm !~ '[A-Za-z]' or length(nm) > 60 then raise exception 'Type her name.'; end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then raise exception 'The code must be exactly 4 numbers.'; end if;
  if exists (select 1 from public.portal_students where public._gs_norm(name) = public._gs_norm(nm)) then
    raise exception 'There is already a student named %. Add a last name or initial.', nm; end if;
  insert into public.portal_students(id, name, pin_hash, programs, fails) values (sid, nm, crypt(p_pin, gen_salt('bf')), '{}'::uuid[], 0);
  insert into public.gs_roster(portal_id, name) values (sid, nm) returning id into rid;
  return public.gs_set_programs(p_token, rid, p_keys) || jsonb_build_object('name', nm);
end $$;

-- ---------- 5. her programs: add one, change an address, remove one she added ----------
create or replace function public.gs_program_save(p_token text, p_key text, p_label text, p_url text, p_icon text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare pr public.gs_programs; k text; lb text := trim(coalesce(p_label, '')); id uuid;
begin
  perform public._gs_in(p_token);
  if coalesce(p_url, '') !~ '^https://[A-Za-z0-9.-]+(/[^\s"''<>\\]*)?$' or length(p_url) > 300 then raise exception 'Paste the full address, starting with https://'; end if;
  if coalesce(p_key, '') <> '' then
    select * into pr from public.gs_programs where key = p_key;
    if not found or pr.pid is null then raise exception 'That program is not on the portal.'; end if;
    update public.portal_programs set url = p_url, icon = coalesce(nullif(left(trim(p_icon), 8), ''), icon) where portal_programs.id = pr.pid;
    return jsonb_build_object('ok', true, 'key', p_key);
  end if;
  if lb = '' or length(lb) > 40 then raise exception 'Type the program''s name (up to 40 letters).'; end if;
  k := trim(both '-' from lower(regexp_replace(lb, '[^A-Za-z0-9]+', '-', 'g')));
  if k = '' then raise exception 'The name needs some letters.'; end if;
  if exists (select 1 from public.gs_programs where key = k) or exists (select 1 from public.portal_programs where lower(name) = lower(lb)) then
    raise exception 'There is already a program called %.', lb; end if;
  id := gen_random_uuid();
  insert into public.portal_programs(id, name, url, icon, sort) values (id, lb, p_url, coalesce(nullif(left(trim(p_icon), 8), ''), '📘'),
    coalesce((select max(sort) from public.portal_programs), 0) + 1);
  insert into public.gs_programs(key, label, kind, pid, icon, sort) values (k, lb, 'new', id, coalesce(nullif(left(trim(p_icon), 8), ''), '📘'), 100);
  return jsonb_build_object('ok', true, 'key', k);
end $$;

create or replace function public.gs_program_remove(p_token text, p_key text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare pr public.gs_programs;
begin
  perform public._gs_in(p_token);
  select * into pr from public.gs_programs where key = p_key and kind = 'new';
  if not found then raise exception 'Only programs you added can be removed here.'; end if;
  update public.portal_students set programs = array_remove(programs, pr.pid) where pr.pid = any(programs);
  delete from public.portal_programs where id = pr.pid;
  delete from public.gs_app_sessions where program = p_key;
  delete from public.gs_programs where key = p_key;      -- saved work stays in gs_data
  return jsonb_build_object('ok', true);
end $$;

-- ---------- 6. saving for programs she adds ----------
create or replace function public.gs_app_login(p_program text, p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare s record; pr public.gs_programs; tk uuid; d record;
begin
  select * into pr from public.gs_programs where key = p_program and kind = 'new';
  if not found then return jsonb_build_object('ok', false, 'error', 'This program is not on the dashboard yet.'); end if;
  select * into s from public.portal_students ps where public._gs_norm(ps.name) = public._gs_norm(p_name)
      or lower(trim(coalesce(to_jsonb(ps)->>'username', ''))) = lower(trim(coalesce(nullif(trim(p_name), ''), '?')))
    order by (public._gs_norm(ps.name) = public._gs_norm(p_name)) desc limit 1;
  if not found then return jsonb_build_object('ok', false, 'error', 'That name was not found. Check the spelling.'); end if;
  if s.locked_until > now() then return jsonb_build_object('ok', false, 'error', 'Too many wrong tries. Wait 5 minutes and try again.'); end if;
  if s.pin_hash is null or s.pin_hash <> crypt(coalesce(p_pin, ''), s.pin_hash) then
    update public.portal_students set fails = case when coalesce(fails, 0) + 1 >= 5 then 0 else coalesce(fails, 0) + 1 end,
      locked_until = case when coalesce(fails, 0) + 1 >= 5 then now() + interval '5 minutes' else locked_until end where id = s.id;
    return jsonb_build_object('ok', false, 'error', 'That code is not right. Try again.');
  end if;
  update public.portal_students set fails = 0, locked_until = null where id = s.id;
  if not (pr.pid = any(coalesce(s.programs, '{}'::uuid[]))) then return jsonb_build_object('ok', false, 'error', 'This program is not turned on for you. Ask your teacher.'); end if;
  delete from public.gs_app_sessions where last_seen < now() - interval '2 days';
  insert into public.gs_app_sessions(student_id, program) values (s.id, p_program) returning token into tk;
  insert into public.gs_data(student_id, program) values (s.id, p_program) on conflict do nothing;
  select * into d from public.gs_data where student_id = s.id and program = p_program;
  insert into public.gs_log(student_id, program, event) values (s.id, p_program, 'in');
  return jsonb_build_object('ok', true, 'token', tk, 'name', s.name, 'data', d.data, 'progress', d.progress);
end $$;

create or replace function public.gs_app_save(p_token text, p_data jsonb, p_progress text default null, p_event text default null, p_detail text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare se public.gs_app_sessions;
begin
  select * into se from public.gs_app_sessions where token::text = p_token and last_seen > now() - interval '12 hours';
  if not found then return jsonb_build_object('ok', false, 'signedOut', true, 'error', 'Please sign in again.'); end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 300000 then return jsonb_build_object('ok', false, 'error', 'That could not be saved.'); end if;
  update public.gs_app_sessions set last_seen = now() where token = se.token;
  update public.gs_data set data = p_data, progress = coalesce(left(p_progress, 80), progress), updated_at = now() where student_id = se.student_id and program = se.program;
  insert into public.gs_log(student_id, program, event, detail) values (se.student_id, se.program, left(coalesce(p_event, 'saved'), 40), left(p_detail, 300));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.gs_app_signout(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare se public.gs_app_sessions;
begin
  delete from public.gs_app_sessions where token::text = p_token returning * into se;
  if se.token is not null then insert into public.gs_log(student_id, program, event) values (se.student_id, se.program, 'out'); end if;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- 7. her password inside the six programs' own Teacher views ----------
create or replace function public._gs_mine(p_student text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin if not exists (select 1 from public.gs_roster where portal_id::text = p_student) then raise exception 'That student is not on your list.'; end if; end $$;

-- close her open page, so it can't save over the change
create or replace function public._gs_read_signout(p text, p_student text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if to_regclass('public.' || p || '_sessions') is not null then
    execute format('delete from public.%I where student_id::text = $1', p || '_sessions') using p_student;
  elsif exists (select 1 from pg_attribute where attrelid = to_regclass('public.' || p || '_progress') and attname = 'token' and not attnotnull and not attisdropped) then
    execute format('update public.%I set token = null where student_id::text = $1', p || '_progress') using p_student;
  end if;
end $$;

create or replace function public._gs_read_data(p text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st jsonb; lg jsonb;
begin
  execute format('select coalesce(jsonb_agg(jsonb_build_object(''id'', s.id, ''name'', s.name, ''level'', q.level, ''stars'', q.stars, ''answers'', q.answers,
      ''attempts'', q.attempts, ''updated_at'', q.updated_at) order by s.name), ''[]''::jsonb)
    from public.%I q join public.portal_students s on s.id::text = q.student_id::text where s.id in (select portal_id from public.gs_roster)', p || '_progress') into st;
  if p = 'birthday' then
    select coalesce(jsonb_agg(x || jsonb_build_object('reviews', (select coalesce(jsonb_agg(jsonb_build_object('key', v.key, 'answer', v.answer, 'note', v.note, 'reviewed_at', v.reviewed_at)), '[]'::jsonb)
      from public.birthday_reviews v where v.student_id::text = x->>'id'))), '[]'::jsonb) into st from jsonb_array_elements(st) x;
  end if;
  execute format('select coalesce(jsonb_agg(to_jsonb(y)), ''[]''::jsonb) from (select student_id, at, event, detail from public.%I
    where student_id::text in (select portal_id::text from public.gs_roster) order by at desc limit 600) y', p || '_log') into lg;
  return jsonb_build_object('students', st, 'log', lg);
end $$;

create or replace function public._gs_read_level(p text, p_student text, p_level int) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t int := (select total from public.gs_programs where prefix = p and kind = 'read');
begin
  perform public._gs_mine(p_student);
  perform public._gs_read_signout(p, p_student);
  execute format('update public.%I set level = greatest(0, least($2, $3)), updated_at = now() where student_id::text = $1', p || '_progress') using p_student, t, p_level;
  execute format('insert into public.%I(student_id, student_name, event, detail) select s.id, s.name, ''teacher'', $2 from public.portal_students s where s.id::text = $1', p || '_log')
    using p_student, 'Moved to level ' || (greatest(0, least(t - 1, p_level)) + 1);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public._gs_read_reset(p text, p_student text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._gs_mine(p_student);
  perform public._gs_read_signout(p, p_student);
  if p = 'birthday' then delete from public.birthday_reviews where student_id::text = p_student; end if;
  execute format('update public.%I set level = 0, stars = ''[]'', answers = ''{}'', attempts = ''{}'', updated_at = now() where student_id::text = $1', p || '_progress') using p_student;
  execute format('insert into public.%I(student_id, student_name, event, detail) select s.id, s.name, ''teacher'', ''Started over at level 1'' from public.portal_students s where s.id::text = $1', p || '_log') using p_student;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public._gs_review(p_student text, p_key text, p_answer text, p_note text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._gs_mine(p_student);
  insert into public.birthday_reviews(student_id, key, answer, note) values (p_student::uuid, left(p_key, 20), p_answer, nullif(left(trim(p_note), 300), ''))
    on conflict (student_id, key) do update set answer = excluded.answer, note = excluded.note, reviewed_at = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public._gs_sketch_list() returns jsonb
language sql security definer set search_path = public, extensions as $$
  select jsonb_build_object('staff', true, 'sketch_id', public._sketch_program_id(),
    'programs', (select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'name', b.name, 'icon', b.icon)), '[]'::jsonb) from public.portal_programs b join public.gs_programs g on g.pid = b.id),
    'students', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'programs', coalesce(s.programs, '{}'::uuid[]),
        'locked', (s.locked_until is not null and s.locked_until > now()), 'data', k.data, 'updated_at', k.updated_at) order by lower(s.name)), '[]'::jsonb)
      from public.portal_students s join public.gs_roster r on r.portal_id = s.id left join public.sketchbook_students k on k.student_id = s.id)) $$;

create or replace function public._gs_sketch_save(p_student text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._gs_mine(p_student);
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Nothing to save.'; end if;
  insert into public.sketchbook_students(username, student_id, data, updated_at) values (p_student, p_student::uuid, p_data, now())
    on conflict (student_id) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- Math Studio's teacher page: run its own code for her, but only on the girls on her list
create or replace function public._gs_ms(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare act text := p->>'action'; r jsonb; tk uuid; n text;
begin
  if act = 'a_logout' then return public.gs_logout(p->>'token'); end if;
  if act in ('a_student','a_resetPin','a_rename','a_resetProgress','a_delete')
     and not exists (select 1 from public.gs_roster where ms_user = p->>'user') then
    return jsonb_build_object('ok', false, 'error', 'That student is not on your list.'); end if;
  if act = 'a_rename' and exists (select 1 from public.gs_roster where ms_user = p->>'user' and portal_id is not null) then
    return jsonb_build_object('ok', false, 'error', 'Her name comes from the portal. Ask the principal to change it there.'); end if;
  if act in ('a_preview') then
    select string_agg(m.name, ', ') into n from public.ms_students m where m.username not in (select ms_user from public.gs_roster where ms_user is not null);
    if n is not null then return jsonb_build_object('ok', false, 'error', 'The report also covers a student who is not on your list, so it can''t be shown here.'); end if;
  end if;
  if act not in ('a_students','a_student','a_create','a_resetPin','a_rename','a_resetProgress','a_delete','a_saveSettings','a_preview','a_sendReport') then
    return jsonb_build_object('ok', false, 'error', 'Change your password on your dashboard.'); end if;
  insert into public.ms_admin_sessions default values returning token into tk;      -- exists only inside this one call
  r := public._own_ms_api(p || jsonb_build_object('token', tk));
  delete from public.ms_admin_sessions where token = tk;
  if act = 'a_students' then
    r := jsonb_set(r, '{students}', (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(r->'students') x
      where x->>'user' in (select ms_user from public.gs_roster where ms_user is not null)));
  elsif act = 'a_create' and (r->>'ok')::boolean then
    insert into public.gs_roster(ms_user, name) values (r->>'user', r->>'name');
  elsif act = 'a_delete' and (r->>'ok')::boolean then
    update public.gs_roster set ms_user = null where ms_user = p->>'user';
    delete from public.gs_roster where ms_user is null and portal_id is null;
  end if;
  return r;
end $$;

-- put the check in front of each teacher function
do $wrap$
declare w record; f record; own text; args text; names text; ret text; body text;
begin
  for w in
    select p || '_admin_data' as fn, format('public._gs_read_data(%L)', p) as hers from unnest(array['kirsten','winter','schoolhouse','birthday']) p
    union all select p || '_admin_set_level', format('public._gs_read_level(%L, p_student::text, p_level)', p) from unnest(array['kirsten','winter','schoolhouse','birthday']) p
    union all select p || '_admin_reset', format('public._gs_read_reset(%L, p_student::text)', p) from unnest(array['kirsten','winter','schoolhouse','birthday']) p
    union all values ('birthday_admin_review', 'public._gs_review(p_student::text, p_key, p_answer, p_note)'),
                     ('sketch_admin_check', 'true'), ('sketch_admin_list', 'public._gs_sketch_list()'),
                     ('sketch_admin_save', 'public._gs_sketch_save(p_id::text, p_data)')
  loop
    own := '_own_' || w.fn;
    select * into f from pg_proc where pronamespace = 'public'::regnamespace and proname = w.fn;
    if not found then raise exception 'Did not find %. Nothing was changed.', w.fn; end if;
    if position('gs_check' in f.prosrc) = 0 then       -- the program's own version: keep it under the new name
      for body in select oid::regprocedure::text from pg_proc where pronamespace = 'public'::regnamespace and proname = own loop execute 'drop function ' || body; end loop;
      execute format('alter function %s rename to %I', f.oid::regprocedure, own);
    else execute 'drop function ' || f.oid::regprocedure; end if;
    select * into f from pg_proc where pronamespace = 'public'::regnamespace and proname = own;
    args := pg_get_function_arguments(f.oid); ret := pg_get_function_result(f.oid);
    if ret not in ('json', 'jsonb', 'boolean', 'void') then raise exception '% returns %, which was not expected. Nothing was changed.', w.fn, ret; end if;
    select string_agg(format('%I => %I', n, n), ', ') into names from unnest(f.proargnames) n;
    execute format('revoke all on function %s from public, anon, authenticated', f.oid::regprocedure);
    execute format($f$create function public.%I(%s) returns %s language plpgsql security definer set search_path = public, extensions as $b$
      begin /* gs_check */
        if public._gs_pass_ok(p_pass) then %s end if;
        %s
      end $b$ $f$, w.fn, args, ret,
      case when ret = 'void' then 'perform ' || w.hers || '; return;' when ret = 'boolean' then 'perform ' || w.hers || '; return true;' else format('return (%s)::%s;', w.hers, ret) end,
      case when ret = 'void' then format('perform public.%I(%s);', own, names) else format('return public.%I(%s);', own, names) end);
    execute format('grant execute on function public.%I to anon, authenticated', w.fn);
  end loop;

  -- Math Studio has one function for everything
  select * into f from pg_proc where oid = to_regprocedure('public.ms_api(jsonb)');
  if not found then raise exception 'Did not find ms_api. Nothing was changed.'; end if;
  if position('gs_check' in f.prosrc) = 0 then
    drop function if exists public._own_ms_api(jsonb);
    alter function public.ms_api(jsonb) rename to _own_ms_api;
    revoke all on function public._own_ms_api(jsonb) from public, anon, authenticated;
  end if;
end $wrap$;

create or replace function public.ms_api(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin /* gs_check */
  if p->>'action' like 'a\_%' then
    if p->>'action' = 'a_login' and public._gs_pass_ok(p->>'password') then return public.gs_login(p->>'password'); end if;
    if public._gs_token_ok(p->>'token') then return public._gs_ms(p); end if;
  end if;
  return public._own_ms_api(p);
end $$;
comment on function public.ms_api(jsonb) is 'dash tick check';   -- students-setup.sql looks for this note

-- ---------- 8. who may call what ----------
do $$ declare r record; begin
  for r in select oid::regprocedure f, proname from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'gs\_%' or proname like '\_gs\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', r.f);
    if r.proname like 'gs\_%' then execute format('grant execute on function %s to anon, authenticated', r.f); end if;
  end loop;
end $$;
grant execute on function public.ms_api(jsonb) to anon, authenticated;
notify pgrst, 'reload schema';

select 'Girls'' programs are set up. Next: open girls/ on the school site and use Principal setup.' as result;

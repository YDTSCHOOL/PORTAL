-- AMERICAN HISTORY (7th and 8th grade): setup for the SCHOOL Supabase project (version 1.0, Dec 2026).
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run again.
-- Adds tables and functions that start with hist_. It does not change any other program.
-- Students sign in with their portal name and 4-digit code. The principal uses the portal's teacher
-- password. The history teacher gets his own password, which the principal sets on the teacher page.
-- Also adds an American History button to the portal if there isn't one yet.

set search_path = public, extensions;
create extension if not exists pgcrypto with schema extensions;
alter table public.portal_students add column if not exists username text;

create table if not exists public.hist_students(
  student_id text primary key,
  grade text not null check (grade in ('7','8')),
  track text not null default 'core',
  state jsonb not null default '{}'::jsonb,
  live jsonb not null default '{}'::jsonb,
  last_seen timestamptz,
  locked boolean not null default false,
  inbox jsonb not null default '{}'::jsonb,
  overrides jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
create table if not exists public.hist_sessions(
  token uuid primary key default gen_random_uuid(),
  student_id text not null,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now());
create table if not exists public.hist_log(
  id bigserial primary key, student_id text not null, at timestamptz not null default now(), event text, detail text);
create table if not exists public.hist_tlog(
  id bigserial primary key, at timestamptz not null default now(), grade text, who text, kind text, detail text);
create table if not exists public.hist_settings(key text primary key, val jsonb);
-- trial accounts for staff: always open, any lesson, nothing saved, not shown on the class dashboard
alter table public.hist_students add column if not exists demo boolean not null default false;
-- each boy's sign-in code, so the teacher and principal can look it up on the teacher page.
-- No one can read this table directly; only hist_t_codes can, and only with the teacher or principal password.
-- boys the principal took out of American History: his row moves here with all his saved work; adding him back moves it back
create table if not exists public.hist_students_off (like public.hist_students including defaults);
alter table public.hist_students_off add column if not exists removed_at timestamptz not null default now();
alter table public.hist_students_off enable row level security;
revoke all on public.hist_students_off from anon, authenticated;
create table if not exists public.hist_codes(student_id text primary key, code text not null, updated_at timestamptz not null default now());
alter table public.hist_codes enable row level security;
revoke all on public.hist_codes from anon, authenticated;
alter table public.hist_students enable row level security;
alter table public.hist_sessions enable row level security;
alter table public.hist_log enable row level security;
alter table public.hist_tlog enable row level security;
alter table public.hist_settings enable row level security;
revoke all on public.hist_students, public.hist_sessions, public.hist_log, public.hist_tlog, public.hist_settings from anon, authenticated;
create index if not exists hist_log_student_at on public.hist_log(student_id, at desc);
create index if not exists hist_tlog_at on public.hist_tlog(at desc);

-- added Dec 23, 2026: parents' emails (principal only), automatic groups and the rushing lock, kept apart from his work
create table if not exists public.hist_extra(
  student_id text primary key, emails jsonb not null default '[]'::jsonb, grp text, auto_key text, rush_until timestamptz);
-- one row for each boy and day he worked: his totals when he started and his totals now (for daily and weekly reports)
create table if not exists public.hist_days(
  student_id text not null, day date not null, base jsonb not null, cur jsonb not null, primary key(student_id, day));
alter table public.hist_extra enable row level security;
alter table public.hist_days enable row level security;
revoke all on public.hist_extra, public.hist_days from anon, authenticated;

-- added Dec 27, 2026: attendance (one row for each boy and class day) and the teacher's memos to the principal
-- arrive: on = on time, late = late (nobody has marked it yet), late_e = late, excused, late_u = late, unexcused, absent
create table if not exists public.hist_att(
  student_id text not null, day date not null, arrive text not null default 'on' check (arrive in ('on','late','late_e','late_u','absent')),
  first_at timestamptz, left_early boolean not null default false, left_at timestamptz, by_who text, at timestamptz not null default now(), primary key(student_id, day));
create table if not exists public.hist_memo(
  id bigserial primary key, student_id text not null, at timestamptz not null default now(), body text not null, read_at timestamptz);
alter table public.hist_att enable row level security;
alter table public.hist_memo enable row level security;
revoke all on public.hist_att, public.hist_memo from anon, authenticated;

-- added Dec 27, 2026: tests made with the testmaker. spec: the lessons, questions, date and study time. marks: scores put in by hand, and boys who are excused.
create table if not exists public.hist_tests(
  id bigserial primary key, grade text not null check (grade in ('7','8')), spec jsonb not null, marks jsonb not null default '{}'::jsonb,
  closed boolean not null default false, by_who text, at timestamptz not null default now());
alter table public.hist_tests enable row level security;
revoke all on public.hist_tests from anon, authenticated;

-- added Dec 30, 2026: messages from the teacher to the principal's phone, through the free ntfy app. The page puts a text in this list; a small sender on the school
-- server (ydt-text-principal.sh, installed once by IT) sends it. The principal's private code is in hist_settings, never in this file.
-- status: wait, sending, sent (ntfy took it), failed. A text older than 15 minutes is never sent.
create table if not exists public.hist_texts(
  id bigserial primary key, at timestamptz not null default now(), grade text, who text not null, body text not null,
  status text not null default 'wait', info text, ref text, done_at timestamptz);
alter table public.hist_texts enable row level security;
revoke all on public.hist_texts from anon, authenticated;

-- added Jan 1, 2027: a boy who leaves his lesson is locked for 2 minutes when he comes back, every time, and it is recorded. The lock starts turned on for both grades; only the principal can turn it off, for each grade. One row for each boy and day.
-- left_at: he is away right now. closed_at: he closed the page or signed out before finishing.
create table if not exists public.hist_leave(
  student_id text not null, day date not null, n int not null default 0, away_sec int not null default 0, left_at timestamptz, closed_at timestamptz,
  until timestamptz, primary key(student_id, day));
-- ends_at: when the class he left ends. A boy who never comes back is counted as away until then.
alter table public.hist_leave add column if not exists ends_at timestamptz;
alter table public.hist_leave enable row level security;
revoke all on public.hist_leave from anon, authenticated;

-- class times (Detroit time) and today's lesson for each grade. Days: 1 = Monday ... 7 = Sunday.
insert into public.hist_settings(key, val) values
  ('schedule', '{"7":{"days":[1,3],"start":"15:10","end":"15:55"},"8":{"days":[1,3],"start":"16:25","end":"17:10"}}'::jsonb),
  ('class', '{"7":{"lesson":1,"freeze":false,"open_until":null,"closed_until":null},"8":{"lesson":1,"freeze":false,"open_until":null,"closed_until":null}}'::jsonb)
on conflict (key) do nothing;

create or replace function public.hist_norm(t text) returns text language sql immutable as $$
  select trim(regexp_replace(regexp_replace(lower(coalesce(t,'')), '[^a-z0-9 ]', ' ', 'g'), '\s+', ' ', 'g')) $$;

create or replace function public.hist_class(g text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare sc jsonb; cl jsonb; loc timestamp := (now() at time zone 'America/Detroit'); d int; t text; op boolean; until timestamptz; ex jsonb; xe text;
begin
  select val->g into sc from public.hist_settings where key = 'schedule';
  select val->g into cl from public.hist_settings where key = 'class';
  d := extract(isodow from loc)::int; t := to_char(loc, 'HH24:MI');
  -- a schedule with a time that isn't real counts as closed. It must never stop the staff pages from opening.
  if coalesce(sc->>'start','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or coalesce(sc->>'end','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    sc := jsonb_build_object('days', '[]'::jsonb, 'start', '00:00', 'end', '00:00'); end if;
  op := coalesce((sc->'days') @> to_jsonb(d), false) and t >= (sc->>'start') and t < (sc->>'end');
  if op then until := ((loc::date + (sc->>'end')::time) at time zone 'America/Detroit'); end if;
  -- extra classes the principal planned ahead: each one opens and locks by itself on its own date
  select coalesce(jsonb_agg(x order by x->>'date', x->>'start'), '[]'::jsonb) into ex
    from public.hist_settings s, jsonb_array_elements(coalesce(s.val->g, '[]'::jsonb)) x
   where s.key = 'extra' and (x->>'date') || ' ' || (x->>'end') > to_char(loc, 'YYYY-MM-DD HH24:MI');
  select max(x->>'end') into xe from jsonb_array_elements(ex) x where x->>'date' = to_char(loc, 'YYYY-MM-DD') and x->>'start' <= t;
  if xe is not null then
    op := true; until := greatest(coalesce(until, '-infinity'::timestamptz), (loc::date + xe::time) at time zone 'America/Detroit');
  end if;
  if (cl->>'open_until') is not null and (cl->>'open_until')::timestamptz > now() then
    op := true; until := greatest(coalesce(until, (cl->>'open_until')::timestamptz), (cl->>'open_until')::timestamptz);
  end if;
  if (cl->>'closed_until') is not null and (cl->>'closed_until')::timestamptz > now() then op := false; end if;
  -- auto: each boy moves to his next lesson by himself. It is on unless the teacher picks a lesson to stop at.
  return jsonb_build_object('open', op, 'until', until, 'lesson', coalesce((cl->>'lesson')::int, 1), 'auto', coalesce((cl->>'auto')::boolean, true),
    'freeze', coalesce((cl->>'freeze')::boolean, false), 'days', sc->'days', 'start', sc->>'start', 'end', sc->>'end',
    'extra', ex, 'today', to_char(loc, 'YYYY-MM-DD'),
    -- a study session that is on now. left = seconds to go (the boys' own clocks may be wrong)
    'study', case when (cl#>>'{study,until}') is not null and (cl#>>'{study,until}')::timestamptz > now() then
      jsonb_build_object('les', cl#>'{study,les}', 'until', cl#>'{study,until}', 'left', extract(epoch from (cl#>>'{study,until}')::timestamptz - now())::int) end);
end $$;

-- the class status a student sees: his grade's class, or always-open for a staff trial account
create or replace function public.hist_cls(p_student text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare h record;
begin
  select grade, demo into h from public.hist_students where student_id = p_student;
  if h.demo then
    return public.hist_class(h.grade) || jsonb_build_object('open',true,'freeze',false,'lesson',70,'demo',true);
  end if;
  return public.hist_class(h.grade) || jsonb_build_object('tests', (select coalesce(jsonb_agg(t.spec || jsonb_build_object('id', t.id) order by t.spec->>'date', t.id), '[]'::jsonb)
    from public.hist_tests t where t.grade = h.grade and not t.closed and not coalesce((t.marks->p_student->>'ex')::boolean, false) and not coalesce(t.marks->p_student ? 'p', false)
     and (t.spec->>'how' = 'laptop' or t.spec->>'date' >= to_char(now() at time zone 'America/Detroit','YYYY-MM-DD'))));
end $$;

create or replace function public._hist_sid(p_token uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare sid text;
begin
  select student_id into sid from public.hist_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is not null then update public.hist_sessions set last_seen = now() where token = p_token; end if;
  return sid;
end $$;

create or replace function public._hist_n(j jsonb) returns numeric language sql immutable as $$
  select case when jsonb_typeof(j) = 'number' then (j#>>'{}')::numeric else 0 end $$;

-- his totals over every lesson
create or replace function public._hist_tot(s jsonb) returns jsonb language sql immutable set search_path = public, extensions as $$
  select jsonb_build_object('ft',coalesce(sum(_hist_n(v->'ft')),0),'tot',coalesce(sum(_hist_n(v->'tot')),0),'hints',coalesce(sum(_hist_n(v->'hints')),0),
    'leaves',coalesce(sum(_hist_n(v->'leaves')),0),'fast',coalesce(sum(_hist_n(v->'fast')),0),'rush',coalesce(sum(_hist_n(v->'rush')),0),
    'pts',_hist_n(s#>'{profile,pts}'),
    'avg',(select round(avg((value#>>'{final}')::numeric)) from jsonb_each(case when jsonb_typeof(s->'lessons') = 'object' then s->'lessons' else '{}'::jsonb end) where jsonb_typeof(value) = 'object' and jsonb_typeof(value->'final') = 'number' and key !~ '^[67][0-9]$'),
    'tests',(select coalesce(jsonb_object_agg(key, value->'test'),'{}'::jsonb) from jsonb_each(case when jsonb_typeof(s->'lessons') = 'object' then s->'lessons' else '{}'::jsonb end) where key ~ '^[67][0-9]$' and jsonb_typeof(value) = 'object' and jsonb_typeof(value->'test') = 'number'),
    'done',case when jsonb_typeof(s->'done') = 'array' then s->'done' else '[]'::jsonb end,
    'cards',(select coalesce(sum(jsonb_array_length(p->'cards')),0) from jsonb_array_elements(case when jsonb_typeof(s#>'{project,list}') = 'array' then s#>'{project,list}' else '[]'::jsonb end) p where jsonb_typeof(p->'cards') = 'array'))
  from (select value v from jsonb_each(case when jsonb_typeof(s->'lessons') = 'object' then s->'lessons' else '{}'::jsonb end) where jsonb_typeof(value) = 'object') q $$;

-- the lesson grade, by the same rule as finalOf() in index.html: 70% questions and activities (40% credit for fixing a miss), 30% the letters, minus 5 for each slow-down warning.
-- The Deep Dive and Extra mission can raise it, never lower it.
create or replace function public._hist_final(l jsonb) returns int language plpgsql immutable set search_path = public, extensions as $$
declare t numeric := _hist_n(l->'tot'); f numeric := _hist_n(l->'ft'); k numeric := _hist_n(l->'sk'); t2 numeric; f2 numeric; k2 numeric; q numeric; al numeric; co numeric; w numeric;
begin
  t2 := t - _hist_n(l->'xt'); f2 := f - _hist_n(l->'xf'); k2 := k - _hist_n(l->'xk');
  q := greatest(case when t > 0 then (f + (t - f - k) * 0.4) / t * 100 else 0 end, case when t2 > 0 then (f2 + (t2 - f2 - k2) * 0.4) / t2 * 100 else 0 end);
  select avg(p), avg(p) filter (where key not in ('xm','dd','d2','d3')) into al, co from (
    select g->>'key' as key, case when jsonb_typeof(g->'p') = 'number' and not coalesce((g->>'changed')::boolean,false) then (g->>'p')::numeric
      when coalesce((g->>'bad')::boolean,false) and not coalesce((g->>'changed')::boolean,false) then 50
      when g->>'g' = 'A' then 100 when g->>'g' = 'B' then 85 else 70 end as p
      from jsonb_array_elements(case when jsonb_typeof(l->'grades') = 'array' then l->'grades' else '[]'::jsonb end) g where g->>'key' <> 'test') z;
  w := case when co is null then al else greatest(co, al) end;
  return greatest(0, least(100, floor(round(case when al is null then q else q * 0.7 + w * 0.3 end - least(15, _hist_n(l->'rush') * 5), 6) + 0.5)))::int;
end $$;

-- puts the letters the principal changed into the finished lessons and works those lesson grades out again. Runs when he changes one, and at every save, so a boy's laptop can't bring the old grade back.
create or replace function public._hist_regrade(s jsonb, ov jsonb) returns jsonb language plpgsql immutable set search_path = public, extensions as $$
declare n text; l jsonb;
begin
  if ov is null or ov = '{}'::jsonb or jsonb_typeof(s->'lessons') is distinct from 'object' then return s; end if;
  for n in select distinct split_part(key,':',1) from jsonb_each(ov) loop
    l := s->'lessons'->n;
    if n !~ '^[0-9]+$' or n::int >= 61 or jsonb_typeof(l) is distinct from 'object' or jsonb_typeof(l->'grades') is distinct from 'array' then continue; end if;
    l := jsonb_set(l, '{grades}', (select coalesce(jsonb_agg(case when ov ? (n||':'||(g->>'key')) then g || jsonb_build_object('g', ov->(n||':'||(g->>'key')), 'changed', true) else g end order by i), '[]'::jsonb)
      from jsonb_array_elements(l->'grades') with ordinality q(g,i)));
    if jsonb_typeof(l->'final') = 'number' and not l ? 'paper' then l := jsonb_set(l, '{final}', to_jsonb(public._hist_final(l))); end if;
    s := jsonb_set(s, array['lessons',n], l);
  end loop;
  return s;
end $$;

-- the number a boy sees for a lesson: its place in the year. Lessons 36 to 39 were added later, and 61 to 79 are the checkpoints.
create or replace function public._hist_ln(n int) returns text language sql immutable as $$
  select case when n between 61 and 79 then 'Checkpoint '||(n-60) else 'Lesson '||coalesce(array_position(array[1,2,3,4,5,6,7,36,8,9,10,11,12,13,14,15,37,38,16,17,18,19,20,21,22,23,39,24,25,26,27,28,29,30,31,32,33,34,35]::int[], n)::text, n::text) end $$;

-- puts each boy in the right group by himself: once after each finished lesson, and at sign-in if he is stuck in the middle of one.
-- Guessing never moves a boy to easier work. The principal can fix a boy's group; then this leaves him alone.
create or replace function public._hist_autogroup(sid text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare h record; x record; n int; k text; les jsonb; p numeric; c int; rushing boolean; mid boolean := false; t text; nm text;
begin
  select * into h from public.hist_students where student_id = sid;
  if h.student_id is null or h.demo then return; end if;
  insert into public.hist_extra(student_id) values (sid) on conflict do nothing;
  select * into x from public.hist_extra where student_id = sid;
  if x.grp is not null then return; end if;
  if jsonb_typeof(h.state->'lessons') is distinct from 'object' or jsonb_typeof(coalesce(h.state->'done','[]')) <> 'array' then return; end if;
  select max(key::int) into n from jsonb_each(h.state->'lessons') where key ~ '^[0-9]+$' and key::int not between 61 and 79 and not coalesce(h.state->'done','[]') @> to_jsonb(key::int);
  if n is not null then mid := true;
  else -- the lesson he finished last. Lessons are not taught in the order of their numbers, so go by when he finished it.
    n := (h.state->>'lastDone')::int;
    if n is null then select max(key::int) into n from jsonb_each(h.state->'lessons') where key ~ '^[0-9]+$'; end if;
    if n between 61 and 79 then return; end if;
  end if;
  if n is null then return; end if;
  k := n::text||case when mid then '*' else '' end;
  if x.auto_key is not distinct from k then return; end if;
  les := h.state->'lessons'->(n::text);
  if _hist_n(les->'tot') < (case when mid then 10 else 8 end) then return; end if;
  p := _hist_n(les->'ft') / _hist_n(les->'tot');
  rushing := _hist_n(les->'fast') >= 3 or _hist_n(les->'rush') >= 2;
  select count(*) into c from jsonb_array_elements(case when jsonb_typeof(les->'grades') = 'array' then les->'grades' else '[]'::jsonb end) g
   where coalesce(h.overrides->>(n::text||':'||(g->>'key')), g->>'g') = 'C';
  t := h.track;
  if mid then
    if p < 0.5 and not rushing and _hist_n(les->'rush') = 0 then t := case h.track when 'ch' then 'core' else 'boost' end; end if;
    if t = h.track then return; end if; -- nothing to change yet: look again next time he signs in
  elsif h.track = 'core' then
    if p >= 0.8 and c = 0 and _hist_n(les->'fast') < 3 and _hist_n(les->'rush') = 0 then t := 'ch';
    elsif not rushing and (p < 0.5 or (p < 0.6 and c >= 2)) then t := 'boost'; end if;
  elsif h.track = 'ch' then
    if p < 0.6 or c >= 2 or rushing then t := 'core'; end if;
  elsif p >= 0.7 and c <= 1 and not rushing then t := 'core'; end if;
  update public.hist_extra set auto_key = k where student_id = sid;
  if t <> h.track then
    update public.hist_students set track = t where student_id = sid;
    select name into nm from public.portal_students where id::text = sid;
    insert into public.hist_tlog(grade, who, kind, detail) values (h.grade, 'program', 'track',
      'Moved '||nm||' to '||case t when 'ch' then 'Advanced' when 'boost' then 'Support' else 'Average' end||' ('||public._hist_ln(n)||': '||round(p*100)||'% right on the first try)');
  end if;
end $$;
revoke all on function public._hist_autogroup(text) from public, anon, authenticated;

-- for the welcome screen: his totals for the last day he worked, and how many classes since then have no work from him.
-- A day counts as a class if 3 or more boys in his grade worked. If anything here fails, he just doesn't see last class's numbers.
create or replace function public._hist_recap(sid text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare g text; w record; today date := (now() at time zone 'America/Detroit')::date; miss int; res jsonb;
begin
  select grade into g from public.hist_students where student_id = sid;
  select * into w from public.hist_days where student_id = sid and day < today order by day desc limit 1;
  select count(*) into miss from (select d.day from public.hist_days d join public.hist_students s on s.student_id = d.student_id
    where s.grade = g and not s.demo and d.day < today and d.day > coalesce(w.day, date '2000-01-01') group by d.day having count(*) >= 3) q;
  res := jsonb_build_object('missed', miss);
  if w.day is null then return res; end if;
  return res || jsonb_build_object('day', w.day,
    'ft', greatest(0,_hist_n(w.cur->'ft')-_hist_n(w.base->'ft')), 'tot', greatest(0,_hist_n(w.cur->'tot')-_hist_n(w.base->'tot')),
    'leaves', greatest(0,_hist_n(w.cur->'leaves')-_hist_n(w.base->'leaves')), 'fast', greatest(0,_hist_n(w.cur->'fast')-_hist_n(w.base->'fast')),
    'rush', greatest(0,_hist_n(w.cur->'rush')-_hist_n(w.base->'rush')), 'pts', greatest(0,_hist_n(w.cur->'pts')-_hist_n(w.base->'pts')),
    'lessons', (select coalesce(jsonb_agg(x),'[]'::jsonb) from jsonb_array_elements(w.cur->'done') x where not (w.base->'done') @> x));
exception when others then return null;
end $$;
revoke all on function public._hist_recap(text) from public, anon, authenticated;

-- sign in with the portal name and code. Accepts small differences in how the name is typed,
-- and first + last name when that matches only one history student.
-- what his screen needs to know: how many times he left today, and seconds left on his lock
drop function if exists public._hist_leave_on();
create or replace function public._hist_leave_on(g text) returns boolean language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select (val->>g)::boolean from public.hist_settings where key = 'leave_rules'), true) $$;
create or replace function public._hist_leave_state(sid text) returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('on', public._hist_leave_on((select grade from public.hist_students where student_id = sid)), 'n', coalesce(l.n,0), 'left', greatest(0, ceil(extract(epoch from l.until - now())))::int)
    from (select 1) o left join public.hist_leave l on l.student_id = sid and l.day = (now() at time zone 'America/Detroit')::date $$;

-- what: left (gone 3 seconds or more), back, closing (the page is closing or he signed out), open (he signed in or the page opened again)
create or replace function public._hist_leave_ev(sid text, what text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare h record; l public.hist_leave%rowtype; d date := (now() at time zone 'America/Detroit')::date; c jsonb; t timestamptz := now();
begin
  select grade, demo into h from public.hist_students where student_id = sid;
  if h.grade is null or h.demo then return; end if;
  if what in ('left','closing') then
    c := public.hist_class(h.grade);
    if not (c->>'open')::boolean or (c->>'freeze')::boolean then return; end if;
    insert into public.hist_leave(student_id, day) values (sid, d) on conflict do nothing;
    update public.hist_leave set ends_at = (c->>'until')::timestamptz where student_id = sid and day = d;
  end if;
  select * into l from public.hist_leave where student_id = sid and day = d for update;
  if l.student_id is null then return; end if;
  if what = 'closing' then
    update public.hist_leave set closed_at = t where student_id = sid and day = d;
    return;
  end if;
  if what = 'open' and l.closed_at is not null then
    -- a refresh takes a few seconds and never counts. Closing it and opening it again later is the same as leaving.
    if l.left_at is null and l.closed_at < now() - interval '15 seconds' and (public.hist_class(h.grade)->>'open')::boolean then
      what := 'left'; t := l.closed_at; end if;
    update public.hist_leave set closed_at = null where student_id = sid and day = d;
  end if;
  if what = 'left' and l.left_at is null then
    if l.until is null or l.until <= t then l.n := l.n + 1; end if; -- leaving while he is locked only starts the minute over
    l.left_at := t;
  end if;
  if (what in ('back','open') or t < now()) and l.left_at is not null then
    l.away_sec := l.away_sec + greatest(0, least(3600, extract(epoch from least(now(), coalesce(l.ends_at, now())) - l.left_at)))::int;
    l.left_at := null;
    l.until := case when public._hist_leave_on(h.grade) then now() + interval '2 minutes' end;
  end if;
  update public.hist_leave set n = l.n, left_at = l.left_at, away_sec = l.away_sec, until = l.until where student_id = sid and day = d;
end $$;

-- what the dashboard shows for today: times, seconds away (still counting while he is gone, until class ends), and whether he is gone now.
-- A boy who closed the page or signed out before finishing counts too, unless it was in the last 3 minutes of class.
create or replace function public._hist_away(sid text) returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('n', q.n + case when q.shut then 1 else 0 end, 'now', q.gone is not null and now() < q.fin,
      'sec', q.away_sec + case when q.gone is null then 0 else greatest(0, least(7200, extract(epoch from least(now(), q.fin) - q.gone)))::int end)
    from (select x.*, case when x.left_at is not null then x.left_at when x.shut then x.closed_at end as gone from (
      select l.*, coalesce(l.ends_at, now()) as fin, l.left_at is null and l.closed_at is not null and l.closed_at < now() - interval '15 seconds'
           and (l.ends_at is null or l.closed_at < l.ends_at - interval '3 minutes') as shut
        from public.hist_leave l where l.student_id = sid and l.day = (now() at time zone 'America/Detroit')::date) x) q
   where q.n > 0 or q.shut $$;
revoke all on function public._hist_away(text), public._hist_leave_on(text), public._hist_leave_state(text), public._hist_leave_ev(text,text) from public, anon, authenticated;

create or replace function public.hist_login(p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare s record; h record; tok uuid; n text := public.hist_norm(p_name); cnt int := 0; tried boolean := false; lk boolean := false; uid text;
begin
  -- the history teacher signs in on this same screen with his username and his password (6+ characters; boys' codes are 4 digits)
  if length(coalesce(p_pin,'')) >= 6 then return public._hist_teacher_login(p_name, p_pin); end if;
  select ps.id::text into uid from public.portal_students ps join public.hist_students hs on hs.student_id = ps.id::text
   where lower(ps.username) = lower(trim(coalesce(p_name,''))) limit 1;
  for s in
    select ps.*, hs.grade from public.portal_students ps join public.hist_students hs on hs.student_id = ps.id::text
     where (uid is not null and ps.id::text = uid)
        -- a boy who has a username must use it: his name works only until he is given one (and for the staff trial account)
        or (uid is null and (ps.username is null or hs.demo) and (public.hist_norm(ps.name) = n
        or (split_part(public.hist_norm(ps.name),' ',1) = split_part(n,' ',1)
            and regexp_replace(public.hist_norm(ps.name),'^.* ','') = regexp_replace(n,'^.* ',''))))
     order by (public.hist_norm(ps.name) = n) desc
  loop
    cnt := cnt + 1;
    if s.locked_until is not null and s.locked_until > now() then lk := true; continue; end if;
    if s.pin_hash is not null and s.pin_hash = crypt(p_pin, s.pin_hash) then
      update public.portal_students set fails = 0, locked_until = null where id = s.id;
      delete from public.hist_sessions where last_seen < now() - interval '2 days';
      -- one laptop at a time: signing in here signs him out everywhere else, so older work can't be saved over newer work (not for the staff trial account)
      delete from public.hist_sessions x using public.hist_students y where x.student_id = s.id::text and y.student_id = x.student_id and not y.demo;
      insert into public.hist_sessions(student_id) values (s.id::text) returning token into tok;
      begin perform public._hist_autogroup(s.id::text); exception when others then null; end;
      select * into h from public.hist_students where student_id = s.id::text;
      insert into public.hist_log(student_id, event) values (s.id::text, 'sign in');
      begin perform public._hist_leave_ev(s.id::text, 'open'); exception when others then null; end;
      return json_build_object('ok',true,'token',tok,'name',s.name,'grade',h.grade,'track',h.track,'state',h.state,
        'overrides',h.overrides,'msgid',h.inbox->'msgid','class',public.hist_cls(h.student_id),'leave',public._hist_leave_state(h.student_id),'recap',public._hist_recap(h.student_id),'lvl',(select grp = 'r56' from public.hist_extra where student_id = h.student_id));
    end if;
    update public.portal_students set
      fails = case when coalesce(fails,0)+1 >= 5 then 0 else coalesce(fails,0)+1 end,
      locked_until = case when coalesce(fails,0)+1 >= 5 then now() + interval '5 minutes' else locked_until end
      where id = s.id;
    tried := true;
  end loop;
  if cnt = 0 then return json_build_object('ok',false,'error','name'); end if;
  return json_build_object('ok',false,'error', case when lk and not tried then 'locked' else 'pin' end);
end $$;

create or replace function public.hist_resume(p_token uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text := public._hist_sid(p_token); h record; nm text;
begin
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  select * into h from public.hist_students where student_id = sid;
  select name into nm from public.portal_students where id::text = sid;
  begin perform public._hist_leave_ev(sid, 'open'); exception when others then null; end;
  return json_build_object('ok',true,'name',nm,'grade',h.grade,'track',h.track,'state',h.state,'overrides',h.overrides,'msgid',h.inbox->'msgid','class',public.hist_cls(h.student_id),'leave',public._hist_leave_state(h.student_id),'recap',public._hist_recap(h.student_id),'lvl',(select grp = 'r56' from public.hist_extra where student_id = h.student_id));
end $$;

-- saves his work. Finished lessons and points never go backwards from his computer.
create or replace function public.hist_save(p_token uuid, p_state jsonb, p_events jsonb default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text := public._hist_sid(p_token); old jsonb; nw jsonb; e jsonb; done jsonb; tr text;
begin
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  if p_state is not null and jsonb_typeof(p_state) = 'object' then
    select state into old from public.hist_students where student_id = sid;
    nw := p_state;
    if old is not null and old <> '{}'::jsonb then
      select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into done
        from (select jsonb_array_elements(coalesce(old->'done','[]'::jsonb)) x
              union select jsonb_array_elements(coalesce(nw->'done','[]'::jsonb))) q;
      nw := jsonb_set(nw, '{done}', done);
      if coalesce((old#>>'{profile,pts}')::numeric,0) > coalesce((nw#>>'{profile,pts}')::numeric,0) then
        nw := jsonb_set(nw, '{profile,pts}', old#>'{profile,pts}', true); end if;
      if coalesce((old#>>'{profile,dives}')::numeric,0) > coalesce((nw#>>'{profile,dives}')::numeric,0) then
        nw := jsonb_set(nw, '{profile,dives}', old#>'{profile,dives}', true); end if;
      -- a lesson never goes back to an earlier page (an old save that arrives late). A lesson that restarted in his other reading version is let through.
      nw := (select jsonb_set(nw, '{lessons}', coalesce(nw->'lessons','{}'::jsonb) || coalesce(jsonb_object_agg(key, value) filter (where jsonb_typeof(value) = 'object'
                 and public._hist_n(value->'step') > public._hist_n(nw#>array['lessons',key,'step']) and (nw#>array['lessons',key,'lv']) is not distinct from (value->'lv')), '{}'::jsonb))
               from jsonb_each(case when jsonb_typeof(old->'lessons') = 'object' then old->'lessons' else '{}'::jsonb end));
      -- a lesson marked "done on paper" stays that way
      nw := (select jsonb_set(nw, '{lessons}', coalesce(nw->'lessons','{}'::jsonb) || coalesce(jsonb_object_agg(key, value) filter (where jsonb_typeof(value) = 'object' and value ? 'paper'), '{}'::jsonb))
               from jsonb_each(case when jsonb_typeof(old->'lessons') = 'object' then old->'lessons' else '{}'::jsonb end));
      -- a finished test can't be opened again or changed from his computer
      nw := (select jsonb_set(nw, '{tests}', coalesce(nw->'tests','{}'::jsonb) || coalesce(jsonb_object_agg(key, value) filter (where jsonb_typeof(value) = 'object' and value ? 'done'), '{}'::jsonb))
               from jsonb_each(case when jsonb_typeof(old->'tests') = 'object' then old->'tests' else '{}'::jsonb end));
    end if;
    begin select public._hist_regrade(nw, overrides) into nw from public.hist_students where student_id = sid; exception when others then null; end;
    update public.hist_students set state = nw, updated_at = now() where student_id = sid;
    -- records for reports and groups. If anything here ever fails, his work is still saved.
    begin
      insert into public.hist_days(student_id, day, base, cur)
        values (sid, (now() at time zone 'America/Detroit')::date, public._hist_tot(coalesce(old,'{}'::jsonb)), public._hist_tot(nw))
        on conflict (student_id, day) do update set cur = excluded.cur;
      if jsonb_array_length(coalesce(nw->'done','[]')) > jsonb_array_length(coalesce(old->'done','[]')) then perform public._hist_autogroup(sid); end if;
    exception when others then null; end;
  end if;
  if p_events is not null and jsonb_typeof(p_events) = 'array' then
    for e in select * from jsonb_array_elements(p_events) loop
      insert into public.hist_log(student_id, event, detail) values (sid, left(e->>'e',40), left(e->>'d',400));
      if e->>'c' = '1' and e->>'e' in ('left the lesson','came back') then -- his screen counted this one
        begin perform public._hist_leave_ev(sid, case when e->>'e' = 'came back' then 'back' else 'left' end); exception when others then null; end;
      end if;
      if e->>'e' = 'rush lock' then -- third time rushing: locked until the teacher opens it, or for 3 minutes
        insert into public.hist_extra(student_id, rush_until) values (sid, now() + interval '3 minutes')
          on conflict (student_id) do update set rush_until = excluded.rush_until;
        update public.hist_students set locked = true where student_id = sid;
      end if;
    end loop;
  end if;
  select track into tr from public.hist_students where student_id = sid;
  return json_build_object('ok',true,'track',tr);
end $$;

-- when today's class started for a grade: the regular time, a planned class, or when it was opened by hand. Null if there is no class within 30 minutes.
create or replace function public._hist_start(g text) returns timestamptz
language plpgsql stable security definer set search_path = public, extensions as $$
declare c jsonb := public.hist_class(g); cl jsonb; loc timestamp := (now() at time zone 'America/Detroit'); d date := loc::date; s timestamptz; t text;
begin
  select val->g into cl from public.hist_settings where key = 'class';
  if (cl->>'closed_until') is not null and (cl->>'closed_until')::timestamptz > now() then return null; end if;
  if (c->'days') @> to_jsonb(extract(isodow from loc)::int) and loc >= d + (c->>'start')::time - interval '30 minutes' and loc < d + (c->>'end')::time then
    return (d + (c->>'start')::time) at time zone 'America/Detroit'; end if;
  select min(x->>'start') into t from jsonb_array_elements(c->'extra') x where (x->>'date')::date = d and loc >= d + (x->>'start')::time - interval '30 minutes' and loc < d + (x->>'end')::time;
  if t is not null then return (d + t::time) at time zone 'America/Detroit'; end if;
  if (cl->>'open_until') is not null and (cl->>'open_until')::timestamptz > now() then return coalesce((cl->>'opened_at')::timestamptz, now()); end if;
  return null;
end $$;
revoke all on function public._hist_start(text) from public, anon, authenticated;

-- attendance: signing in only shows that he is here, so he starts as on time. The sign-in time is saved to look at, but it never
-- makes a boy late (laptops and other things hold boys up). Only the teacher or principal marks late, absent or left early.
create or replace function public._hist_arrive(sid text, g text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare s timestamptz; d date := (now() at time zone 'America/Detroit')::date;
begin
  if exists (select 1 from public.hist_att where student_id = sid and day = d and first_at is not null) then return; end if;
  s := public._hist_start(g); if s is null then return; end if;
  insert into public.hist_att(student_id, day, arrive, first_at) values (sid, d, 'on', now())
    on conflict (student_id, day) do update set first_at = excluded.first_at; -- a mark that was already made stays
end $$;
revoke all on function public._hist_arrive(text,text) from public, anon, authenticated;

-- every few seconds: he reports where he is, and gets the teacher's messages, locks and class status.
create or replace function public.hist_poll(p_token uuid, p_live jsonb) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text := public._hist_sid(p_token); h record;
begin
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  if exists (select 1 from public.hist_extra where student_id = sid and rush_until < now()) then
    update public.hist_students set locked = false where student_id = sid;
    update public.hist_extra set rush_until = null where student_id = sid;
  end if;
  update public.hist_students set live = coalesce(p_live,'{}'::jsonb), last_seen = now() where student_id = sid
    returning * into h;
  if not h.demo then begin perform public._hist_arrive(sid, h.grade); exception when others then null; end;
    if p_live->>'closing' = '1' then begin perform public._hist_leave_ev(sid, 'closing'); exception when others then null; end; end if; end if;
  update public.hist_students set inbox = inbox - 'fb' - 'unstick' - 'pass' where student_id = sid and (inbox ? 'fb' or inbox ? 'unstick' or inbox ? 'pass');
  return json_build_object('ok',true,'locked',h.locked,'inbox',h.inbox,'track',h.track,'overrides',h.overrides,'class',public.hist_cls(h.student_id),'leave',public._hist_leave_state(h.student_id));
end $$;

create or replace function public.hist_signout(p_token uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text;
begin
  select student_id into sid from public.hist_sessions where token = p_token;
  if sid is not null then
    insert into public.hist_log(student_id, event) values (sid, 'sign out');
    update public.hist_students set live = live || '{"status":"off"}'::jsonb where student_id = sid;
    delete from public.hist_sessions where token = p_token;
  end if;
  return json_build_object('ok',true);
end $$;
-- END OF PART 1 --

-- who is signing in to the teacher page: the principal (portal teacher password) or the history teacher
create or replace function public.hist_role(p_pass text) returns text
language plpgsql stable security definer set search_path = public, extensions as $$
declare h text;
begin
  if p_pass is null or p_pass = '' then return null; end if;
  if public._portal_is_admin(p_pass) then return 'principal'; end if;
  select val->>'hash' into h from public.hist_settings where key = 'teacher_pw';
  if h is not null and h = crypt(p_pass, h) then return 'teacher'; end if;
  return null;
end $$;

-- the history teacher on the student sign-in screen: his username (set by the principal) and his teacher password.
-- 5 wrong passwords lock it for 5 minutes. On success the page sends him to the teacher page.
create or replace function public._hist_teacher_login(p_name text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u text; lk jsonb;
begin
  select val->>'user' into u from public.hist_settings where key = 'teacher_user';
  if u is null or lower(trim(coalesce(p_name,''))) <> u then return json_build_object('ok',false,'error','name'); end if;
  select val into lk from public.hist_settings where key = 'teacher_lock';
  if lk is not null and (lk->>'until') is not null and (lk->>'until')::timestamptz > now() then
    return json_build_object('ok',false,'error','locked'); end if;
  if public.hist_role(p_pass) = 'teacher' then
    delete from public.hist_settings where key = 'teacher_lock';
    insert into public.hist_tlog(grade, who, kind, detail) values (null, 'teacher', 'signin', 'Teacher signed in on the student sign-in screen');
    return json_build_object('ok',true,'teacher',true);
  end if;
  lk := jsonb_build_object('fails', coalesce((lk->>'fails')::int,0) + 1);
  if (lk->>'fails')::int >= 5 then lk := jsonb_build_object('fails',0,'until',now() + interval '5 minutes'); end if;
  insert into public.hist_settings(key, val) values ('teacher_lock', lk) on conflict (key) do update set val = excluded.val;
  return json_build_object('ok',false,'error','pin');
end $$;

-- is texting ready? on = the principal turned it on and the sender has been installed; live = the sender checked in during the last 2 minutes
create or replace function public._hist_text_state(r text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('on', t.val->>'topic' is not null and b.val is not null, 'live', coalesce((b.val->>'at')::timestamptz > now() - interval '2 minutes', false),
      'problem', b.val->>'problem', 'installed', b.val is not null)
    || case when r = 'principal' then jsonb_build_object('code', t.val->>'topic') else '{}'::jsonb end
    || jsonb_build_object('list', (select coalesce(jsonb_agg(to_jsonb(q) order by q.id desc), '[]'::jsonb) from (
         select id, at, grade, who, body, info, case when status in ('wait','sending') and at < now() - interval '15 minutes' then 'failed' else status end as status
           from public.hist_texts where r = 'principal' or who = 'teacher' order by id desc limit 10) q))
  from (select 1) o left join public.hist_settings t on t.key = 'text_to' left join public.hist_settings b on b.key = 'text_beat' $$;
revoke all on function public._hist_text_state(text) from public, anon, authenticated;

-- the sender on the school server uses these two. Nobody can call them from the website.
-- next: checks in, and hands over the oldest waiting text once (never twice), plus sent texts whose delivery is still unknown
create or replace function public._hist_text_next(p_left int, p_problem text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t public.hist_texts%rowtype; ph text;
begin
  insert into public.hist_settings(key, val) values ('text_beat', jsonb_build_object('at', now(), 'left', p_left, 'problem', p_problem))
    on conflict (key) do update set val = excluded.val;
  update public.hist_texts set status = 'failed', info = 'It waited too long, so it was not sent.', done_at = now() where status = 'wait' and at < now() - interval '15 minutes';
  update public.hist_texts set status = 'failed', info = 'The server stopped while sending. It may not have gone out.', done_at = now() where status = 'sending' and at < now() - interval '15 minutes';
  select val->>'topic' into ph from public.hist_settings where key = 'text_to';
  if ph is not null then
    update public.hist_texts set status = 'sending' where id = (select id from public.hist_texts where status = 'wait' order by id limit 1 for update skip locked) returning * into t;
  end if;
  return jsonb_build_object('send', case when t.id is not null then jsonb_build_object('id', t.id, 'to', ph,
      'body', case when t.who = 'teacher' then 'History teacher'||case when t.grade in ('7','8') then ' ('||t.grade||'th grade)' else '' end||': '||t.body else t.body end) end,
    'check', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'ref', ref)), '[]'::jsonb) from public.hist_texts where status = 'sent' and ref is not null and done_at > now() - interval '10 minutes'));
end $$;
create or replace function public._hist_text_done(p_id bigint, p_status text, p_info text, p_ref text) returns void
language sql security definer set search_path = public, extensions as $$
  update public.hist_texts set status = p_status, info = left(p_info,200), ref = coalesce(p_ref, ref), done_at = coalesce(case when status = 'sent' then done_at end, now()) where id = p_id $$;
revoke all on function public._hist_text_next(int,text), public._hist_text_done(bigint,text,text,text) from public, anon, authenticated;

create or replace function public.hist_t_data(p_pass text, p_grade text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.hist_role(p_pass);
begin
  if r is null then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,'role',r,'class',public.hist_class(p_grade),'leave_on',public._hist_leave_on(p_grade),
    'teacherSet', exists(select 1 from public.hist_settings where key = 'teacher_pw'),
    'teacherUser', case when r = 'principal' then (select val->>'user' from public.hist_settings where key = 'teacher_user') else null end,
    'texts', public._hist_text_state(r),
    'students', (select coalesce(json_agg(x order by x.name),'[]'::json) from (
       select hs.student_id as id, ps.name, hs.track, hs.live, hs.last_seen, hs.locked, hs.inbox,
              coalesce(hs.state->'done','[]'::jsonb) as done, hs.state->'profile' as profile, hx.grp,
              public._hist_tot(hs.state) as tot,
              public._hist_away(hs.student_id) as away,
              -- what he did on each of the last three weeks' class days (daily and weekly progress)
              (select coalesce(json_agg(json_build_object('day',w.day,
                  'ft',greatest(0,_hist_n(w.cur->'ft')-_hist_n(w.base->'ft')),'tot',greatest(0,_hist_n(w.cur->'tot')-_hist_n(w.base->'tot')),
                  'hints',greatest(0,_hist_n(w.cur->'hints')-_hist_n(w.base->'hints')),'leaves',greatest(0,_hist_n(w.cur->'leaves')-_hist_n(w.base->'leaves')),
                  'rush',greatest(0,_hist_n(w.cur->'rush')-_hist_n(w.base->'rush')),'pts',greatest(0,_hist_n(w.cur->'pts')-_hist_n(w.base->'pts')),
                  'done',(select coalesce(json_agg(n),'[]'::json) from jsonb_array_elements(w.cur->'done') n where not (w.base->'done') @> n)) order by w.day desc),'[]'::json)
                 from public.hist_days w where w.student_id = hs.student_id and w.day > (now() at time zone 'America/Detroit')::date - 21) as days,
              case when r = 'principal' then coalesce(hx.emails,'[]'::jsonb) else null end as emails
         from public.hist_students hs join public.portal_students ps on ps.id::text = hs.student_id
         left join public.hist_extra hx on hx.student_id = hs.student_id
        where hs.grade = p_grade and not hs.demo) x),
    -- the teacher's memos: the principal gets both grades, unread first; the teacher sees the ones he sent
    'memos', (select coalesce(json_agg(m),'[]'::json) from (
       select mm.id, mm.student_id, ps.name, hs.grade, mm.at, mm.body, mm.read_at from public.hist_memo mm
         join public.portal_students ps on ps.id::text = mm.student_id left join public.hist_students hs on hs.student_id = mm.student_id
        order by (mm.read_at is null) desc, mm.at desc limit case when r = 'principal' then 60 else 20 end) m),
    'tlog', case when r = 'principal' then (select coalesce(json_agg(y),'[]'::json) from (
       select at, who, kind, detail from public.hist_tlog where grade = p_grade or grade is null order by at desc limit 60) y) else null end,
    'removed', case when r = 'principal' then (select coalesce(json_agg(z order by z.removed_at desc),'[]'::json) from (
       select o.student_id as id, ps.name, o.removed_at from public.hist_students_off o join public.portal_students ps on ps.id::text = o.student_id
        where o.grade = p_grade and not coalesce(o.demo,false) order by o.removed_at desc limit 40) z) else null end);
end $$;

create or replace function public.hist_t_student(p_pass text, p_student text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if public.hist_role(p_pass) is null then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,
    'state', (select state from public.hist_students where student_id = p_student),
    'overrides', (select overrides from public.hist_students where student_id = p_student),
    'days', (select coalesce(json_agg(w order by w.day desc),'[]'::json) from (
       select day, base, cur from public.hist_days where student_id = p_student order by day desc limit 40) w),
    'log', (select coalesce(json_agg(y order by y.at desc),'[]'::json) from (
       select at, event, detail from public.hist_log where student_id = p_student order by at desc limit 200) y));
end $$;

-- sign-in code lookup for the teacher page. Every lookup is written to the log the principal sees.
-- A code is shown only if it still matches the boy's portal code (so a code changed elsewhere never shows wrong).
create or replace function public.hist_t_codes(p_pass text, p_grade text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.hist_role(p_pass);
begin
  if r is null then return json_build_object('ok',false,'error','pass'); end if;
  insert into public.hist_tlog(grade, who, kind, detail) values (p_grade, r, 'codes', 'Looked up the '||p_grade||'th grade sign-in codes');
  return json_build_object('ok',true,'codes',(select coalesce(json_agg(x order by x.name),'[]'::json) from (
    select ps.name, ps.username,
           case when hc.code is not null and ps.pin_hash = crypt(hc.code, ps.pin_hash) then hc.code else null end as code
      from public.hist_students hs
      join public.portal_students ps on ps.id::text = hs.student_id
      left join public.hist_codes hc on hc.student_id = hs.student_id
     where hs.grade = p_grade and not hs.demo) x));
end $$;

-- every teacher action goes through here and is written to the log the principal sees
create or replace function public.hist_t_act(p_pass text, p_grade text, p_action text, p_student text default null, p_val jsonb default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.hist_role(p_pass); nm text; cl jsonb; d text; loc timestamp := (now() at time zone 'America/Detroit'); res jsonb; msg text; xl jsonb; xd date; xs time; xn time; xt timestamptz;
        tid bigint; tr record; st jsonb; pn int; pr int; po int; xs2 numeric; xt2 numeric; dr int; dn int; lk numeric; ln int; ls numeric; pen numeric; pf numeric;
begin
  if r is null then return json_build_object('ok',false,'error','pass'); end if;
  if p_student is not null then select name into nm from public.portal_students where id::text = p_student; end if;
  if p_action = 'att_get' then -- attendance for one day, and each boy's totals for the year. Reading it is not logged.
    begin xd := coalesce((p_val->>'day')::date, loc::date); exception when others then xd := loc::date; end;
    return json_build_object('ok',true,'day',to_char(xd,'YYYY-MM-DD'),
      'days',(select coalesce(json_agg(q.x order by q.x desc),'[]'::json) from (select distinct to_char(a.day,'YYYY-MM-DD') x from public.hist_att a join public.hist_students s on s.student_id = a.student_id where s.grade = p_grade) q),
      'rows',(select coalesce(json_agg(z order by z.name),'[]'::json) from (
        select s.student_id as id, ps.name, a.arrive, a.first_at, a.left_early, a.left_at, a.by_who, case when xd = loc::date then s.last_seen end as last_seen,
          (select json_build_object('on',count(*) filter (where y.arrive = 'on'),'late',count(*) filter (where y.arrive = 'late'),'late_e',count(*) filter (where y.arrive = 'late_e'),
             'late_u',count(*) filter (where y.arrive = 'late_u'),'absent',count(*) filter (where y.arrive = 'absent'),'left',count(*) filter (where y.left_early)) from public.hist_att y where y.student_id = s.student_id) as year
        from public.hist_students s join public.portal_students ps on ps.id::text = s.student_id
        left join public.hist_att a on a.student_id = s.student_id and a.day = xd where s.grade = p_grade and not s.demo) z));
  elsif p_action = 'memo_read' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    update public.hist_memo set read_at = now() where id = (p_val->>'id')::bigint and read_at is null;
    return json_build_object('ok',true);
  elsif p_action = 'test_list' then -- every test for the grade, with each boy's result. Reading it is not logged.
    return json_build_object('ok',true,'role',r,'today',to_char(loc,'YYYY-MM-DD'),
      'tests',(select coalesce(json_agg(q order by q.spec->>'date' desc, q.id desc),'[]'::json) from (select id, spec, marks, closed, by_who, at from public.hist_tests where grade = p_grade) q),
      'boys',(select coalesce(json_agg(q order by q.name),'[]'::json) from (
        select s.student_id as id, ps.name, coalesce(s.state->'done','[]'::jsonb) as done, (select grp = 'r56' from public.hist_extra x where x.student_id = s.student_id) as lvl,
          (select coalesce(jsonb_object_agg(e.key, e.value - 'q' - 'o' - 'p' - 'bk'),'{}'::jsonb) from jsonb_each(case when jsonb_typeof(s.state->'tests') = 'object' then s.state->'tests' else '{}'::jsonb end) e where jsonb_typeof(e.value) = 'object') as tests
        from public.hist_students s join public.portal_students ps on ps.id::text = s.student_id where s.grade = p_grade and not s.demo) q));
  end if;
  if p_action in ('test_save','test_close','test_open','test_del','test_mark') then
    if p_grade is null or p_grade not in ('7','8') then return json_build_object('ok',false,'error','grade'); end if;
    begin tid := (p_val->>'id')::bigint; exception when others then tid := null; end;
    if tid is not null then
      select * into tr from public.hist_tests where id = tid and grade = p_grade;
      if tr.id is null then return json_build_object('ok',false,'error','test','message','That test is gone. Reload the page.'); end if;
    elsif p_action <> 'test_save' then return json_build_object('ok',false,'error','test','message','Pick a test first.'); end if;
    if p_action = 'test_save' then
      xl := p_val->'spec';
      begin xd := (xl->>'date')::date; exception when others then xd := null; end;
      if length(trim(coalesce(xl->>'title',''))) < 1 or xd is null or coalesce(xl->>'how','') not in ('laptop','paper') or jsonb_typeof(xl->'les') is distinct from 'array'
         or jsonb_typeof(xl->'items') is distinct from 'array' or jsonb_typeof(xl->'ty') is distinct from 'array' or jsonb_typeof(xl->'wr') is distinct from 'array'
         or jsonb_array_length(xl->'les') = 0 or jsonb_array_length(xl->'items') + jsonb_array_length(xl->'ty') + jsonb_array_length(xl->'wr') = 0 or length(xl::text) > 12000 then
        return json_build_object('ok',false,'error','test','message','The test needs a name, a date, at least one lesson and at least one question.'); end if;
      if tid is null then insert into public.hist_tests(grade, spec, by_who) values (p_grade, xl, r) returning id into tid;
      else
        if (tr.spec->'items' is distinct from xl->'items' or tr.spec->'ty' is distinct from xl->'ty' or tr.spec->'wr' is distinct from xl->'wr')
           and exists (select 1 from public.hist_students where grade = p_grade and state#>array['tests',tid::text] ? 'q') then
          return json_build_object('ok',false,'error','test','message','A boy has already started this test, so the questions can''t change. You can still change the date.'); end if;
        update public.hist_tests set spec = xl where id = tid; end if;
      d := 'Saved the test "'||left(xl->>'title',80)||'" for '||to_char(xd,'FMDy, FMMon FMDD')||' ('||case xl->>'how' when 'paper' then 'on paper' else 'on the laptops' end||')'; res := jsonb_build_object('id', tid);
    elsif p_action = 'test_close' then update public.hist_tests set closed = true where id = tid; d := 'Closed the test "'||(tr.spec->>'title')||'"';
    elsif p_action = 'test_open' then update public.hist_tests set closed = false where id = tid; d := 'Opened the test "'||(tr.spec->>'title')||'" again';
    elsif p_action = 'test_del' then
      if exists (select 1 from public.hist_students where state#>array['tests',tid::text] ? 'q') or tr.marks <> '{}'::jsonb then
        return json_build_object('ok',false,'error','test','message','Boys already have work or scores on this test, so it can''t be deleted. Close it instead.'); end if;
      delete from public.hist_tests where id = tid; d := 'Deleted the test "'||(tr.spec->>'title')||'"';
    else -- test_mark: p = points on a paper test, w = points for writing (principal only), ex = excused
      if not exists (select 1 from public.hist_students where student_id = p_student and grade = p_grade and not demo) then return json_build_object('ok',false,'error','test','message','He isn''t on this class list.'); end if;
      if p_val ? 'w' and r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
      if (p_val ? 'p' and p_val->'p' <> 'null'::jsonb and (jsonb_typeof(p_val->'p') <> 'number' or (p_val->>'p')::numeric < 0 or (p_val->>'p')::numeric > jsonb_array_length(tr.spec->'items') + jsonb_array_length(tr.spec->'ty')))
         or (p_val ? 'w' and p_val->'w' <> 'null'::jsonb and (jsonb_typeof(p_val->'w') <> 'number' or (p_val->>'w')::numeric < 0 or (p_val->>'w')::numeric > jsonb_array_length(tr.spec->'wr') * coalesce((tr.spec->>'wp')::numeric,10))) then
        return json_build_object('ok',false,'error','test','message','That score is more than the test is worth.'); end if;
      xl := coalesce(tr.marks->p_student,'{}'::jsonb) || (p_val - 'id');
      update public.hist_tests set marks = jsonb_set(marks, array[p_student], jsonb_strip_nulls(xl)) where id = tid;
      d := case when p_val ? 'ex' then case when (p_val->>'ex')::boolean then 'Excused ' else 'No longer excused: ' end||nm||' from' else 'Put in '||nm||'''s score on' end||' the test "'||(tr.spec->>'title')||'"';
    end if;
    insert into public.hist_tlog(grade, who, kind, detail) values (p_grade, r, 'test', d);
    return json_build_object('ok',true,'id',tid);
  elsif p_action = 'paper_done' then -- a boy who was kept in did the lesson on paper: the principal puts in the score, and he moves on
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    begin pn := (p_val->>'lesson')::int; pr := (p_val->>'right')::int; po := (p_val->>'of')::int; dr := (p_val->>'dright')::int; dn := (p_val->>'dof')::int; exception when others then pn := null; end;
    select state into st from public.hist_students where student_id = p_student and grade = p_grade and not demo;
    if st is null or pn is null or pn < 1 or pn > 79 or pr is null or po is null or po < 1 or pr < 0 or pr > po or (dr is not null and (coalesce(dn,0) < 1 or dr < 0 or dr > dn)) then
      return json_build_object('ok',false,'error','paper','message','Check the score: how many right, out of how many.'); end if;
    if coalesce(st->'done','[]'::jsonb) @> to_jsonb(pn) then return json_build_object('ok',false,'error','paper','message',nm||' has already finished '||public._hist_ln(pn)||'.'); end if;
    st := jsonb_build_object('profile',jsonb_build_object('pts',0,'dives',0)) || st;
    st := jsonb_set(st, '{lessons}', case when jsonb_typeof(st->'lessons') = 'object' then st->'lessons' else '{}'::jsonb end);
    xl := case when jsonb_typeof(st->'lessons'->(pn::text)) = 'object' then st->'lessons'->(pn::text) else '{}'::jsonb end;
    -- his grade comes from the same rule as on the laptop. On paper he can't fix a miss or be graded on each letter, so a miss gets the same 40% credit
    -- and the letters are worked out from how many he got right: 70 when none are right, 100 when all are. Work he already did on the laptop counts too.
    xs2 := public._hist_n(xl->'ft'); xt2 := public._hist_n(xl->'tot'); lk := greatest(0, least(xt2 - xs2, public._hist_n(xl->'sk')));
    select count(*), coalesce(sum(case when jsonb_typeof(g->'p') = 'number' and not coalesce((g->>'changed')::boolean,false) then (g->>'p')::numeric when g->>'bad' = 'true' and not coalesce((g->>'changed')::boolean,false) then 50
        when g->>'g' = 'A' then 100 when g->>'g' = 'B' then 85 else 70 end), 0) into ln, ls
      from jsonb_array_elements(case when jsonb_typeof(xl->'grades') = 'array' then xl->'grades' else '[]'::jsonb end) g where g->>'key' in ('r0','r1','r2','v');
    pen := least(15, public._hist_n(xl->'rush') * 5);
    if coalesce((p_val->>'whole')::boolean, false) then xs2 := 0; xt2 := 0; lk := 0; ln := 0; ls := 0; pen := 0; end if;
    ln := least(ln, 4);
    pf := case when xt2 + pr = 0 then 0 else ((xs2 + pr + (xt2 + po - xs2 - pr - lk) * 0.4) / (xt2 + po) * 100) * 0.7 + (ls + (4 - ln) * (70 + 30 * pr::numeric / po)) / 4 * 0.3 - pen end;
    -- the Deep Dive on paper can raise his grade, never lower it
    if dr is not null and dn > 0 then
      pf := greatest(pf, case when pf = 0 then 0 else ((xs2 + pr + dr + (xt2 + po + dn - xs2 - pr - dr - lk) * 0.4) / (xt2 + po + dn) * 100) * 0.7 + (ls + (4 - ln) * (70 + 30 * pr::numeric / po) + 3 * (70 + 30 * dr::numeric / dn)) / 7 * 0.3 - pen end); end if;
    xl := (xl - 'final') || jsonb_build_object('paper', jsonb_build_object('right',pr,'of',po,'day',to_char(loc,'YYYY-MM-DD'),
      'was', jsonb_strip_nulls(jsonb_build_object('test',xl->'test','tparts',xl->'tparts')), 'last', st->'lastDone'));
    if dr is not null then xl := jsonb_set(jsonb_set(xl, '{paper,dright}', to_jsonb(dr)), '{paper,dof}', to_jsonb(dn)); end if;
    if pn >= 61 then -- a checkpoint is a plain percent: the ones he answered on the laptop and the ones on paper
      if not coalesce((p_val->>'whole')::boolean, false) and jsonb_typeof(xl#>'{a,tst,p}') = 'object' then
        select pr + count(*) filter (where value = '0'::jsonb), po + count(*) into pr, po from jsonb_each(xl#>'{a,tst,p}'); end if;
      pf := pr::numeric / po * 100;
      xl := xl || jsonb_build_object('test', round(pf), 'tparts', jsonb_build_array(pr,po)); end if;
    xl := xl || jsonb_build_object('final', greatest(0, least(100, round(pf))));
    st := jsonb_set(st, array['lessons',pn::text], xl, true);
    st := jsonb_set(jsonb_set(st, '{done}', coalesce(st->'done','[]'::jsonb) || to_jsonb(pn)), '{lastDone}', to_jsonb(pn));
    st := jsonb_set(st, '{finishedOn}', to_jsonb(to_char(loc,'YYYY-MM-DD')));
    update public.hist_students set state = st, live = live || '{"status":"off"}'::jsonb, updated_at = now() where student_id = p_student;
    delete from public.hist_sessions where student_id = p_student; -- so an open laptop can't save old work over this
    insert into public.hist_tlog(grade, who, kind, detail) values (p_grade, r, 'paper', nm||' did '||public._hist_ln(pn)||' on paper: '||pr||' of '||po);
    return json_build_object('ok',true,'final',xl->'final');
  elsif p_action = 'paper_undo' then -- the score was put in for the wrong boy: the lesson opens again where he left off, and nothing else changes
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    begin pn := (p_val->>'lesson')::int; exception when others then pn := null; end;
    select state into st from public.hist_students where student_id = p_student and grade = p_grade and not demo;
    xl := st->'lessons'->(pn::text)->'paper';
    if xl is null or not coalesce(st->'done','[]'::jsonb) @> to_jsonb(pn) then
      return json_build_object('ok',false,'error','paper','message','There is no paper score to undo for that lesson.'); end if;
    if st->'lessons'->(pn::text) ? 'step' then
      st := jsonb_set(st, array['lessons',pn::text], ((st->'lessons'->(pn::text)) - 'paper' - 'final' - 'test' - 'tparts') || coalesce(xl->'was','{}'::jsonb));
    else st := st #- array['lessons',pn::text]; end if;
    st := jsonb_set(st, '{done}', (select coalesce(jsonb_agg(x),'[]'::jsonb) from jsonb_array_elements(st->'done') x where x <> to_jsonb(pn)));
    if st->'lastDone' = to_jsonb(pn) then
      st := st - 'lastDone' - 'finishedOn';
      if jsonb_typeof(xl->'last') = 'number' then st := jsonb_set(st, '{lastDone}', xl->'last'); end if;
    end if;
    st := jsonb_set(st, '{back}', to_jsonb(pn));
    update public.hist_students set state = st, live = live || '{"status":"off"}'::jsonb, updated_at = now() where student_id = p_student;
    delete from public.hist_sessions where student_id = p_student; -- so an open laptop can't put it back
    insert into public.hist_tlog(grade, who, kind, detail) values (p_grade, r, 'paper', 'Took back the paper score for '||nm||' on '||public._hist_ln(pn));
    return json_build_object('ok',true);
  elsif p_action = 'move' then -- the principal puts a boy on any lesson. Nothing he earned is taken away, and a lesson he is moved past gets no grade.
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    begin pn := (p_val->>'to')::int; exception when others then pn := null; end;
    select state into st from public.hist_students where student_id = p_student and grade = p_grade and not demo;
    po := array_position(array[1,2,3,4,61,5,6,7,36,62,8,9,10,63,11,12,13,64,14,15,37,38,65,16,17,18,66,19,20,21,67,22,23,39,68,24,25,26,69,27,28,29,70,30,31,32,71,33,34,35,72]::int[], pn);
    if st is null or po is null then return json_build_object('ok',false,'error','move','message','Pick a lesson first.'); end if;
    st := jsonb_build_object('profile',jsonb_build_object('pts',0,'dives',0)) || st;
    st := jsonb_set(st, '{lessons}', case when jsonb_typeof(st->'lessons') = 'object' then st->'lessons' else '{}'::jsonb end);
    st := jsonb_set(st, '{done}', case when jsonb_typeof(st->'done') = 'array' then st->'done' else '[]'::jsonb end);
    -- every lesson before this one counts as behind him
    for pr in select x from unnest((array[1,2,3,4,61,5,6,7,36,62,8,9,10,63,11,12,13,64,14,15,37,38,65,16,17,18,66,19,20,21,67,22,23,39,68,24,25,26,69,27,28,29,70,30,31,32,71,33,34,35,72]::int[])[1:po-1]) x loop
      if not (st->'done') @> to_jsonb(pr) then
        st := jsonb_set(st, '{done}', (st->'done') || to_jsonb(pr));
        xl := case when jsonb_typeof(st->'lessons'->(pr::text)) = 'object' then st->'lessons'->(pr::text) else '{}'::jsonb end || jsonb_build_object('moved',to_char(loc,'YYYY-MM-DD'));
        -- he did most of it: his grade comes from the work he finished, by the same rule as finalOf() in index.html. What he never reached is not counted.
        xt2 := public._hist_n(xl->'tot');
        if pr < 61 and xt2 >= 20 and jsonb_typeof(xl->'final') is distinct from 'number' then
          xs2 := (public._hist_n(xl->'ft') + (xt2 - public._hist_n(xl->'ft')) * 0.4) / xt2 * 100;
          select xs2 * 0.7 + avg(case when jsonb_typeof(g->'p') = 'number' then (g->>'p')::numeric when g->>'bad' = 'true' then 50 when g->>'g' = 'A' then 100 when g->>'g' = 'B' then 85 else 70 end) * 0.3 into xt2
            from jsonb_array_elements(case when jsonb_typeof(xl->'grades') = 'array' then xl->'grades' else '[]'::jsonb end) g where g->>'key' <> 'test';
          xl := xl || jsonb_build_object('final', greatest(0, least(100, round(coalesce(xt2, xs2) - least(15, public._hist_n(xl->'rush') * 5)))));
        end if;
        st := jsonb_set(st, array['lessons',pr::text], xl, true);
      end if;
    end loop;
    -- a later lesson he was only moved past, never did, is open to him again
    for pr in select key::int from jsonb_each(st->'lessons') where key ~ '^[0-9]+$' and key::int <> pn and jsonb_typeof(value) = 'object' and value ? 'moved'
        and array_position(array[1,2,3,4,61,5,6,7,36,62,8,9,10,63,11,12,13,64,14,15,37,38,65,16,17,18,66,19,20,21,67,22,23,39,68,24,25,26,69,27,28,29,70,30,31,32,71,33,34,35,72]::int[], key::int) > po loop
      st := jsonb_set(st, '{done}', (select coalesce(jsonb_agg(x),'[]'::jsonb) from jsonb_array_elements(st->'done') x where x <> to_jsonb(pr)));
      if st->'lessons'->(pr::text) ? 'step' then st := st #- array['lessons',pr::text,'moved'] #- array['lessons',pr::text,'final']; else st := st #- array['lessons',pr::text]; end if;
    end loop;
    -- the lesson he goes to: where he left off if he never finished it himself, or from the start if he did
    xl := case when jsonb_typeof(st->'lessons'->(pn::text)) = 'object' then st->'lessons'->(pn::text) else '{}'::jsonb end;
    if xl ? 'step' and (xl ? 'paper' or xl ? 'moved' or not (st->'done') @> to_jsonb(pn)) then
      st := jsonb_set(st, array['lessons',pn::text], case when xl ? 'paper' then (xl - 'paper' - 'moved' - 'final' - 'test' - 'tparts') || coalesce(xl->'paper'->'was','{}'::jsonb) else xl - 'moved' - 'final' end);
    else st := st #- array['lessons',pn::text]; end if;
    st := jsonb_set(st, '{done}', (select coalesce(jsonb_agg(x),'[]'::jsonb) from jsonb_array_elements(st->'done') x where x <> to_jsonb(pn)));
    st := jsonb_set(st - 'lastDone' - 'finishedOn' - 'startedOn' - 'diveOpen', '{back}', to_jsonb(pn));
    update public.hist_students set state = st, live = live || '{"status":"off"}'::jsonb, updated_at = now() where student_id = p_student;
    delete from public.hist_sessions where student_id = p_student; -- so an open laptop can't put it back
    insert into public.hist_tlog(grade, who, kind, detail) values (p_grade, r, 'paper', 'Put '||nm||' on '||public._hist_ln(pn));
    return json_build_object('ok',true);
  end if;
  if p_action = 'att_set' then
    begin xd := (p_val->>'day')::date; exception when others then xd := null; end;
    if xd is null or xd > loc::date or not exists (select 1 from public.hist_students where student_id = p_student and grade = p_grade and not demo) then return json_build_object('ok',false,'error','att'); end if;
    if p_val ? 'arrive' then
      if coalesce(p_val->>'arrive','') not in ('on','late_e','late_u','absent') then return json_build_object('ok',false,'error','att'); end if;
      insert into public.hist_att(student_id, day, arrive, by_who, at) values (p_student, xd, p_val->>'arrive', r, now())
        on conflict (student_id, day) do update set arrive = excluded.arrive, by_who = r, at = now(),
          left_early = case when excluded.arrive = 'absent' then false else public.hist_att.left_early end, left_at = case when excluded.arrive = 'absent' then null else public.hist_att.left_at end;
      d := case p_val->>'arrive' when 'on' then 'on time' when 'late_e' then 'late, excused' when 'late_u' then 'late, unexcused' else 'absent' end;
    else
      if coalesce((p_val->>'left')::boolean, false) then
        if not exists (select 1 from public.hist_att where student_id = p_student and day = xd and arrive <> 'absent') then return json_build_object('ok',false,'error','att_first'); end if;
        update public.hist_att set left_early = true, left_at = case when xd = loc::date then now() end, by_who = r, at = now() where student_id = p_student and day = xd; d := 'left early';
      else update public.hist_att set left_early = false, left_at = null, by_who = r, at = now() where student_id = p_student and day = xd; d := 'did not leave early'; end if;
    end if;
    d := 'Attendance for '||nm||', '||to_char(xd,'FMDy, FMMon FMDD')||': '||d;
  elsif p_action = 'memo' then
    if nm is null or length(trim(coalesce(p_val->>'text',''))) < 2 then return json_build_object('ok',false,'error','memo'); end if;
    insert into public.hist_memo(student_id, body) values (p_student, left(trim(p_val->>'text'),1000));
    d := 'Sent you a memo about '||nm;
  elsif p_action = 'text' then -- a message to the principal's phone
    msg := trim(regexp_replace(coalesce(p_val->>'text',''), '\s+', ' ', 'g'));
    if length(msg) < 2 or length(msg) > 280 then return json_build_object('ok',false,'error','text','message','Write a text of up to 280 letters.'); end if;
    res := public._hist_text_state(r);
    if not (res->>'on')::boolean or not (res->>'live')::boolean then return json_build_object('ok',false,'error','text','message','This is not working right now, so nothing was sent. Please call the principal or the office.'); end if;
    perform pg_advisory_xact_lock(74201);
    if (select count(*) from public.hist_texts where who = 'teacher' and at > now() - interval '1 hour') >= 10
       or (select count(*) from public.hist_texts where who = 'teacher' and at > now() - interval '24 hours') >= 25 then
      return json_build_object('ok',false,'error','text','message','That is a lot of texts for now, so this one was not sent. Please call the principal or the office.'); end if;
    if exists (select 1 from public.hist_texts where who = r and body = msg and at > now() - interval '1 minute') then return json_build_object('ok',false,'error','text','message','You just sent that same text.'); end if;
    insert into public.hist_texts(grade, who, body) values (p_grade, r, msg);
    d := 'Sent to your phone: "'||msg||'"'; msg := null;
  elsif p_action in ('text_to','text_test') then -- turning it on or off, a new code, and a test. Principal only.
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if p_action = 'text_to' then
      if coalesce(p_val->>'on','') = 'yes' then
        -- the code works like a password: whoever has it can read the messages. So it is long and random.
        select 'ydt-'||string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', get_byte(extensions.gen_random_bytes(1),0) % 31 + 1, 1)||case when g in (4,8) then '-' else '' end, '' order by g)
          into nm from generate_series(1,12) g;
        insert into public.hist_settings(key, val) values ('text_to', jsonb_build_object('topic', nm)) on conflict (key) do update set val = excluded.val;
        d := 'Principal turned on messages to his phone (new code)';
      else delete from public.hist_settings where key = 'text_to';
        update public.hist_texts set status = 'failed', info = 'This was turned off.', done_at = now() where status = 'wait'; d := 'Principal turned off messages to his phone';
      end if;
    else
      if not (public._hist_text_state(r)->>'on')::boolean then return json_build_object('ok',false,'error','text','message','The server has to be set up first.'); end if;
      insert into public.hist_texts(grade, who, body) values (p_grade, r, 'Test from the American History dashboard. It works.'); d := 'Principal sent himself a test message';
    end if;
  elsif p_action = 'leave_rules' then -- the 2-minute lock for leaving the lesson, on or off for one grade. Principal only.
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if p_grade is null or p_grade not in ('7','8') then return json_build_object('ok',false,'error','grade'); end if;
    insert into public.hist_settings(key, val) values ('leave_rules', jsonb_build_object(p_grade, coalesce((p_val->>'on')::boolean, false)))
      on conflict (key) do update set val = public.hist_settings.val || excluded.val;
    if not coalesce((p_val->>'on')::boolean, false) then update public.hist_leave l set until = null from public.hist_students x where x.student_id = l.student_id and x.grade = p_grade and l.day = loc::date; end if;
    d := case when coalesce((p_val->>'on')::boolean, false) then 'Turned on' else 'Turned off' end||' the 2-minute lock for leaving the lesson ('||p_grade||'th grade)';
  elsif p_action = 'up' then
    update public.hist_students set inbox = inbox || '{"fb":"up"}'::jsonb where student_id = p_student; d := 'Good work: '||nm;
  elsif p_action = 'nudge' then
    update public.hist_students set inbox = inbox || '{"fb":"nudge"}'::jsonb where student_id = p_student; d := 'Get back to work: '||nm;
  elsif p_action = 'nudge_idle' then
    update public.hist_students set inbox = inbox || '{"fb":"nudge"}'::jsonb
     where grade = p_grade and last_seen > now() - interval '30 seconds' and coalesce(live->>'status','') in ('idle','away');
    d := 'Get back to work: every idle boy';
  elsif p_action = 'msg' then
    update public.hist_students set inbox = inbox || jsonb_build_object('msg', left(p_val->>'text',200), 'msgid', extract(epoch from now())::bigint)
     where student_id = p_student; d := 'Message to '||nm||': "'||left(p_val->>'text',200)||'"';
  elsif p_action = 'lock' then
    update public.hist_students set locked = true where student_id = p_student;
    update public.hist_extra set rush_until = null where student_id = p_student; d := 'Locked '||nm||'''s screen';
  elsif p_action = 'unlock' then
    update public.hist_students set locked = false where student_id = p_student;
    update public.hist_extra set rush_until = null where student_id = p_student; d := 'Unlocked '||nm||'''s screen';
  elsif p_action = 'pass' then -- the teacher or principal moves him on from the screen he is on. His computer grades what he did, then goes to the next one.
    begin pn := (p_val->>'lesson')::int; po := (p_val->>'step')::int; exception when others then pn := null; end;
    if nm is null or pn is null or po is null or coalesce(p_val->>'why','') not in ('stuck','miss') then return json_build_object('ok',false,'error','pass'); end if;
    update public.hist_students set inbox = inbox || jsonb_build_object('pass', jsonb_build_object('id', gen_random_uuid(), 'lesson', pn, 'step', po, 'why', p_val->>'why'))
     where student_id = p_student and grade = p_grade;
    d := 'Moved '||nm||' to the next screen from '||public._hist_ln(pn)||', '||left(coalesce(p_val->>'label','his screen'),80)||case p_val->>'why' when 'stuck' then ' (what was left is not counted)' else ' (what was left counts as missed)' end;
  elsif p_action = 'unstick' then
    update public.hist_students set inbox = inbox || '{"unstick":true}'::jsonb where student_id = p_student; d := 'Unlocked '||nm||' after three tries';
  elsif p_action = 'track' then
    -- groups are automatic. Only the principal can fix a boy's group, or set him back to automatic.
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if coalesce(p_val->>'track','') not in ('auto','core','boost','ch','r56') then return json_build_object('ok',false,'error','track'); end if;
    insert into public.hist_extra(student_id, grp) values (p_student, nullif(p_val->>'track','auto'))
      on conflict (student_id) do update set grp = excluded.grp, auto_key = null;
    if p_val->>'track' = 'auto' then d := 'Set '||nm||'''s group back to automatic';
    else update public.hist_students set track = case p_val->>'track' when 'r56' then 'boost' else p_val->>'track' end where student_id = p_student;
      d := 'Fixed '||nm||'''s group: '||case p_val->>'track' when 'ch' then 'Advanced' when 'boost' then 'Support' when 'r56' then 'grade 5-6 reading, with extra support' else 'Average' end; end if;
  elsif p_action = 'emails' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if nm is null or jsonb_typeof(p_val->'emails') is distinct from 'array' or jsonb_array_length(p_val->'emails') > 2
       or exists (select 1 from jsonb_array_elements_text(p_val->'emails') m where m !~ '^[^@\s,;?&]+@[^@\s,;?&]+\.[^@\s,;?&]+$' or length(m) > 120) then
      return json_build_object('ok',false,'error','email'); end if;
    insert into public.hist_extra(student_id, emails) values (p_student, p_val->'emails') on conflict (student_id) do update set emails = excluded.emails;
    d := 'Saved the parent email for '||nm;
  elsif p_action = 'report' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    d := 'Opened an email to '||nm||'''s parents ('||left(coalesce(p_val->>'kind',''),30)||')';
  elsif p_action = 'suggest' then
    d := 'Asked you to send '||nm||'''s parents a report';
  elsif p_action = 'grade' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if; -- the program grades; only the principal can change a grade
    if p_val->>'g' not in ('A','B','C') then return json_build_object('ok',false,'error','grade'); end if;
    update public.hist_students set overrides = overrides || jsonb_build_object((p_val->>'lesson')||':'||(p_val->>'key'), p_val->>'g')
     where student_id = p_student;
    update public.hist_students set state = public._hist_regrade(state, overrides) where student_id = p_student;
    d := 'Changed '||nm||'''s grade on '||coalesce(p_val->>'label',p_val->>'key')||' ('||public._hist_ln((p_val->>'lesson')::int)||') to '||(p_val->>'g');
  elsif p_action in ('freeze','unfreeze','open','close','extend','lesson','study_on','study_off') then
    select val into cl from public.hist_settings where key = 'class';
    if p_action = 'freeze' then cl := jsonb_set(cl, array[p_grade,'freeze'], 'true'); d := 'Froze all screens';
    elsif p_action = 'unfreeze' then cl := jsonb_set(cl, array[p_grade,'freeze'], 'false'); d := 'Unfroze all screens';
    elsif p_action = 'open' then
      cl := jsonb_set(cl, array[p_grade,'open_until'], to_jsonb(now() + interval '45 minutes'));
      cl := jsonb_set(jsonb_set(cl, array[p_grade,'closed_until'], 'null'), array[p_grade,'opened_at'], to_jsonb(now())); d := 'Opened the class';
    elsif p_action = 'close' then
      -- locked for the rest of today, or until a planned class later today
      select min((loc::date + (x->>'start')::time) at time zone 'America/Detroit') into xt
        from jsonb_array_elements(public.hist_class(p_grade)->'extra') x where x->>'date' = to_char(loc,'YYYY-MM-DD') and x->>'start' > to_char(loc,'HH24:MI');
      cl := jsonb_set(cl, array[p_grade,'closed_until'], to_jsonb(coalesce(xt, ((loc::date + 1)::timestamp) at time zone 'America/Detroit')));
      cl := jsonb_set(cl, array[p_grade,'open_until'], 'null'); d := case when xt is null then 'Locked the class for the rest of today' else 'Locked the class until the next planned class today' end;
    elsif p_action = 'extend' then
      cl := jsonb_set(cl, array[p_grade,'open_until'], to_jsonb(coalesce((public.hist_class(p_grade)->>'until')::timestamptz, now()) + interval '10 minutes'));
      d := 'Added 10 minutes';
    elsif p_action = 'study_on' then
      -- the boys study the lessons they have finished. The class opens if it was locked, and stays open until the session ends.
      begin pn := (p_val->>'min')::int; exception when others then pn := null; end;
      if pn is null or pn < 5 or pn > 120 or (p_val ? 'les' and jsonb_typeof(p_val->'les') not in ('array','null')) or length(coalesce(p_val->>'les','')) > 400 then return json_build_object('ok',false,'error','study'); end if;
      xl := public.hist_class(p_grade); xt := now() + make_interval(mins => pn);
      if not (xl->>'open')::boolean then
        cl := jsonb_set(jsonb_set(cl, array[p_grade,'closed_until'], 'null'), array[p_grade,'opened_at'], to_jsonb(now()));
        cl := jsonb_set(cl, array[p_grade,'open_until'], to_jsonb(xt));
      elsif (xl->>'until') is null or (xl->>'until')::timestamptz < xt then cl := jsonb_set(cl, array[p_grade,'open_until'], to_jsonb(xt)); end if;
      cl := jsonb_set(cl, array[p_grade,'study'], jsonb_build_object('until', xt, 'les', coalesce(p_val->'les','null'::jsonb), 'opened', not (xl->>'open')::boolean));
      d := 'Started a study session for '||pn||' minutes';
    elsif p_action = 'study_off' then
      if coalesce((cl#>>array[p_grade,'study','opened'])::boolean, false) then cl := jsonb_set(cl, array[p_grade,'open_until'], 'null'); end if; -- it was only open for studying
      cl := jsonb_set(cl, array[p_grade,'study'], 'null'); d := 'Ended the study session';
    else
      if (p_val->>'lesson')::int < 0 or (p_val->>'lesson')::int > 79 then return json_build_object('ok',false,'error','lesson'); end if;
      if (p_val->>'lesson')::int = 0 then cl := jsonb_set(cl, array[p_grade,'auto'], 'true'); d := 'Set lessons to automatic';
      else
        cl := jsonb_set(jsonb_set(cl, array[p_grade,'lesson'], to_jsonb((p_val->>'lesson')::int)), array[p_grade,'auto'], 'false');
        d := 'Set the class to stop at '||public._hist_ln((p_val->>'lesson')::int);
      end if;
    end if;
    update public.hist_settings set val = cl where key = 'class';
    -- boys who are away right now: the class they left now ends earlier or later
    xl := public.hist_class(p_grade);
    update public.hist_leave l set ends_at = case when (xl->>'open')::boolean then coalesce((xl->>'until')::timestamptz, l.ends_at) else now() end
      from public.hist_students x where x.student_id = l.student_id and x.grade = p_grade and l.day = loc::date and l.ends_at > now();
  elsif p_action = 'schedule' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if p_grade is null or p_grade not in ('7','8') then return json_build_object('ok',false,'error','grade'); end if;
    if coalesce(p_val->>'start','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or coalesce(p_val->>'end','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or p_val->>'end' <= p_val->>'start'
       or jsonb_typeof(p_val->'days') is distinct from 'array' or not (p_val->'days') <@ '[1,2,3,4,5,6,7]'::jsonb or jsonb_array_length(p_val->'days') = 0 then
      return json_build_object('ok',false,'error','schedule','message','Check the days and times. The end time has to be after the start time.'); end if;
    update public.hist_settings set val = jsonb_set(val, array[p_grade], jsonb_build_object('days', p_val->'days', 'start', p_val->>'start', 'end', p_val->>'end'))
     where key = 'schedule';
    d := 'Principal set the schedule';
  elsif p_action in ('extra_add','extra_del') then
    -- the principal plans a class ahead of time for one date (or takes it off). The regular schedule doesn't change.
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if p_grade is null or p_grade not in ('7','8') then return json_build_object('ok',false,'error','grade'); end if;
    begin
      xd := (p_val->>'date')::date; xs := (p_val->>'start')::time; xn := (p_val->>'end')::time;
    exception when others then xd := null; end;
    if xd is null or xs is null or xn is null then return json_build_object('ok',false,'error','extra','message','Pick a date, a start time and an end time.'); end if;
    xl := public.hist_class(p_grade)->'extra'; -- only the ones that are not over
    if p_action = 'extra_add' then
      if xn <= xs then return json_build_object('ok',false,'error','extra','message','The end time has to be after the start time. Check AM and PM.'); end if;
      if xd + xn <= loc then return json_build_object('ok',false,'error','extra','message','That time has already passed.'); end if;
      if xd > loc::date + 366 then return json_build_object('ok',false,'error','extra','message','Pick a date within the next year.'); end if;
      if exists (select 1 from jsonb_array_elements(xl) x where (x->>'date')::date = xd and (x->>'start')::time < xn and (x->>'end')::time > xs) then
        return json_build_object('ok',false,'error','extra','message','There is already a planned class at that time.'); end if;
      xl := xl || jsonb_build_object('date', to_char(xd,'YYYY-MM-DD'), 'start', to_char(xs,'HH24:MI'), 'end', to_char(xn,'HH24:MI'));
      -- if today's class was locked for the rest of the day, the lock ends when this one starts
      select val into cl from public.hist_settings where key = 'class';
      xt := (xd + xs) at time zone 'America/Detroit';
      if (cl->p_grade->>'closed_until') is not null and (cl->p_grade->>'closed_until')::timestamptz > xt then
        update public.hist_settings set val = jsonb_set(cl, array[p_grade,'closed_until'], to_jsonb(xt)) where key = 'class'; end if;
      d := 'Planned an extra class: ';
    else
      select coalesce(jsonb_agg(x),'[]'::jsonb) into xl from jsonb_array_elements(xl) x
       where not ((x->>'date')::date = xd and (x->>'start')::time = xs and (x->>'end')::time = xn);
      d := 'Took off the extra class: ';
    end if;
    insert into public.hist_settings(key, val) values ('extra', jsonb_build_object(p_grade, xl))
      on conflict (key) do update set val = public.hist_settings.val || excluded.val;
    d := d||p_grade||'th grade, '||to_char(xd,'FMDy, FMMon FMDD')||', '||to_char(xd+xs,'FMHH12:MI AM')||' to '||to_char(xd+xn,'FMHH12:MI AM');
  elsif p_action = 'teacher_pw' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if length(coalesce(p_val->>'pw','')) < 6 then return json_build_object('ok',false,'error','short'); end if;
    insert into public.hist_settings(key, val) values ('teacher_pw', jsonb_build_object('hash', crypt(p_val->>'pw', gen_salt('bf'))))
      on conflict (key) do update set val = excluded.val;
    d := 'Principal set the teacher password';
  elsif p_action = 'teacher_user' then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    nm := lower(trim(coalesce(p_val->>'user','')));
    if nm !~ '^[a-z0-9]{3,30}$' then return json_build_object('ok',false,'error','username'); end if;
    if exists (select 1 from public.portal_students where lower(username) = nm) then return json_build_object('ok',false,'error','taken'); end if;
    insert into public.hist_settings(key, val) values ('teacher_user', jsonb_build_object('user', nm))
      on conflict (key) do update set val = excluded.val;
    d := 'Principal set the teacher username to '||nm;
  elsif p_action in ('add_boy','remove_boy') then
    if r <> 'principal' then return json_build_object('ok',false,'error','principal'); end if;
    if p_action = 'add_boy' then res := public._hist_roster_add(p_grade, p_val);
    else res := public._hist_roster_remove(p_student); end if;
    if not (res->>'ok')::boolean then return res::json; end if;
    d := res->>'log'; msg := res->>'message';
  else
    return json_build_object('ok',false,'error','action');
  end if;
  insert into public.hist_tlog(grade, who, kind, detail) values (p_grade, r, p_action, d);
  return json_build_object('ok',true,'message',msg);
end $$;

-- Principal: add a boy to a grade's class list. A new boy gets a portal account with his username and 4-digit code.
-- A boy already on the portal keeps his code. A boy who was taken out comes back with all his saved work.
create or replace function public._hist_roster_add(g text, v jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare nm text := regexp_replace(trim(coalesce(v->>'name','')), '\s+', ' ', 'g');
        u text := lower(trim(coalesce(v->>'username',''))); pin text := trim(coalesce(v->>'pin',''));
        sid text; made boolean := false; back boolean := false; un text; ex text;
begin
  if g is null or g not in ('7','8') then return jsonb_build_object('ok',false,'error','roster','message','Pick 7th or 8th grade.'); end if;
  if nm = '' then return jsonb_build_object('ok',false,'error','roster','message','Type the boy''s full name.'); end if;
  if u <> '' and u !~ '^[a-z0-9]{3,30}$' then return jsonb_build_object('ok',false,'error','roster','message','A username can only have letters and numbers (3 or more).'); end if;
  if pin <> '' and pin !~ '^[0-9]{4}$' then return jsonb_build_object('ok',false,'error','roster','message','The code must be exactly 4 numbers.'); end if;
  select id::text into sid from public.portal_students where public.hist_norm(name) = public.hist_norm(nm) limit 1;
  if sid is not null then
    select grade into ex from public.hist_students where student_id = sid;
    select name into nm from public.portal_students where id::text = sid;
    if ex is not null then return jsonb_build_object('ok',false,'error','roster','message',nm||' is already in American History ('||ex||'th grade).'); end if;
  end if;
  if u <> '' and exists (select 1 from public.portal_students where lower(username) = u and (sid is null or id::text <> sid)) then
    return jsonb_build_object('ok',false,'error','roster','message','Another boy already has the username '||u||'.'); end if;
  if sid is not null and exists (select 1 from public.hist_students_off where student_id = sid) then
    insert into public.hist_students
      select (jsonb_populate_record(null::public.hist_students, to_jsonb(o) || jsonb_build_object('grade', g, 'locked', false))).*
        from public.hist_students_off o where o.student_id = sid;
    delete from public.hist_students_off where student_id = sid;
    back := true;
  elsif sid is not null then
    insert into public.hist_students(student_id, grade) values (sid, g);
  else
    if u = '' then return jsonb_build_object('ok',false,'error','roster','message','Type a username for '||nm||'.'); end if;
    if pin = '' then return jsonb_build_object('ok',false,'error','roster','message','Type a 4-number code for '||nm||'.'); end if;
    insert into public.portal_students(id, name, pin_hash, fails) values (gen_random_uuid(), nm, crypt(pin, gen_salt('bf')), 0)
      returning id::text into sid;
    insert into public.hist_students(student_id, grade) values (sid, g);
    insert into public.hist_codes(student_id, code) values (sid, pin)
      on conflict (student_id) do update set code = excluded.code, updated_at = now();
    made := true;
  end if;
  if u <> '' then update public.portal_students set username = u where id::text = sid and username is null; end if;
  select username into un from public.portal_students where id::text = sid;
  -- the American History button on his portal page (skipped quietly where the portal has no program list)
  begin
    execute 'update public.portal_students set programs = array(select distinct x from unnest(coalesce(programs, ''{}''::uuid[])
       || coalesce((select array_agg(id) from public.portal_programs where url ilike ''%/history/%''), ''{}''::uuid[])) x) where id::text = $1' using sid;
  exception when others then null;
  end;
  return jsonb_build_object('ok',true,
    'log', case when back then 'Added '||nm||' back to the '||g||'th grade (saved work kept)' else 'Added '||nm||' to the '||g||'th grade' end,
    'message', case
      when made then nm||' is added to '||g||'th grade. He signs in with the username '||un||' and the code '||pin||'.'
      when back then nm||' is back in '||g||'th grade with all his saved work. He signs in with '||coalesce('the username '||un,'his name')||' and his same code.'
      else nm||' is added to '||g||'th grade. He was already on the portal, so he signs in with '||coalesce('the username '||un,'his name')||' and his same code.' end);
end $$;

-- Principal: take a boy out of American History. His saved work is kept, and he stays on the portal for other programs.
create or replace function public._hist_roster_remove(sid text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare nm text;
begin
  if sid is null or not exists (select 1 from public.hist_students where student_id = sid and not demo) then
    return jsonb_build_object('ok',false,'error','roster','message','He isn''t on the class list.'); end if;
  select name into nm from public.portal_students where id::text = sid;
  delete from public.hist_students_off where student_id = sid;
  insert into public.hist_students_off
    select (jsonb_populate_record(null::public.hist_students_off, to_jsonb(h) || jsonb_build_object('removed_at', now()))).*
      from public.hist_students h where h.student_id = sid;
  delete from public.hist_students where student_id = sid;
  delete from public.hist_sessions where student_id = sid;
  begin
    execute 'update public.portal_students set programs = array(select x from unnest(coalesce(programs, ''{}''::uuid[])) x
       where not (x = any(coalesce((select array_agg(id) from public.portal_programs where url ilike ''%/history/%''), ''{}''::uuid[])))) where id::text = $1' using sid;
  exception when others then null;
  end;
  return jsonb_build_object('ok',true,'log','Took '||coalesce(nm,'a boy')||' out of American History (saved work kept)',
    'message',coalesce(nm,'He')||' is taken out of American History. His saved work is kept. To bring him back, add him by name.');
end $$;
revoke all on function public._hist_roster_add(text,jsonb), public._hist_roster_remove(text) from public, anon, authenticated;

grant execute on function public.hist_login(text,text) to anon, authenticated;
grant execute on function public.hist_resume(uuid) to anon, authenticated;
grant execute on function public.hist_save(uuid,jsonb,jsonb) to anon, authenticated;
grant execute on function public.hist_poll(uuid,jsonb) to anon, authenticated;
grant execute on function public.hist_signout(uuid) to anon, authenticated;
grant execute on function public.hist_t_data(text,text) to anon, authenticated;
grant execute on function public.hist_t_student(text,text) to anon, authenticated;
grant execute on function public.hist_t_act(text,text,text,text,jsonb) to anon, authenticated;
grant execute on function public.hist_t_codes(text,text) to anon, authenticated;
revoke all on function public.hist_class(text) from anon, authenticated;
revoke all on function public._hist_sid(uuid) from anon, authenticated;
revoke all on function public.hist_role(text) from anon, authenticated;
revoke all on function public._hist_teacher_login(text,text) from public, anon, authenticated;

-- American History button on the portal (only if there isn't one)
do $$ begin
  if not exists (select 1 from public.portal_programs where url ilike '%/history/%') then
    insert into public.portal_programs(id, name, url, icon, sort)
      values (gen_random_uuid(), 'American History', 'https://ydtschool.github.io/PORTAL/history/', '🏛️',
              coalesce((select max(sort) from public.portal_programs), 0) + 1);
  end if;
end $$;

-- Teacher's Edition: writes its use to the log the principal sees
create or replace function public.hist_t_te(p_pass text, p_grade text, p_detail text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.hist_role(p_pass);
begin
  if r is null then return json_build_object('ok',false,'error','pass'); end if;
  insert into public.hist_tlog(grade, who, kind, detail)
    values (case when p_grade in ('7','8') then p_grade else null end, r, 'te', 'Teacher''s Edition: '||left(coalesce(p_detail,''),200));
  return json_build_object('ok',true);
end $$;
grant execute on function public.hist_t_te(text,text,text) to anon, authenticated;

select 'American History is set up' as result;
-- END OF PART 2 --

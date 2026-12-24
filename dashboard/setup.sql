-- PRINCIPAL DASHBOARD: setup for the SCHOOL Supabase project (version 1.2: Folio 5 added; 1.1: Lock & Launch saves under "workshop", so that activity is labeled Lock & Launch).
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run again.
-- Adds read-only functions that start with dash_. They read every program's saved data; they change nothing.
-- Only the portal's teacher password opens it.
-- Run investor-academy/dashboard-log.sql first (it creates ia2_log), and folio5/setup.sql (it creates the f5_ tables).

set search_path = public, extensions;

create table if not exists public.dash_settings(
  id int primary key default 1 check (id = 1),
  hub_key text not null default encode(gen_random_bytes(18), 'hex'));   -- lets the dashboard read the Learning Hub project too
insert into public.dash_settings(id) values (1) on conflict (id) do nothing;
alter table public.dash_settings enable row level security;
revoke all on public.dash_settings from anon, authenticated;

-- a number from a json value, or null if it isn't one
create or replace function public._dash_num(v jsonb) returns numeric language sql immutable as
$$ select case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric end $$;
create or replace function public._dash_count(v jsonb) returns int language sql immutable as $$
  select case jsonb_typeof(v) when 'array' then jsonb_array_length(v)
    when 'object' then (select count(*)::int from jsonb_object_keys(v)) end $$;

-- every moment a student did something, from every program: (program, student, time, what happened or null)
create or replace function public._dash_activity(p_since timestamptz)
returns table(program text, student text, at timestamptz, what text)
language sql stable security definer set search_path = public, extensions as $$
  select 'Portal', l.student_name, l.at, 'signed in to the portal' from portal_log l where l.at >= p_since
  union all
  select case e.program when 'workshop' then 'Lock & Launch' when 'lockandlaunch' then 'Lock & Launch' else e.program end,
         coalesce(s.display_name, s.username), e.at,
         case e.kind when 'login' then 'signed in' when 'logout' then 'signed out' when 'levelup' then 'leveled up'
           when 'lesson' then 'did a lesson' when 'race' then 'raced' when 'buy' then 'bought something'
           when 'reward_start' then 'started a reward game' when 'complete' then 'finished the day''s plan'
           when 'guessing' then 'seemed to be guessing' when 'move_break' then 'took a movement break'
           when 'placed' then 'took the placement test' when 'rival' then 'faced a rival' when 'round' then null
           when 'item' then null when 'retry' then null when 'streak_bonus' then null when 'reward_end' then null
           when 'session_start' then null else e.kind end
  from sp.events e left join sp.students s on s.id = e.student_id where e.at >= p_since
  union all
  select case x.program when 'workshop' then 'Lock & Launch' when 'lockandlaunch' then 'Lock & Launch' else x.program end,
         coalesce(s.display_name, s.username), x.last_seen, null
  from sp.sessions x left join sp.students s on s.id = x.student_id where x.last_seen >= p_since
  union all
  select 'Folio', st.display_name, x.signed_in_at, 'signed in' from ela_sessions x join ela_students st on st.id = x.student_id where x.signed_in_at >= p_since
  union all
  select 'Folio', st.display_name, x.last_seen_at, null from ela_sessions x join ela_students st on st.id = x.student_id where x.last_seen_at >= p_since
  union all
  select 'Folio 5', st.display_name, x.signed_in_at, 'signed in' from f5_sessions x join f5_students st on st.id = x.student_id where x.signed_in_at >= p_since
  union all
  select 'Folio 5', st.display_name, x.last_seen_at, null from f5_sessions x join f5_students st on st.id = x.student_id where x.last_seen_at >= p_since
  union all
  select 'Folio', st.display_name, r.completed_at, 'finished lesson ' || r.lesson_num || coalesce(' (score ' || r.score || ')', '')
  from ela_results r join ela_students st on st.id = r.student_id where r.completed_at >= p_since
  union all
  select 'Folio 5', st.display_name, r.completed_at, 'finished lesson ' || r.lesson_num || coalesce(' (score ' || r.score || ')', '')
  from f5_results r join f5_students st on st.id = r.student_id where r.completed_at >= p_since
  union all
  select 'Investor Academy', coalesce(i.display_name, i.username), g.at, g.what from ia2_log g join ia2_students i on i.username = g.username where g.at >= p_since
  union all
  select 'Passage West', k.student_name, k.at,
    case k.event when 'in' then 'signed in' when 'out' then 'signed out' when 'level' then 'finished a level' || coalesce(' (' || k.detail || ')','')
      when 'retry' then null else k.event end from kirsten_log k where k.at >= p_since
  union all
  select 'Winter', k.student_name, k.at,
    case k.event when 'in' then 'signed in' when 'out' then 'signed out' when 'level' then 'finished a level' || coalesce(' (' || k.detail || ')','') else k.event end
  from winter_log k where k.at >= p_since
  union all
  select 'Schoolhouse', k.student_name, k.at,
    case k.event when 'in' then 'signed in' when 'out' then 'signed out' when 'level' then 'finished a level' || coalesce(' (' || k.detail || ')','')
      when 'retry' then null else k.event end from schoolhouse_log k where k.at >= p_since
  union all
  select 'Barn Raising Days', k.student_name, k.at,
    case k.event when 'in' then 'signed in' when 'out' then 'signed out' when 'level' then 'finished a level' || coalesce(' (' || k.detail || ')','')
      when 'retry' then null when 'teacher' then null else k.event end from birthday_log k where k.at >= p_since
  union all
  select 'Compound', ps.name, f.at, case when f.event in ('jump') then null else f.event || coalesce(': ' || left(f.detail, 80), '') end
  from finance_log f left join portal_students ps on ps.id::text = f.student_id where f.at >= p_since
  union all
  select 'Compound', ps.name, x.last_seen, null from finance_sessions x left join portal_students ps on ps.id::text = x.student_id where x.last_seen >= p_since
  union all
  select 'Mastermind', ps.name, g.at, g.event || coalesce(': ' || left(g.detail, 80), '')
  from gizmo_log g left join portal_students ps on ps.id::text = g.student_id where g.at >= p_since
  union all
  select 'Mastermind', ps.name, x.last_seen, null from gizmo_sessions x left join portal_students ps on ps.id::text = x.student_id where x.last_seen >= p_since
  union all
  select 'Margin', ps.name, m.at, m.event || coalesce(': ' || left(m.detail, 80), '')
  from margin_log m left join portal_students ps on ps.id::text = m.student_id where m.at >= p_since
  union all
  select 'Margin', ps.name, x.last_seen, null from margin_sessions x left join portal_students ps on ps.id::text = x.student_id where x.last_seen >= p_since
  union all
  select 'Apex Racer', ps.name, sl.at,
    case when sl.event in ('lap','solve','coinrun','shift','pit') then null else sl.event || coalesce(': ' || left(sl.detail, 80), '') end
  from stage_log sl left join portal_students ps on ps.id::text = sl.student_id where sl.at >= p_since
  union all
  select 'Apex Racer', ps.name, x.last_seen, null from stage_sessions x left join portal_students ps on ps.id::text = x.student_id where x.last_seen >= p_since
  union all
  select 'Sketchbook Math', coalesce(sb.data->>'name', sb.username), x.last_seen, null
  from sketchbook_sessions x join sketchbook_students sb on sb.student_id = x.student_id where x.last_seen >= p_since
  union all
  select 'Sketchbook Math', coalesce(sb.data->>'name', sb.username), sb.updated_at, null from sketchbook_students sb where sb.updated_at >= p_since
  union all
  select 'Math Studio', m.name, to_timestamp(d.first/1000.0), 'started working' from ms_days d join ms_students m using (username)
    where d.first is not null and to_timestamp(d.first/1000.0) >= p_since
  union all
  select 'Math Studio', m.name, to_timestamp(d.last/1000.0), null from ms_days d join ms_students m using (username)
    where d.last is not null and to_timestamp(d.last/1000.0) >= p_since
  union all
  select 'Math Studio', m.name, x.last_seen, null from ms_sessions x join ms_students m using (username) where x.last_seen >= p_since
$$;

-- where each student is in each program right now
create or replace function public._dash_progress()
returns table(program text, student text, progress text, updated timestamptz)
language sql stable security definer set search_path = public, extensions as $$
  select case p.program when 'workshop' then 'Lock & Launch' when 'lockandlaunch' then 'Lock & Launch' else p.program end,
    coalesce(s.display_name, s.username), coalesce(_dash_num(p.data->'xp')::int || ' XP', ''), p.updated_at
  from sp.progress p left join sp.students s on s.id = p.student_id
  union all
  select 'Folio', display_name, 'Lesson ' || current_lesson || ' of 120 · ' || coalesce(total_score,0) || ' points', null from ela_students
  union all
  select 'Folio 5', display_name, 'Lesson ' || current_lesson || ' of 96 · ' || coalesce(total_score,0) || ' points', null from f5_students
  union all
  select 'Investor Academy', coalesce(display_name, username),
    concat_ws(' · ', _dash_num(data->'xp')::int || ' XP', 'portfolio $' || to_char(_dash_num(data->'lastValue'), 'FM999,999,990')), updated_at from ia2_students
  union all
  select 'Passage West', ps.name, 'Level ' || k.level, k.updated_at from kirsten_progress k left join portal_students ps on ps.id = k.student_id
  union all
  select 'Winter', ps.name, 'Level ' || k.level, k.updated_at from winter_progress k left join portal_students ps on ps.id = k.student_id
  union all
  select 'Schoolhouse', ps.name, 'Level ' || k.level, k.updated_at from schoolhouse_progress k left join portal_students ps on ps.id = k.student_id
  union all
  select 'Barn Raising Days', ps.name, 'Level ' || least(k.level + 1, 22), k.updated_at from birthday_progress k left join portal_students ps on ps.id = k.student_id
  union all
  select 'Compound', ps.name, concat_ws(' · ', _dash_count(f.state->'done') || ' lessons done', _dash_num(f.state->'xp')::int || ' XP'), f.updated_at
  from finance_progress f left join portal_students ps on ps.id::text = f.student_id
  union all
  select 'Mastermind', ps.name, concat_ws(' · ', _dash_count(g.state->'done') || ' done', _dash_num(g.state->'points')::int || ' points'), g.updated_at
  from gizmo_progress g left join portal_students ps on ps.id::text = g.student_id
  union all
  select 'Margin', ps.name, concat_ws(' · ', 'Week ' || _dash_num(m.state->'week')::int, 'profit $' || to_char(_dash_num(m.state->'totalProfit'), 'FM999,999,990')), m.updated_at
  from margin_progress m left join portal_students ps on ps.id::text = m.student_id
  union all
  select 'Apex Racer', ps.name, concat_ws(' · ', 'Level ' || _dash_num(a.state->'level')::int, _dash_num(a.state->'xp')::int || ' XP'), a.updated_at
  from stage_progress a left join portal_students ps on ps.id::text = a.student_id
  union all
  select 'Sketchbook Math', coalesce(data->>'name', username), 'Unit ' || (coalesce(_dash_num(data->'unit'),0)::int + 1), updated_at from sketchbook_students
  union all
  select 'Math Studio', name, 'Level ' || least(coalesce((progress->>'lv')::int,0) + 1, 100) || ' of 100 · ' ||
    least(coalesce((progress->>'lv')::int,0)/5, 20) || ' of 20 skills mastered', to_timestamp(last_active/1000.0) from ms_students
$$;

-- the one function the dashboard page calls
create or replace function public.dash_overview(p_pass text, p_days int default 14) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  tz text := 'America/Detroit';
  today date := (now() at time zone 'America/Detroit')::date;
  since timestamptz := ((today - greatest(1, least(p_days, 60)) + 1)::timestamp at time zone 'America/Detroit');
  res jsonb;
begin
  if not public._portal_is_admin(coalesce(p_pass, '')) then
    return jsonb_build_object('ok', false, 'error', 'That is not the teacher password.');
  end if;

  with act as (
    select a.program, a.student, a.at, a.what, (a.at at time zone tz)::date as day
    from public._dash_activity(since) a where a.student is not null
  ),
  -- time spent: add up the gaps between a student's actions, counting gaps of up to 10 minutes
  gaps as (
    select program, student, day,
      extract(epoch from at - lag(at) over (partition by program, student, day order by at)) as g
    from act
  ),
  mins as (
    select program, student, day, round(sum(case when g <= 600 then g else 0 end) / 60.0)::int as m
    from gaps group by program, student, day
  ),
  exact as (   -- programs that measure time themselves
    select 'Math Studio'::text as program, m.name as student, d.day, round(d.sec/60.0)::int as m
      from public.ms_days d join public.ms_students m using (username) where d.day > today - p_days
    union all
    select case x.program when 'workshop' then 'Lock & Launch' when 'lockandlaunch' then 'Lock & Launch' else x.program end,
      coalesce(s.display_name, s.username), (x.started_at at time zone tz)::date,
      round(sum(coalesce(public._dash_num(x.summary->'activeSec'), extract(epoch from x.last_seen - x.started_at)))/60.0)::int
      from sp.sessions x left join sp.students s on s.id = x.student_id where x.started_at >= since
      group by 1, 2, 3
  ),
  daymins as (
    select coalesce(e.program, g.program) as program, coalesce(e.student, g.student) as student,
      coalesce(e.day, g.day) as day, coalesce(e.m, g.m, 0) as m
    from mins g full join exact e on e.program = g.program and e.student = g.student and e.day = g.day
  ),
  last_at as (select program, student, max(at) as last from act group by 1, 2),
  prog as (select * from public._dash_progress() where student is not null),
  rows as (
    select coalesce(p.program, l.program) as program, coalesce(p.student, l.student) as student,
      p.progress, greatest(l.last, p.updated) as last
    from prog p full join last_at l on l.program = p.program and l.student = p.student
  )
  select jsonb_build_object(
    'ok', true,
    'now', now(),
    'today', today,
    'hubKey', (select hub_key from public.dash_settings where id = 1),
    'programs', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'url', url, 'icon', icon) order by sort), '[]'::jsonb) from public.portal_programs),
    'rows', (select coalesce(jsonb_agg(jsonb_build_object(
        'program', r.program, 'student', r.student, 'progress', r.progress, 'last', r.last,
        'online', r.last > now() - interval '3 minutes',
        'today', coalesce((select m from daymins d where d.program = r.program and d.student = r.student and d.day = today), 0),
        'week', coalesce((select sum(m) from daymins d where d.program = r.program and d.student = r.student and d.day > today - 7), 0),
        'days', (select jsonb_agg(coalesce((select m from daymins d where d.program = r.program and d.student = r.student and d.day = g::date), 0) order by g)
                 from generate_series(today - p_days + 1, today, interval '1 day') g)
      ) order by r.last desc nulls last), '[]'::jsonb) from rows r),
    'feed', (select coalesce(jsonb_agg(jsonb_build_object('program', program, 'student', student, 'at', at, 'what', what) order by at desc), '[]'::jsonb)
             from (select * from act where what is not null order by at desc limit 200) f)
  ) into res;
  return res;
end $$;

revoke all on function public.dash_overview(text, int) from public;
revoke all on function public._dash_activity(timestamptz) from public;
revoke all on function public._dash_progress() from public;
grant execute on function public.dash_overview(text, int) to anon, authenticated;

-- Copy this value: it goes into the Learning Hub project's dashboard setup (hub-setup.sql).
select hub_key as dash_hub_key from public.dash_settings where id = 1;

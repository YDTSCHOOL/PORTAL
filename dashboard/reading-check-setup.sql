-- Lock & Launch "reading check" for the School Dashboard.
-- Run this once in Supabase (project SCHOOL): SQL Editor > New query > paste > Run.
-- It only ADDS three new functions. It does not change any table or any existing function.
-- For each student, per day: questions answered, % right on the first try,
-- average seconds per question, quick guesses, and the Grand Prix starting spot they qualified for.

create or replace function public._dash_ll_json(t text) returns jsonb
language plpgsql immutable as $$
begin
  return t::jsonb;
exception when others then
  return '{}'::jsonb;
end $$;

create or replace function public._dash_ll_num(x jsonb) returns numeric
language sql immutable as $$
  select case jsonb_typeof(x)
    when 'number' then (x #>> '{}')::numeric
    when 'boolean' then case when (x #>> '{}') = 'true' then 1 else 0 end
    when 'string' then case when (x #>> '{}') ~ '^-?[0-9]+(\.[0-9]+)?$' then (x #>> '{}')::numeric end
  end
$$;

create or replace function public.dash_ll_reading(p_pass text, p_days int default 14) returns jsonb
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

  with raw as (
    select coalesce(s.display_name, s.username) as student, (e.at at time zone tz)::date as day, e.kind,
           coalesce(to_jsonb(e)->'data', to_jsonb(e)->'d', to_jsonb(e)->'payload', to_jsonb(e)->'details', '{}'::jsonb) as d0
    from sp.events e left join sp.students s on s.id = e.student_id
    where e.at >= since and e.program = 'lockandlaunch' and e.kind in ('item', 'reward_start')
  ),
  ev as (
    select student, day, kind,
           case when jsonb_typeof(d0) = 'string' then public._dash_ll_json(d0 #>> '{}') else d0 end as d
    from raw where student is not null
  ),
  items as (
    select student, day,
           case when public._dash_ll_num(d->'ok') = 1 then 1 else 0 end as ok,
           least(public._dash_ll_num(d->'t'), 120) as t,
           case when public._dash_ll_num(d->'q') = 1 then 1 else 0 end as q
    from ev where kind = 'item' and coalesce(d->>'k', '') <> 'placement'
  ),
  daily as (
    select student, day, count(*) as n, sum(ok) as c, round(avg(t))::int as sec, sum(q) as quick
    from items group by 1, 2
  ),
  races as (
    select student, day, round(avg(public._dash_ll_num(d->'grid')), 1) as grid,
           max(public._dash_ll_num(d->'field')) as field, count(*) as races
    from ev where kind = 'reward_start' and d ? 'grid' group by 1, 2
  ),
  days as (
    select coalesce(d.student, r.student) as student, coalesce(d.day, r.day) as day,
           coalesce(d.n, 0) as n, coalesce(d.c, 0) as c, d.sec, coalesce(d.quick, 0) as quick,
           r.grid, r.field, coalesce(r.races, 0) as races
    from daily d full join races r on r.student = d.student and r.day = d.day
  )
  select jsonb_build_object('ok', true, 'today', today, 'rows', coalesce(jsonb_agg(x order by x.student), '[]'::jsonb))
  into res
  from (
    select student, jsonb_agg(jsonb_build_object('day', day, 'n', n, 'c', c, 'sec', sec, 'quick', quick,
                                                 'grid', grid, 'field', field, 'races', races) order by day) as days
    from days group by student
  ) x;
  return res;
end $$;

revoke all on function public.dash_ll_reading(text, int) from public;
grant execute on function public.dash_ll_reading(text, int) to anon, authenticated;

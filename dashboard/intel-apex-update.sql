-- Run once in Supabase (SCHOOL project). Replaces one read-only report function. Changes no student records.
-- Apex Karts math evidence for one student, read from stage_log by portal student ID.
-- Each solve is returned as [time, skill, level, how, bonus, level_up]; how is solo1 (own, first try),
-- solo2 (own, second try), part (finished it after Ezra started it with him), team (with Ezra's help)
-- or miss (shown the answer, no credit). Older rows say "level N"; since Dec 23, 2026 the game writes
-- "step N of 6" (steps 1-2 are the easy ones at level 1, steps 3-6 are levels 1-4).
create or replace function public.intel_apex(p_student text, p_days int default 365) returns json
language plpgsql stable security definer set search_path = resource_private, public as $$
declare since timestamptz := now() - make_interval(days => least(greatest(coalesce(p_days, 365), 1), 1000));
begin
  perform resource_private.guard();
  if not resource_private.student_ok(p_student) then return json_build_object('ok', false, 'error', 'student'); end if;
  return json_build_object('ok', true,
   'solves', (select coalesce(json_agg(json_build_array(at, m[1], coalesce((m[2])::int, greatest((m[3])::int - 2, 1)),
                case when m[4] like 'on his own, first try%' then 'solo1' when m[4] like 'on his own, second try%' then 'solo2'
                     when m[4] like 'finished it after Ezra%' then 'part'
                     when m[4] like 'missed it%' then 'miss' when m[4] like 'with Ezra%' then 'team' end,
                bonus, fresh) order by at), '[]'::json)
     from (select at, bonus, d3 like 'level-up problem, %' as fresh,
                  regexp_match(regexp_replace(d3, '^level-up problem, ', ''), '^(.+), (?:level (\d+)|step (\d+) of 6(?: \(a step up\))?): (.*)$') as m
             from (select at,
                     case when detail like 'PRO BONUS (he chose a harder one): %' then 'pro'
                          when detail like 'BONUS JOB (he chose extra math): %' then 'bonus' end as bonus,
                     case when detail like 'PRO BONUS (he chose a harder one): %' then substr(detail, 36)
                          when detail like 'BONUS JOB (he chose extra math): %' then substr(detail, 34)
                          else detail end as d3
                     from public.stage_log where student_id = p_student and event = 'solve' and at >= since
                     order by at desc limit 20000) a) b
     where m is not null),
   'days', (select coalesce(json_agg(json_build_object('day', day, 'minutes', round(mins), 'races', races, 'guesses', guesses,
                'lessons', lessons, 'picks', picks) order by day), '[]'::json)
     from (select (at at time zone 'America/Detroit')::date as day,
                  sum(case when gap <= 600 then gap else 0 end) / 60.0 as mins,
                  count(*) filter (where event = 'shift') as races,
                  count(*) filter (where event = 'guess') as guesses,
                  count(*) filter (where event in ('lesson','khan','notes')) as lessons,
                  count(*) filter (where event = 'pickmath') as picks
             from (select at, event, extract(epoch from at - lag(at) over (order by at)) as gap
                     from public.stage_log where student_id = p_student and at >= since) g
            group by 1) d));
end $$;


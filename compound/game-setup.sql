-- COMPOUND 4.3 add-on: rewards, daily "did he work today?" emails, days off.
-- Run this whole file once in Supabase (SQL Editor > New query > paste > Run), in the SCHOOL project.
-- Safe to run more than once. It only adds what is new; it does not touch anyone's progress.
-- Compound works without it, but until it is run: rewards he redeems only show in the Activity log,
-- there is no daily email, and the "Rewards & alerts" tab in the Teacher view can't save.

alter table public.finance_settings add column if not exists game jsonb not null default '{}'::jsonb;
alter table public.finance_settings add column if not exists last_alert text;

create table if not exists public.finance_rewards(
  id bigserial primary key,
  student_id text not null,
  item text not null,
  cost int not null default 0,
  at timestamptz not null default now(),
  given_at timestamptz);
alter table public.finance_rewards enable row level security;

-- Settings for the student page now include the game settings (reward list, days off, school days).
create or replace function public.finance_get_settings() returns json
language plpgsql security definer set search_path = public as $$
declare cfg record;
begin
  select * into cfg from public.finance_settings where id = 1;
  return json_build_object('ok',true,'lock_on',cfg.lock_on,'close_time',cfg.close_time,'open_time',cfg.open_time,
    'now_min', extract(hour from (now() at time zone cfg.tz))::int*60 + extract(minute from (now() at time zone cfg.tz))::int,
    'closed', public._finance_is_closed(),
    'game', coalesce(cfg.game,'{}'::jsonb) - 'alert_key');
end $$;

-- The student spends tokens on a real reward. The teacher gets an email and sees it in the Teacher view.
create or replace function public.finance_redeem(p_token uuid, p_item text, p_cost int) returns json
language plpgsql security definer set search_path = public as $$
declare sid text; nm text; rid bigint; sent boolean; cnt int;
begin
  select student_id into sid from public.finance_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  select count(*) into cnt from public.finance_rewards where student_id = sid and at > now() - interval '24 hours';
  if cnt >= 5 then return json_build_object('ok',false,'error','limit'); end if;
  select name into nm from public.portal_students where id::text = sid;
  insert into public.finance_rewards(student_id, item, cost) values (sid, left(p_item,200), greatest(0,p_cost)) returning id into rid;
  insert into public.finance_log(student_id, event, detail) values (sid, 'reward', 'Redeemed: ' || left(p_item,200) || ' (' || p_cost || ' tokens)');
  sent := public._finance_send_email('Compound: ' || coalesce(nm,'your student') || ' earned a reward',
    coalesce(nm,'Your student') || ' spent ' || p_cost || ' tokens on: ' || p_item || E'\n\n'
    || 'Please give it to him, then click "Mark given" in the Compound Teacher view (Rewards & alerts tab).' || E'\n'
    || 'Tokens are earned by finishing lesson days, daily challenges, streaks and the weekly League.');
  return json_build_object('ok',true,'id',rid,'emailed',sent);
end $$;

create or replace function public.finance_my_rewards(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare sid text;
begin
  select student_id into sid from public.finance_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  return json_build_object('ok',true,'rewards',(select coalesce(json_agg(r order by r.at desc),'[]'::json) from (
    select id, item, cost, at, given_at from public.finance_rewards where student_id = sid order by at desc limit 20) r));
end $$;

create or replace function public.finance_admin_rewards(p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,
    'rewards',(select coalesce(json_agg(r order by r.at desc),'[]'::json) from (
      select f.id, s.name, f.item, f.cost, f.at, f.given_at from public.finance_rewards f
      left join public.portal_students s on s.id::text = f.student_id order by f.at desc limit 60) r),
    'game',(select coalesce(game,'{}'::jsonb) from public.finance_settings where id = 1));
end $$;

create or replace function public.finance_admin_reward_given(p_pass text, p_id bigint) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid text; it text;
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  update public.finance_rewards set given_at = now() where id = p_id and given_at is null returning student_id, item into sid, it;
  if sid is not null then insert into public.finance_log(student_id, event, detail) values (sid, 'teacher', 'Reward given: ' || it); end if;
  return json_build_object('ok',true);
end $$;

-- Reward list, days off, school days and the daily email, all from the Teacher view.
create or replace function public.finance_admin_set_game(p_pass text, p_game jsonb) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  if jsonb_typeof(p_game) <> 'object' then return json_build_object('ok',false,'error','bad'); end if;
  update public.finance_settings set game = coalesce(game,'{}'::jsonb) || p_game, updated_at = now() where id = 1;
  return json_build_object('ok',true);
end $$;

-- The daily check. Runs every 15 minutes (see the bottom of this file) and does nothing until the alert time
-- on a school day. Then, once a day, it emails the teacher about any student who has not finished a lesson day.
-- p_force = true sends it now, whatever the time (used by "Send a test alert now").
create or replace function public.finance_daily_check(p_force boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare cfg record; g jsonb; lt timestamp; d text; dow int; amode text; r record;
        n int; m int; signed boolean; lastd text; missed int; dd date; body text := ''; flagged int := 0; okc int := 0; msgline text; sent boolean;
        wkmin int; chd int;
begin
  select * into cfg from public.finance_settings where id = 1;
  g := coalesce(cfg.game,'{}'::jsonb);
  lt := now() at time zone cfg.tz; d := to_char(lt,'YYYY-MM-DD'); dow := extract(dow from lt)::int;
  amode := coalesce(g->>'alert_mode','missed');
  if not p_force then
    if coalesce((g->>'alert_on')::boolean, true) = false then return 'alerts off'; end if;
    if not (coalesce(g->'school_days','[1,2,3,4]'::jsonb) @> to_jsonb(dow)) then return 'not a school day'; end if;
    if coalesce(g->'days_off','[]'::jsonb) @> to_jsonb(d) then return 'day off'; end if;
    if to_char(lt,'HH24:MI') < coalesce(g->>'alert_time','15:20') then return 'too early'; end if;
    if cfg.last_alert = d then return 'already sent'; end if;
    update public.finance_settings set last_alert = d where id = 1;
  end if;
  for r in select p.student_id, p.state, s.name from public.finance_progress p
           join public.portal_students s on s.id::text = p.student_id
           where p.updated_at > now() - interval '30 days' order by s.name loop
    n := coalesce((r.state->'act'->d->>'n')::int, 0);
    m := coalesce((r.state->'act'->d->>'m')::int, 0) / 60;
    signed := exists(select 1 from public.finance_log l where l.student_id = r.student_id and l.event = 'sign in'
                     and l.at >= (date_trunc('day', lt) at time zone cfg.tz));
    select max(k) into lastd from jsonb_each(coalesce(r.state->'act','{}'::jsonb)) e(k,v) where coalesce((v->>'n')::int,0) > 0;
    -- school days missed in a row before today
    missed := 0; dd := (lt::date) - 1;
    while dd > (lt::date) - 30 loop
      exit when lastd is not null and to_char(dd,'YYYY-MM-DD') <= lastd;
      if (coalesce(g->'school_days','[1,2,3,4]'::jsonb) @> to_jsonb(extract(dow from dd)::int))
         and not (coalesce(g->'days_off','[]'::jsonb) @> to_jsonb(to_char(dd,'YYYY-MM-DD'))) then missed := missed + 1; end if;
      dd := dd - 1;
    end loop;
    select coalesce(sum(coalesce((v->>'m')::int,0)),0)/60 into wkmin from jsonb_each(coalesce(r.state->'act','{}'::jsonb)) e(k,v)
      where k >= to_char(lt::date - extract(dow from lt)::int,'YYYY-MM-DD');
    chd := case when r.state->'g'->'ch'->>'d' = d then jsonb_array_length(coalesce(r.state->'g'->'ch'->'done','[]'::jsonb)) else 0 end;
    if n = 0 then
      flagged := flagged + 1;
      msgline := '!! ' || r.name || ': did NOT finish a lesson day today. '
        || case when signed then 'He signed in (' || m || ' active minutes) but did not finish.' else 'He did not sign in.' end
        || case when missed > 0 then ' Also missed the ' || missed || ' school day' || case when missed > 1 then 's' else '' end || ' before today.' else '' end
        || E'\n   Last finished a lesson day: ' || coalesce(lastd,'never') || '. Active minutes this week: ' || wkmin || '.';
      body := body || msgline || E'\n\n';
    else
      okc := okc + 1;
      if amode = 'daily' or p_force then
        body := body || 'OK ' || r.name || ': finished ' || n || ' lesson day' || case when n > 1 then 's' else '' end || ' today, '
          || m || ' active minutes, ' || chd || ' of 3 daily challenges. Streak: ' || coalesce(r.state->'g'->'st'->>'n','0') || ' days. Tokens: '
          || coalesce(r.state->'g'->>'tok','0') || '.' || E'\n\n';
      end if;
    end if;
  end loop;
  if body = '' then return 'nothing to send'; end if;
  sent := public._finance_send_email(
    case when flagged > 0 then 'Compound: ' || flagged || ' student' || case when flagged > 1 then 's' else '' end || ' did not work today'
         else 'Compound: daily report, everyone worked today' end,
    'Compound daily check, ' || to_char(lt,'Dy Mon DD') || E'\n\n' || body
    || 'Open the Teacher view in Compound for details. To change when this email comes, or to mark a day off, use the Rewards & alerts tab.');
  return case when sent then 'sent' else 'not sent (check email settings)' end;
end $$;

create or replace function public.finance_admin_test_alert(p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,'result',public.finance_daily_check(true),
    'cron', exists(select 1 from pg_extension where extname = 'pg_cron'));
end $$;

grant execute on function public.finance_get_settings() to anon, authenticated;
grant execute on function public.finance_redeem(uuid,text,int) to anon, authenticated;
grant execute on function public.finance_my_rewards(uuid) to anon, authenticated;
grant execute on function public.finance_admin_rewards(text) to anon, authenticated;
grant execute on function public.finance_admin_reward_given(text,bigint) to anon, authenticated;
grant execute on function public.finance_admin_set_game(text,jsonb) to anon, authenticated;
grant execute on function public.finance_admin_test_alert(text) to anon, authenticated;
revoke execute on function public.finance_daily_check(boolean) from public, anon, authenticated;

-- Schedule the daily check every 15 minutes. Needs pg_cron (free on Supabase).
-- If you see a notice about pg_cron: Database > Extensions > search "pg_cron" > turn it on, then run this file again.
do $$ begin create extension if not exists pg_cron; exception when others then raise notice 'Turn on pg_cron under Database > Extensions, then run this file again'; end $$;
do $$ begin
  perform cron.unschedule('compound-daily-check');
exception when others then null; end $$;
do $$ begin
  perform cron.schedule('compound-daily-check', '*/15 * * * *', 'select public.finance_daily_check(false)');
exception when others then raise notice 'Could not schedule the daily check. Turn on pg_cron, then run this file again.'; end $$;

-- INVESTOR ACADEMY → PRINCIPAL DASHBOARD activity log (Dec 2026). Safe to run again.
-- Records a heartbeat (at most once a minute) every time Investor Academy saves,
-- so the dashboard shows when the student signed in and how long he worked.
create table if not exists public.ia2_log(
  id bigserial primary key,
  username text not null,
  at timestamptz not null default now(),
  what text);
create index if not exists ia2_log_user_at on public.ia2_log(username, at desc);
alter table public.ia2_log enable row level security;
revoke all on public.ia2_log from anon, authenticated;

create or replace function public.ia2_save(u text, p text, d jsonb) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare r ia2_students; c jsonb; last_at timestamptz;
begin
  select * into r from ia2_students where username=lower(trim(u)) and pin=p for update;
  if r.username is null then raise exception 'bad login'; end if;
  c := r.teacher_cmds;
  update ia2_students set data=d, teacher_cmds='[]'::jsonb, updated_at=now() where username=r.username;
  select max(at) into last_at from ia2_log where username=r.username;
  if last_at is null or last_at < now() - interval '1 minute' then
    insert into ia2_log(username, what) values (r.username,
      case when last_at is null or last_at < now() - interval '30 minutes' then 'signed in' end);
  end if;
  return jsonb_build_object('ok', true, 'cmds', c);
end $function$;

-- dashboard: read Investor Academy activity from the log
do $do$ declare d text; begin
  d := pg_get_functiondef('public._dash_activity(timestamptz)'::regprocedure);
  if position('ia2_log' in d) = 0 then
    d := replace(d,
      $x$select 'Investor Academy', coalesce(i.display_name, i.username), i.updated_at, null from ia2_students i where i.updated_at >= p_since$x$,
      $x$select 'Investor Academy', coalesce(i.display_name, i.username), g.at, g.what from ia2_log g join ia2_students i on i.username = g.username where g.at >= p_since$x$);
    if position('ia2_log' in d) = 0 then raise exception 'dashboard line not found'; end if;
    execute d;
  end if;
end $do$;

select 'done' as result;

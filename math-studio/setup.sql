-- MATH STUDIO: setup for the SCHOOL Supabase project (version 1.0).
-- Replaces the old Netlify save service. Paste this whole file into Supabase > SQL Editor > New query,
-- then press Run. Safe to run again. Adds tables and functions that start with ms_. Changes nothing else.
-- Students sign in with their Math Studio name + PIN (as before). The teacher page uses the portal's teacher password.

set search_path = public, extensions;

create table if not exists public.ms_students(
  username text primary key,
  name text not null,
  pin_hash text,
  fails int not null default 0,
  locked_until timestamptz,
  progress jsonb not null default '{"v":1,"lv":0,"ab":{},"mastery":{},"coins":0,"stars":{},"design":{}}'::jsonb,
  skills jsonb not null default '{}'::jsonb,          -- {"0":[questions, right first try], ...}
  created bigint not null default (extract(epoch from now())*1000)::bigint,
  last_active bigint);
create table if not exists public.ms_days(
  username text not null,
  day date not null,
  sec int not null default 0,
  q int not null default 0,
  c int not null default 0,
  lv int not null default 0,
  first bigint,
  last bigint,
  primary key (username, day));
create table if not exists public.ms_events(
  id text not null,
  username text not null,
  at timestamptz not null default now(),
  primary key (username, id));
create table if not exists public.ms_sessions(
  token uuid primary key default gen_random_uuid(),
  username text not null,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now());
create table if not exists public.ms_admin_sessions(
  token uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now());
create table if not exists public.ms_config(
  id int primary key default 1 check (id = 1),
  email text,
  send_hour int not null default 16,
  weekdays_only boolean not null default false,
  enabled boolean not null default true,
  last_sent date,
  last_error text,
  cron_secret text not null default encode(gen_random_bytes(18), 'hex'));
insert into public.ms_config(id) values (1) on conflict (id) do nothing;

alter table public.ms_students enable row level security;
alter table public.ms_days enable row level security;
alter table public.ms_events enable row level security;
alter table public.ms_sessions enable row level security;
alter table public.ms_admin_sessions enable row level security;
alter table public.ms_config enable row level security;
revoke all on public.ms_students, public.ms_days, public.ms_events, public.ms_sessions,
              public.ms_admin_sessions, public.ms_config from anon, authenticated;

-- ---------- helpers ----------
create or replace function public._ms_now() returns bigint language sql stable as
$$ select (extract(epoch from clock_timestamp())*1000)::bigint $$;
create or replace function public._ms_today() returns date language sql stable as
$$ select (now() at time zone 'America/Detroit')::date $$;

create or replace function public._ms_skill_names() returns text[] language sql immutable as $$
  select array['Integers','Fractions & mixed numbers','Ratios & unit rates','Proportions & scale drawings','Percents',
    'Order of operations & expressions','Exponents & scientific notation','Square roots & cube roots',
    'One- and two-step equations','Multi-step equations','Inequalities','Slope & rate of change',
    'Linear equations: y = mx + b','Systems of equations','Functions','Angles & parallel lines',
    'Area, perimeter & circles','Volume of solids','Pythagorean theorem','Statistics & scatter plots'] $$;

create or replace function public._ms_rank(lv int) returns text language sql immutable as $$
  select case when lv >= 100 then 'Master Designer' when lv >= 90 then 'Design Director' when lv >= 75 then 'Lead Designer'
    when lv >= 60 then 'Senior Designer' when lv >= 45 then 'Designer' when lv >= 30 then 'Associate Designer'
    when lv >= 20 then 'Junior Designer' when lv >= 10 then 'Studio Assistant' else 'Design Intern' end $$;

create or replace function public._ms_where(lv int) returns text language sql immutable as $$
  select case when lv >= 100 then 'All 100 levels finished'
    else (public._ms_skill_names())[lv/5 + 1] || ': ' ||
         (array['Terms','Skill practice','Fluency','Design scenarios','Mastery check'])[lv%5 + 1] end $$;

-- totals over a set of days: {min, q, c, lv, acc}
create or replace function public._ms_sum(p_user text, p_from date, p_to date) returns jsonb language sql stable as $$
  select jsonb_build_object('min', coalesce(round(sum(sec)/60.0),0)::int, 'q', coalesce(sum(q),0)::int,
    'c', coalesce(sum(c),0)::int, 'lv', coalesce(sum(lv),0)::int,
    'acc', case when coalesce(sum(q),0) > 0 then round(100.0*sum(c)/sum(q))::int else null end)
  from public.ms_days where username = p_user and day between p_from and p_to $$;

create or replace function public._ms_summary(s public.ms_students) returns jsonb language plpgsql stable as $$
declare lv int := coalesce((s.progress->>'lv')::int, 0); t date := public._ms_today();
begin
  return jsonb_build_object('user', s.username, 'name', s.name, 'lv', lv, 'level', least(lv+1, 100),
    'rank', public._ms_rank(lv), 'coins', coalesce((s.progress->>'coins')::int, 0), 'mastered', least(lv/5, 20),
    'lastActive', s.last_active, 'created', s.created, 'where', public._ms_where(lv),
    'today', public._ms_sum(s.username, t, t), 'week', public._ms_sum(s.username, t - 6, t),
    'all', public._ms_sum(s.username, '2000-01-01', t) || jsonb_build_object('lv', lv));
end $$;

create or replace function public._ms_admin_ok(p_token text) returns boolean language plpgsql security definer
set search_path = public, extensions as $$
begin
  delete from public.ms_admin_sessions where created_at < now() - interval '12 hours';
  return exists (select 1 from public.ms_admin_sessions where token::text = coalesce(p_token,''));
end $$;

create or replace function public._ms_random_pin() returns text language sql volatile as
$$ select lpad((floor(random()*10000))::int::text, 4, '0') $$;

create or replace function public._ms_config_json() returns jsonb language sql stable as $$
  select jsonb_build_object('email', email, 'sendHour', send_hour, 'weekdaysOnly', weekdays_only,
    'enabled', enabled, 'lastSent', last_sent, 'lastError', last_error) from public.ms_config where id = 1 $$;

create or replace function public._ms_report(p_day date) returns jsonb language plpgsql stable as $$
declare s public.ms_students; t text := ''; d jsonb; w jsonb; lv int;
begin
  for s in select * from public.ms_students order by name loop
    d := public._ms_sum(s.username, p_day, p_day); w := public._ms_sum(s.username, p_day - 6, p_day);
    lv := coalesce((s.progress->>'lv')::int, 0);
    t := t || s.name || E'\n'
      || '  Today: ' || (d->>'min') || ' min, ' || (d->>'q') || ' questions'
      || coalesce(', ' || (d->>'acc') || '% right first try', '') || ', ' || (d->>'lv') || ' levels finished' || E'\n'
      || '  Last 7 days: ' || (w->>'min') || ' min, ' || (w->>'q') || ' questions, ' || (w->>'lv') || ' levels' || E'\n'
      || '  Now on: level ' || least(lv+1,100) || ' of 100 (' || public._ms_where(lv) || ')' || E'\n'
      || '  Skills mastered: ' || least(lv/5,20) || ' of 20. Rank: ' || public._ms_rank(lv) || E'\n'
      || case when (d->>'min')::int = 0 then '  She did not use Math Studio today.' || E'\n' else '' end
      || E'\n';
  end loop;
  if t = '' then t := 'No students yet.'; end if;
  return jsonb_build_object('title', 'Math Studio daily report: ' || to_char(p_day, 'FMDay, FMMonth FMDD'), 'text', t);
end $$;

-- ---------- the one function the program talks to ----------
create or replace function public.ms_api(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  act text := coalesce(p->>'action', '');
  tok text := p->>'token';
  s public.ms_students;
  u text; nm text; pin text; tk uuid;
  prog jsonb; ev jsonb; k text; v jsonb; acked jsonb := '[]'::jsonb;
  nowms bigint := public._ms_now(); today date := public._ms_today();
  dsec int; dq int := 0; dc int := 0; dlv int := 0; lv int;
begin
  -- ===== student side =====
  if act = 'signin' then
    u := lower(trim(coalesce(p->>'user',''))); pin := trim(coalesce(p->>'pin',''));
    select * into s from public.ms_students where username = u;
    if not found then return jsonb_build_object('ok',false,'error','That name was not found. Check the spelling.'); end if;
    if s.locked_until is not null and s.locked_until > now() then
      return jsonb_build_object('ok',false,'error','Too many wrong tries. Wait 5 minutes and try again.'); end if;
    if s.pin_hash is null or s.pin_hash <> crypt(pin, s.pin_hash) then
      update public.ms_students set fails = case when fails+1 >= 5 then 0 else fails+1 end,
        locked_until = case when fails+1 >= 5 then now() + interval '5 minutes' else locked_until end where username = u;
      return jsonb_build_object('ok',false,'error','That PIN is not right. Try again.');
    end if;
    update public.ms_students set fails = 0, locked_until = null where username = u;
    delete from public.ms_sessions where last_seen < now() - interval '120 days';
    insert into public.ms_sessions(username) values (u) returning token into tk;
    return jsonb_build_object('ok',true,'token',tk,'user',s.username,'name',s.name,'progress',s.progress);
  end if;

  if act in ('me','sync','signout') then
    select st.* into s from public.ms_students st join public.ms_sessions se on se.username = st.username
      where se.token::text = coalesce(tok,'');
    if not found then return jsonb_build_object('ok',false,'signedOut',true,'error','Please sign in again.'); end if;
    if act = 'signout' then
      delete from public.ms_sessions where token::text = tok;
      return jsonb_build_object('ok',true);
    end if;
    update public.ms_sessions set last_seen = now() where token::text = tok;
    if act = 'me' then return jsonb_build_object('ok',true,'name',s.name,'progress',s.progress); end if;

    -- sync: apply new events once each, then store the screen state she sent
    prog := s.progress;
    for ev in select * from jsonb_array_elements(coalesce(p->'events','[]'::jsonb)) loop
      if coalesce(ev->>'id','') = '' then continue; end if;
      acked := acked || to_jsonb(ev->>'id');
      if exists (select 1 from public.ms_events where username = s.username and id = ev->>'id') then continue; end if;
      insert into public.ms_events(id, username) values (ev->>'id', s.username);
      lv := coalesce((prog->>'lv')::int, 0);
      if ev->>'t' = 'lv' and (ev->>'lvl')::int = lv and lv < 100 then
        prog := jsonb_set(prog, '{lv}', to_jsonb(lv + 1));
        prog := jsonb_set(prog, array['stars', lv::text], coalesce(ev->'stars','0'::jsonb), true);
        prog := jsonb_set(prog, '{coins}', to_jsonb(coalesce((prog->>'coins')::int,0) + coalesce((ev->>'coins')::int,0)));
        prog := jsonb_set(prog, '{run}', 'null'::jsonb, true);
        dlv := dlv + 1;
      elsif ev->>'t' = 'ms' and ev ? 'skill' then
        k := ev->>'skill';
        prog := jsonb_set(prog, array['mastery', k], jsonb_build_object(
          'best', greatest(coalesce((prog->'mastery'->k->>'best')::numeric,0), coalesce((ev->>'score')::numeric,0)),
          'tries', coalesce((prog->'mastery'->k->>'tries')::int,0) + 1), true);
      end if;
    end loop;
    if p->'progress' ? 'ab' and jsonb_typeof(p->'progress'->'ab') = 'object' then
      prog := jsonb_set(prog, '{ab}', coalesce(prog->'ab','{}'::jsonb) || (p->'progress'->'ab'), true); end if;
    if p->'progress' ? 'design' and jsonb_typeof(p->'progress'->'design') = 'object' then
      prog := jsonb_set(prog, '{design}', p->'progress'->'design', true); end if;
    if p->'progress' ? 'run' then prog := jsonb_set(prog, '{run}', p->'progress'->'run', true); end if;
    if length(prog::text) > 200000 then return jsonb_build_object('ok',false,'error','Progress is too large to save.'); end if;

    dsec := least(greatest(coalesce((p->'delta'->>'sec')::int, 0), 0), 900);
    for k, v in select * from jsonb_each(coalesce(p->'delta'->'by','{}'::jsonb)) loop
      if jsonb_typeof(v) <> 'array' then continue; end if;
      dq := dq + coalesce((v->>0)::int,0); dc := dc + coalesce((v->>1)::int,0);
      s.skills := jsonb_set(s.skills, array[k], jsonb_build_array(
        coalesce((s.skills->k->>0)::int,0) + coalesce((v->>0)::int,0),
        coalesce((s.skills->k->>1)::int,0) + coalesce((v->>1)::int,0)), true);
    end loop;
    if dsec > 0 or dq > 0 or dlv > 0 then
      insert into public.ms_days(username, day, sec, q, c, lv, first, last)
        values (s.username, today, dsec, dq, dc, dlv, nowms, nowms)
        on conflict (username, day) do update set sec = ms_days.sec + excluded.sec, q = ms_days.q + excluded.q,
          c = ms_days.c + excluded.c, lv = ms_days.lv + excluded.lv,
          first = coalesce(ms_days.first, excluded.first), last = excluded.last;
    end if;
    update public.ms_students set progress = prog, skills = s.skills,
      last_active = case when dsec > 0 or dq > 0 or dlv > 0 then nowms else last_active end
      where username = s.username;
    return jsonb_build_object('ok',true,'acked',acked,'progress',prog);
  end if;

  -- ===== teacher side =====
  if act = 'a_status' then return jsonb_build_object('ok',true,'claimed',true); end if;
  if act in ('a_login','a_setup') then
    if not public._portal_is_admin(coalesce(p->>'password','')) then
      return jsonb_build_object('ok',false,'error','That is not the teacher password. Use the same password as the school portal''s Teacher page.'); end if;
    insert into public.ms_admin_sessions default values returning token into tk;
    return jsonb_build_object('ok',true,'token',tk);
  end if;
  if not act like 'a\_%' then return jsonb_build_object('ok',false,'error','Unknown request.'); end if;
  if not public._ms_admin_ok(tok) then return jsonb_build_object('ok',false,'signedOut',true,'error','Please sign in again.'); end if;

  if act = 'a_logout' then delete from public.ms_admin_sessions where token::text = tok; return jsonb_build_object('ok',true); end if;
  if act = 'a_students' then
    return jsonb_build_object('ok',true,'config',public._ms_config_json(),
      'students',(select coalesce(jsonb_agg(public._ms_summary(x) order by x.name),'[]'::jsonb) from public.ms_students x));
  end if;
  if act = 'a_student' then
    select * into s from public.ms_students where username = p->>'user';
    if not found then return jsonb_build_object('ok',false,'error','Student not found.'); end if;
    lv := coalesce((s.progress->>'lv')::int,0);
    return jsonb_build_object('ok',true,'student', public._ms_summary(s) || jsonb_build_object(
      'skills', (select jsonb_agg(jsonb_build_object('i', i-1, 'name', (public._ms_skill_names())[i],
          'status', case when lv >= i*5 then 'mastered' when lv/5 = i-1 then 'working' else 'locked' end,
          'done', least(5, greatest(0, lv - (i-1)*5)),
          'masteryBest', (s.progress->'mastery'->((i-1)::text)->>'best')::numeric,
          'tries', coalesce((s.progress->'mastery'->((i-1)::text)->>'tries')::int, 0),
          'q', coalesce((s.skills->((i-1)::text)->>0)::int, 0), 'c', coalesce((s.skills->((i-1)::text)->>1)::int, 0),
          'acc', case when coalesce((s.skills->((i-1)::text)->>0)::int,0) > 0
                 then round(100.0*(s.skills->((i-1)::text)->>1)::int/(s.skills->((i-1)::text)->>0)::int)::int end) order by i)
        from generate_series(1,20) i),
      'days', (select jsonb_agg(jsonb_build_object('day', g::date, 'min', coalesce(round(d.sec/60.0),0)::int,
          'q', coalesce(d.q,0), 'c', coalesce(d.c,0), 'lv', coalesce(d.lv,0), 'first', d.first, 'last', d.last) order by g desc)
        from generate_series(public._ms_today() - 29, public._ms_today(), interval '1 day') g
        left join public.ms_days d on d.username = s.username and d.day = g::date)));
  end if;
  if act = 'a_create' then
    nm := trim(coalesce(p->>'name','')); u := lower(regexp_replace(nm, '[^A-Za-z0-9]', '', 'g'));
    if u = '' then return jsonb_build_object('ok',false,'error','Type a first name.'); end if;
    if exists (select 1 from public.ms_students where username = u) then
      return jsonb_build_object('ok',false,'error','There is already a student with the sign-in name ' || u || '.'); end if;
    pin := nullif(trim(coalesce(p->>'pin','')), ''); pin := coalesce(pin, public._ms_random_pin());
    insert into public.ms_students(username, name, pin_hash) values (u, nm, crypt(pin, gen_salt('bf')));
    return jsonb_build_object('ok',true,'name',nm,'user',u,'pin',pin);
  end if;
  if act = 'a_resetPin' then
    select * into s from public.ms_students where username = p->>'user';
    if not found then return jsonb_build_object('ok',false,'error','Student not found.'); end if;
    pin := nullif(trim(coalesce(p->>'pin','')), ''); pin := coalesce(pin, public._ms_random_pin());
    update public.ms_students set pin_hash = crypt(pin, gen_salt('bf')), fails = 0, locked_until = null where username = s.username;
    delete from public.ms_sessions where username = s.username;
    return jsonb_build_object('ok',true,'name',s.name,'user',s.username,'pin',pin);
  end if;
  if act = 'a_rename' then
    update public.ms_students set name = left(trim(coalesce(p->>'name','')), 30) where username = p->>'user' and trim(coalesce(p->>'name','')) <> '';
    return jsonb_build_object('ok',found);
  end if;
  if act = 'a_resetProgress' then
    update public.ms_students set progress = default, skills = '{}'::jsonb where username = p->>'user';
    delete from public.ms_days where username = p->>'user';
    delete from public.ms_events where username = p->>'user';
    return jsonb_build_object('ok',true);
  end if;
  if act = 'a_delete' then
    delete from public.ms_students where username = p->>'user';
    delete from public.ms_days where username = p->>'user';
    delete from public.ms_events where username = p->>'user';
    delete from public.ms_sessions where username = p->>'user';
    return jsonb_build_object('ok',true);
  end if;
  if act = 'a_saveSettings' then
    update public.ms_config set email = nullif(trim(coalesce(p->>'email','')), ''),
      send_hour = least(23, greatest(0, coalesce((p->>'sendHour')::int, 16))),
      weekdays_only = coalesce((p->>'weekdaysOnly')::boolean, false), enabled = coalesce((p->>'enabled')::boolean, true)
      where id = 1;
    return jsonb_build_object('ok',true,'config',public._ms_config_json());
  end if;
  if act = 'a_preview' then return jsonb_build_object('ok',true) || public._ms_report(public._ms_today()); end if;
  if act = 'a_sendReport' then
    update public.ms_config set last_sent = null where id = 1;
    return jsonb_build_object('ok',true,'sentTo', coalesce((select email from public.ms_config where id = 1),'(no address set)'));
  end if;
  if act = 'a_changePassword' then
    return jsonb_build_object('ok',false,'error','Math Studio now uses the school portal''s teacher password. Change it on the portal''s Teacher page.'); end if;
  return jsonb_build_object('ok',false,'error','Unknown request.');
end $$;

-- ---------- used by the daily email job on GitHub (needs the secret) ----------
create or replace function public.ms_report_due(p_secret text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c public.ms_config; h int := extract(hour from now() at time zone 'America/Detroit');
  dow int := extract(isodow from now() at time zone 'America/Detroit'); t date := public._ms_today();
begin
  select * into c from public.ms_config where id = 1;
  if p_secret is null or p_secret <> c.cron_secret then return jsonb_build_object('ok',false,'error','secret'); end if;
  if not c.enabled or c.email is null or h < c.send_hour or c.last_sent = t or (c.weekdays_only and dow > 5) then
    return jsonb_build_object('ok',true,'due',false); end if;
  return jsonb_build_object('ok',true,'due',true,'to',c.email) || public._ms_report(t);
end $$;

create or replace function public.ms_report_done(p_secret text, p_error text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_secret is null or p_secret <> (select cron_secret from public.ms_config where id = 1) then
    return jsonb_build_object('ok',false); end if;
  if p_error is null then update public.ms_config set last_sent = public._ms_today(), last_error = null where id = 1;
  else update public.ms_config set last_error = left(p_error, 500) where id = 1; end if;
  return jsonb_build_object('ok',true);
end $$;

revoke all on function public.ms_api(jsonb), public.ms_report_due(text), public.ms_report_done(text,text) from public;
grant execute on function public.ms_api(jsonb) to anon, authenticated;
grant execute on function public.ms_report_due(text) to anon, authenticated;
grant execute on function public.ms_report_done(text,text) to anon, authenticated;

-- The secret for the daily email job. Copy the value shown into GitHub (see SETUP.txt).
select cron_secret as "copy this into GitHub as MS_CRON_SECRET" from public.ms_config where id = 1;

-- STUDENT INTELLIGENCE: confidential profiles for the SCHOOL Supabase project (version 1.0).
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run again.
--
-- What it does
--   * Keeps everything confidential in the resource_private schema, which the public website keys cannot read.
--   * Copies the profile already saved in resource_private.learning_profiles into the new system. The original
--     table and its rows are NOT changed or deleted; only its public access is switched off.
--   * Adds functions that start with intel_. Every one of them checks, inside the database, that the caller is
--     signed in with Supabase Auth AND is on the administrator list. Anyone else gets "not authorized".
--   * Progress notes and earlier profile versions can be added but never edited or deleted.
--   * It changes nothing in any program's tables. Apex Karts data (stage_log) is only read.
--
-- After running this file, run the one-line administrator step you were given (it adds your verified email
-- to the administrator list). That step is kept out of this public file on purpose.

set search_path = public, extensions;

create schema if not exists resource_private;
revoke all on schema resource_private from public;
revoke all on schema resource_private from anon, authenticated;

-- who may open confidential profiles (filled by the separate administrator step)
create table if not exists resource_private.intel_admins(
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  added_at timestamptz not null default now());

-- the current profile for each student, keyed by the portal's student ID (portal_students.id)
create table if not exists resource_private.student_profiles(
  student_id text primary key,
  profile jsonb not null default '{}'::jsonb,
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid);

-- every earlier version of a profile, kept automatically on each save
create table if not exists resource_private.profile_history(
  id bigserial primary key,
  student_id text not null,
  profile jsonb not null,
  version int,
  saved_at timestamptz not null default now(),
  saved_by uuid);
create index if not exists profile_history_student on resource_private.profile_history(student_id, saved_at desc);

-- dated progress notes and teacher observations (add-only)
create table if not exists resource_private.progress_notes(
  id bigserial primary key,
  student_id text not null,
  note_date date not null default current_date,
  kind text not null default 'progress' check (kind in ('progress','observation')),
  subject text,
  goal_id text,
  note text not null check (length(note) between 1 and 5000),
  created_at timestamptz not null default now(),
  created_by uuid);
create index if not exists progress_notes_student on resource_private.progress_notes(student_id, note_date desc, id desc);

-- copies of rows from the original learning_profiles table, exactly as they were saved
create table if not exists resource_private.legacy_profiles(
  source_key text primary key,
  data jsonb not null,
  student_id text,
  imported_at timestamptz not null default now(),
  linked_at timestamptz);

-- for future report cards: suggested text and the principal's edited text, kept separately; nothing is final
-- until it has been reviewed. No grading scale or template is assumed.
create table if not exists resource_private.report_drafts(
  id bigserial primary key,
  student_id text not null,
  term text not null,
  suggested jsonb not null default '{}'::jsonb,
  edited jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','reviewed')),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  unique(student_id, term));

do $$
declare t text;
begin
  foreach t in array array['intel_admins','student_profiles','profile_history','progress_notes','legacy_profiles','report_drafts'] loop
    execute format('alter table resource_private.%I enable row level security', t);
    execute format('revoke all on resource_private.%I from public, anon, authenticated', t);
  end loop;
  for t in select sequence_name from information_schema.sequences where sequence_schema = 'resource_private' loop
    execute format('revoke all on sequence resource_private.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- notes and old versions can never be changed or removed (a correction is a new note)
create or replace function resource_private._keep_forever() returns trigger language plpgsql as $$
begin raise exception 'Saved notes and earlier versions are kept permanently and cannot be changed.'; end $$;
drop trigger if exists keep_notes on resource_private.progress_notes;
create trigger keep_notes before update or delete on resource_private.progress_notes
  for each row execute function resource_private._keep_forever();
drop trigger if exists keep_history on resource_private.profile_history;
create trigger keep_history before update or delete on resource_private.profile_history
  for each row execute function resource_private._keep_forever();

-- Lock down and copy the original profile table (if it exists). Its rows stay where they are.
do $$
begin
  if to_regclass('resource_private.learning_profiles') is not null then
    execute 'alter table resource_private.learning_profiles enable row level security';
    execute 'revoke all on resource_private.learning_profiles from public, anon, authenticated';
    execute $q$insert into resource_private.legacy_profiles(source_key, data)
               select md5(to_jsonb(t)::text), to_jsonb(t) from resource_private.learning_profiles t
               on conflict (source_key) do nothing$q$;
  end if;
end $$;
-- link copies to a student only by an exact portal student ID stored in the row (never by name)
update resource_private.legacy_profiles l set student_id = ps.id::text, linked_at = now()
  from public.portal_students ps
 where l.student_id is null
   and ps.id::text in (l.data->>'student_id', l.data->>'portal_student_id', l.data->>'student_uuid', l.data->>'sid');

-- ---------------------------------------------------------------- access check
create or replace function resource_private.is_admin() returns boolean
language sql stable security definer set search_path = resource_private, public as $$
  select auth.uid() is not null and exists (
    select 1 from resource_private.intel_admins a join auth.users u on u.id = a.user_id
     where a.user_id = auth.uid() and u.email_confirmed_at is not null)
$$;
revoke all on function resource_private.is_admin() from public, anon, authenticated;

create or replace function resource_private.guard() returns void
language plpgsql stable security definer set search_path = resource_private, public as $$
begin
  if not resource_private.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
end $$;
revoke all on function resource_private.guard() from public, anon, authenticated;

create or replace function resource_private.student_ok(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.portal_students where id::text = p) $$;
revoke all on function resource_private.student_ok(text) from public, anon, authenticated;

-- only the fields the form knows about are stored
create or replace function resource_private.clean_profile(p jsonb) returns jsonb
language sql immutable as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from jsonb_each(coalesce(p, '{}'::jsonb))
   where key in ('grade','levels','background','strengths','challenges','behavioral','interests','preferences',
                 'strategies','response','independence','goals','indicators','observations')
$$;

-- ---------------------------------------------------------------- functions the dashboard calls
-- Am I the administrator? (Safe for any signed-in user; reveals nothing else.)
create or replace function public.intel_whoami() returns json
language plpgsql stable security definer set search_path = resource_private, public as $$
begin
  return json_build_object('ok', true, 'signed_in', auth.uid() is not null, 'admin', resource_private.is_admin());
end $$;

-- every portal student, with programs and a summary of his confidential profile
create or replace function public.intel_roster() returns json
language plpgsql stable security definer set search_path = resource_private, public as $$
declare out json;
begin
  perform resource_private.guard();
  select coalesce(json_agg(x order by x.name), '[]'::json) into out from (
    select ps.id::text as id, ps.name,
      coalesce((select json_agg(pp.name order by pp.sort) from public.portal_programs pp
                 where pp.id = any(coalesce(ps.programs, '{}'::uuid[]))), '[]'::json) as programs,
      exists (select 1 from public.portal_programs pp where pp.id = any(coalesce(ps.programs, '{}'::uuid[]))
                 and not (coalesce(pp.name,'') ilike '%history%' or coalesce(pp.url,'') ilike '%history%')) as resource,
      sp.version is not null as has_profile, sp.updated_at,
      coalesce(jsonb_array_length(case when jsonb_typeof(sp.profile->'goals') = 'array' then sp.profile->'goals' end), 0) as goals,
      sp.profile->>'grade' as grade,
      (select max(n.note_date) from resource_private.progress_notes n where n.student_id = ps.id::text) as last_note,
      exists (select 1 from resource_private.legacy_profiles l where l.student_id = ps.id::text) as has_original,
      exists (select 1 from public.stage_log s where s.student_id = ps.id::text and s.event = 'solve') as has_apex
    from public.portal_students ps
    left join resource_private.student_profiles sp on sp.student_id = ps.id::text) x;
  return json_build_object('ok', true, 'students', out,
    'unlinked', (select count(*) from resource_private.legacy_profiles where student_id is null));
end $$;

-- one student's complete confidential record
create or replace function public.intel_get_profile(p_student text) returns json
language plpgsql stable security definer set search_path = resource_private, public as $$
declare sp record;
begin
  perform resource_private.guard();
  if not resource_private.student_ok(p_student) then return json_build_object('ok', false, 'error', 'student'); end if;
  select * into sp from resource_private.student_profiles where student_id = p_student;
  return json_build_object('ok', true,
    'student', (select json_build_object('id', id::text, 'name', name) from public.portal_students where id::text = p_student),
    'profile', coalesce(sp.profile, '{}'::jsonb), 'version', sp.version, 'updated_at', sp.updated_at,
    'notes', (select coalesce(json_agg(json_build_object('id', id, 'date', note_date, 'kind', kind, 'subject', subject,
                'goal', goal_id, 'note', note, 'at', created_at) order by note_date desc, id desc), '[]'::json)
                from resource_private.progress_notes where student_id = p_student),
    'history', (select coalesce(json_agg(json_build_object('version', version, 'saved_at', saved_at, 'profile', profile)
                order by saved_at desc), '[]'::json)
                from (select * from resource_private.profile_history where student_id = p_student
                       order by saved_at desc limit 30) h),
    'original', (select coalesce(json_agg(data order by imported_at), '[]'::json)
                   from resource_private.legacy_profiles where student_id = p_student));
end $$;

-- save a profile; the previous version is kept. p_version must match what was loaded (stops two devices
-- from silently overwriting each other).
create or replace function public.intel_save_profile(p_student text, p_profile jsonb, p_version int default null) returns json
language plpgsql security definer set search_path = resource_private, public as $$
declare cur record; clean jsonb := resource_private.clean_profile(p_profile);
begin
  perform resource_private.guard();
  if not resource_private.student_ok(p_student) then return json_build_object('ok', false, 'error', 'student'); end if;
  if jsonb_typeof(p_profile) is distinct from 'object' then return json_build_object('ok', false, 'error', 'format'); end if;
  if length(clean::text) > 200000 then return json_build_object('ok', false, 'error', 'too_long'); end if;
  select * into cur from resource_private.student_profiles where student_id = p_student for update;
  if found then
    if p_version is distinct from cur.version then
      return json_build_object('ok', false, 'error', 'conflict', 'version', cur.version, 'updated_at', cur.updated_at);
    end if;
    insert into resource_private.profile_history(student_id, profile, version, saved_at, saved_by)
      values (p_student, cur.profile, cur.version, cur.updated_at, cur.updated_by);
    update resource_private.student_profiles
       set profile = clean, version = cur.version + 1, updated_at = now(), updated_by = auth.uid()
     where student_id = p_student;
  else
    insert into resource_private.student_profiles(student_id, profile, version, updated_by)
      values (p_student, clean, 1, auth.uid());
  end if;
  return (select json_build_object('ok', true, 'version', version, 'updated_at', updated_at)
            from resource_private.student_profiles where student_id = p_student);
end $$;

-- add a dated progress note or observation (cannot be edited afterwards)
create or replace function public.intel_add_note(p_student text, p_date date, p_kind text, p_subject text, p_goal text, p_note text) returns json
language plpgsql security definer set search_path = resource_private, public as $$
declare nid bigint;
begin
  perform resource_private.guard();
  if not resource_private.student_ok(p_student) then return json_build_object('ok', false, 'error', 'student'); end if;
  if coalesce(trim(p_note), '') = '' then return json_build_object('ok', false, 'error', 'empty'); end if;
  insert into resource_private.progress_notes(student_id, note_date, kind, subject, goal_id, note, created_by)
    values (p_student, coalesce(p_date, current_date),
            case when p_kind = 'observation' then 'observation' else 'progress' end,
            nullif(left(trim(coalesce(p_subject, '')), 80), ''), nullif(left(coalesce(p_goal, ''), 80), ''),
            left(trim(p_note), 5000), auth.uid())
    returning id into nid;
  return json_build_object('ok', true, 'id', nid);
end $$;

-- original profiles that were not saved with a portal student ID, so the principal can attach them
create or replace function public.intel_unlinked() returns json
language plpgsql stable security definer set search_path = resource_private, public as $$
begin
  perform resource_private.guard();
  return json_build_object('ok', true, 'rows', (select coalesce(json_agg(json_build_object('key', source_key, 'data', data,
           'imported_at', imported_at) order by imported_at), '[]'::json) from resource_private.legacy_profiles where student_id is null));
end $$;

create or replace function public.intel_link_original(p_key text, p_student text) returns json
language plpgsql security definer set search_path = resource_private, public as $$
begin
  perform resource_private.guard();
  if not resource_private.student_ok(p_student) then return json_build_object('ok', false, 'error', 'student'); end if;
  update resource_private.legacy_profiles set student_id = p_student, linked_at = now()
   where source_key = p_key and student_id is null;
  if not found then return json_build_object('ok', false, 'error', 'missing'); end if;
  return json_build_object('ok', true);
end $$;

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

-- future report cards: read and save a draft (suggested text is kept apart from the principal's edits)
create or replace function public.intel_get_report(p_student text, p_term text) returns json
language plpgsql stable security definer set search_path = resource_private, public as $$
declare r record;
begin
  perform resource_private.guard();
  select * into r from resource_private.report_drafts where student_id = p_student and term = p_term;
  if not found then return json_build_object('ok', true, 'found', false); end if;
  return json_build_object('ok', true, 'found', true,'suggested', r.suggested, 'edited', r.edited,
                           'status', r.status, 'updated_at', r.updated_at);
end $$;

create or replace function public.intel_save_report(p_student text, p_term text, p_suggested jsonb, p_edited jsonb, p_status text) returns json
language plpgsql security definer set search_path = resource_private, public as $$
begin
  perform resource_private.guard();
  if not resource_private.student_ok(p_student) then return json_build_object('ok', false, 'error', 'student'); end if;
  if coalesce(trim(p_term), '') = '' then return json_build_object('ok', false, 'error', 'term'); end if;
  insert into resource_private.report_drafts(student_id, term, suggested, edited, status, updated_by)
    values (p_student, left(trim(p_term), 60), coalesce(p_suggested, '{}'), coalesce(p_edited, '{}'),
            case when p_status = 'reviewed' then 'reviewed' else 'draft' end, auth.uid())
  on conflict (student_id, term) do update set suggested = excluded.suggested, edited = excluded.edited,
    status = excluded.status, updated_at = now(), updated_by = auth.uid();
  return json_build_object('ok', true);
end $$;

-- only signed-in users can even call these; each one then checks the administrator list itself
do $$
declare f text;
begin
  foreach f in array array['intel_whoami()','intel_roster()','intel_get_profile(text)','intel_save_profile(text,jsonb,int)',
    'intel_add_note(text,date,text,text,text,text)','intel_unlinked()','intel_link_original(text,text)','intel_apex(text,int)',
    'intel_get_report(text,text)','intel_save_report(text,text,jsonb,jsonb,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';

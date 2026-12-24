-- PRINCIPAL DASHBOARD + PORTAL: add and remove students in every program (version 1.7, Dec 2026).
-- 1.7: Folio matches only /folio/ (not /folio5/). Folio 5 is a plain portal link with its own sign-in;
--      add Folio 5 students on folio5/teacher.html.
-- 1.1: the portal's Teacher page uses these too, and a new code changes it in every program.
-- 1.6: unticking a program pauses it (no access, saved work kept); Folio, Investor Academy, Math Studio check ticks too.
-- 1.5: The Workshop is retired; Lock & Launch is the program (it uses the Workshop's sign-in and saved work).
-- 1.4: codes for The Workshop / Lock & Launch use its own salted format (sp.hash).
-- 1.3: every program lets a student in only if his box is ticked on the portal.
-- 1.2: Lock & Launch shares The Workshop's sign-in; codes there are saved the way The Workshop's own sign-in expects.
-- Paste this whole file into Supabase (SCHOOL project) > SQL Editor > New query, then press Run.
-- Safe to run again. Adds functions that start with dash_ and _dm_. It does not change any program's
-- own functions or delete anything when it runs. It only adds and removes students when you use the
-- dashboard's Students page, and every change needs the portal's teacher password.
--
-- How each program keeps its students:
--   * Compound, Margin, Apex Racer, Mastermind, Sketchbook, Passage West, Winter, Schoolhouse use the PORTAL's
--     student list (name + 4-digit code). Adding = put the student on the portal list and tick the program.
--     Removing = untick the program and delete that program's saved work for the student.
--   * The Workshop and Lock & Launch share their own list (schema sp). Folio, Investor Academy and
--     Math Studio each have their own list. Adding makes an account there with the same 4-digit code,
--     checks that the new account can really sign in, and also puts the student on the portal with that
--     program ticked (so the one portal bookmark works). Removing deletes the account and its saved work.
--   * Learning Hub and Pit Crew are saved outside this project; the dashboard page talks to them itself
--     and only uses this file to tick their buttons on the portal.

set search_path = public, extensions;
create extension if not exists pgcrypto with schema extensions;

------------------------------------------------------------------------------------------------
-- 1. The programs
------------------------------------------------------------------------------------------------
create or replace function public._dm_programs()
returns table(key text, label text, kind text, src text, url_like text, name_like text)
language sql immutable as $$
  values
    ('lockandlaunch',    'Lock & Launch',    'sp',       'workshop',      '%lockandlaunch%',     'lock%launch%'),
    ('compound',         'Compound',         'portal',   'finance_',      '%/compound%',         'compound%'),
    ('margin',           'Margin',           'portal',   'margin_',       '%/margin%',           'margin%'),
    ('encore',           'Apex Racer',       'portal',   'stage_',        '%/encore%',           'apex%'),
    ('gizmo',            'Mastermind',        'portal',   'gizmo_',        '%/mastermind%',            'mastermind%'),
    ('sketchbook',       'Sketchbook Math',  'portal',   'sketchbook_',   '%sketchbook%',        'sketchbook%'),
    ('passage-west',     'Passage West',     'portal',   'kirsten_',      '%passage-west%',      'passage west%'),
    ('winter',           'Winter',           'portal',   'winter_',       '%winter%',            'winter%'),
    ('schoolhouse',      'Schoolhouse Days', 'portal',   'schoolhouse_',  '%schoolhouse%',       'schoolhouse%'),
    ('birthday',         'Barn Raising Days', 'portal',  'birthday_',     '%birthday%',          'barn raising%'),
    ('folio',            'Folio',            'ela',      'ela_',          '%/folio/%',           'folio'),
    ('investor-academy', 'Investor Academy', 'ia2',      'ia2_',          '%investor-academy%',  'investor%'),
    ('math-studio',      'Math Studio',      'ms',       'ms_',           '%math-studio%',       'math studio%'),
    ('hub',              'Learning Hub',     'external', null,            '%/hub/%',             '%learning hub%'),
    ('pitcrew',          'Pit Crew',         'external', null,            '%pitcrew%',           'pit crew%')
$$;

------------------------------------------------------------------------------------------------
-- 2. Helpers (not callable from a web page)
------------------------------------------------------------------------------------------------
create or replace function public._dm_norm(t text) returns text language sql immutable as $$
  select lower(regexp_replace(trim(replace(coalesce(t, ''), '.', '')), '\s+', ' ', 'g'))
$$;

create or replace function public._dm_tbl(s text, t text) returns boolean language sql stable as $$
  select exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                 where n.nspname = s and c.relname = t and c.relkind in ('r','p'))
$$;

create or replace function public._dm_col(s text, t text, col text) returns boolean language sql stable as $$
  select exists (select 1 from pg_attribute a join pg_class c on c.oid = a.attrelid
                 join pg_namespace n on n.oid = c.relnamespace
                 where n.nspname = s and c.relname = t and a.attname = col and a.attnum > 0 and not a.attisdropped)
$$;

-- tables in schema s whose name starts with pfx and that have column col
create or replace function public._dm_tables(s text, pfx text, col text) returns setof text language sql stable as $$
  select c.relname::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = s and c.relkind in ('r','p') and left(c.relname, length(coalesce(pfx,''))) = coalesce(pfx,'')
     and public._dm_col(s, c.relname, col)
   order by c.relname
$$;

-- portal buttons (portal_programs ids) for a program
create or replace function public._dm_pids(k text) returns uuid[]
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(array_agg(distinct p.id), '{}'::uuid[])
    from public.portal_programs p join public._dm_programs() r on r.key = k
   where p.url ilike r.url_like or p.name ilike r.name_like
$$;

-- is the program set up in this database?
create or replace function public._dm_installed(k text) returns boolean
language plpgsql stable security definer set search_path = public, extensions as $$
declare r record;
begin
  select * into r from public._dm_programs() p where p.key = k;
  if not found then return false; end if;
  return case r.kind
    when 'sp'       then public._dm_tbl('sp', 'students')
    when 'portal'   then exists (select 1 from public._dm_tables('public', r.src, 'student_id'))
    when 'ela'      then public._dm_tbl('public', 'ela_students')
    when 'ia2'      then public._dm_tbl('public', 'ia2_students')
    when 'ms'       then public._dm_tbl('public', 'ms_students')
    else true end;
end $$;

-- paused: the student is on the portal list but this program's box isn't ticked (his account and work are kept)
create or replace function public._dm_paused(k text, nm text) returns boolean
language plpgsql stable security definer set search_path = public, extensions as $$
declare pids uuid[] := public._dm_pids(k);
begin
  if cardinality(pids) = 0 then return false; end if;
  return exists (select 1 from public.portal_students ps
                  where public._dm_norm(ps.name) = public._dm_norm(nm) and not (coalesce(ps.programs, '{}'::uuid[]) && pids));
end $$;

-- sign-in names for programs that have their own list: letters and numbers only
create or replace function public._dm_login_base(nm text) returns text language sql immutable as $$
  select case when length(x) >= 3 then x else rpad(x, 3, '1') end
    from (select lower(regexp_replace(coalesce(nm, ''), '[^A-Za-z0-9]', '', 'g')) as x) y
$$;

-- Insert one row, filling any required column that has no default with an empty value.
create or replace function public._dm_insert(s text, t text, v jsonb, ret text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare a record; cols text := ''; vals text := ''; expr text; r text;
begin
  for a in
    select att.attname::text as nm, format_type(att.atttypid, att.atttypmod) as ty, att.attnotnull as nn,
           (att.atthasdef or att.attidentity <> '' or att.attgenerated <> '') as hasdef
      from pg_attribute att
     where att.attrelid = format('%I.%I', s, t)::regclass and att.attnum > 0 and not att.attisdropped
     order by att.attnum
  loop
    if v ? a.nm then
      if a.ty in ('jsonb','json') then expr := format('($1->%L)::%s', a.nm, a.ty);
      else expr := format('($1->>%L)::%s', a.nm, a.ty); end if;
    elsif a.nn and not a.hasdef then
      expr := case
        when a.ty = 'uuid' then 'gen_random_uuid()'
        when a.ty in ('jsonb','json') then
          quote_literal(case when a.nm ~ '(cmds|list|items|results|events|log)$' then '[]' else '{}' end) || '::' || a.ty
        when a.ty like '%[]' then quote_literal('{}') || '::' || a.ty
        when a.ty in ('integer','bigint','smallint','real','double precision') or a.ty like 'numeric%' then '0'
        when a.ty = 'boolean' then 'false'
        when a.ty like 'timestamp%' then 'now()'
        when a.ty = 'date' then 'current_date'
        else quote_literal('') || '::' || a.ty end;
    else
      continue;
    end if;
    cols := cols || case when cols = '' then '' else ', ' end || quote_ident(a.nm);
    vals := vals || case when vals = '' then '' else ', ' end || expr;
  end loop;
  execute format('insert into %I.%I (%s) values (%s) returning %s', s, t, cols, vals,
                 case when ret is null then 'null::text' else quote_ident(ret) || '::text' end)
    into r using v;
  return r;
end $$;

-- Delete a student's rows from a list of tables (several passes, so linked tables can go in any order).
-- If prog is given, only rows of that program (tables without a program column are skipped).
create or replace function public._dm_purge(s text, tabs text[], col text, val text, prog text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare t text; todo text[] := coalesce(tabs, '{}'); again text[]; i int;
begin
  for i in 1..6 loop
    again := '{}';
    foreach t in array todo loop
      if prog is not null and not public._dm_col(s, t, 'program') then continue; end if;
      begin
        if prog is null then
          execute format('delete from %I.%I where %I::text = $1', s, t, col) using val;
        else
          execute format('delete from %I.%I where %I::text = $1 and program = $2', s, t, col) using val, prog;
        end if;
      exception when foreign_key_violation then
        again := again || t;
      end;
    end loop;
    exit when cardinality(again) = 0;
    todo := again;
  end loop;
  if cardinality(again) > 0 then
    raise exception 'Could not delete the saved work in: %', array_to_string(again, ', ');
  end if;
end $$;

-- Call a program's own sign-in to prove a new account works. Returns true/false.
create or replace function public._dm_try_login(k text, kind text, login text, pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare txt text; j jsonb;
begin
  begin
    if kind = 'sp' then
      execute 'select public.sch_student_login(p_username => $1, p_pin => $2, p_program => $3)::text' into txt using login, pin, k;
    elsif kind = 'ela' then   -- the program's own sign-in (behind the tick check, if that's installed)
      execute format('select public.%I(p_username => $1, p_pin => $2, p_device => $3)::text',
                     case when to_regprocedure('public._gate_ela_sign_in(text,text,text)') is not null then '_gate_ela_sign_in' else 'ela_sign_in' end)
        into txt using login, pin, 'dashboard check';
    elsif kind = 'ia2' then
      execute format('select public.%I(u => $1, p => $2)::text',
                     case when to_regprocedure('public._gate_ia2_login(text,text)') is not null then '_gate_ia2_login' else 'ia2_login' end)
        into txt using login, pin;
    else
      return true;
    end if;
  exception when others then
    return false;
  end;
  begin j := txt::jsonb; exception when others then return txt is not null; end;
  if jsonb_typeof(j) = 'object' and j ? 'ok' then return coalesce((j->>'ok')::boolean, false); end if;
  return j is not null;
end $$;

create or replace function public._dm_sp_result(k text, login text, pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare txt text;
begin
  begin
    execute 'select public.sch_student_login(p_username => $1, p_pin => $2, p_program => $3)::text' into txt using login, pin, k;
    return coalesce(txt::jsonb->>'error', case when (txt::jsonb->>'ok')::boolean then 'ok' end, 'unknown');
  exception when others then return 'error';
  end;
end $$;

-- The Workshop's code format: read it from its own sign-in function and try each way it could be stored.
create or replace function public._dm_sp_hash_exprs() returns text[]
language plpgsql stable security definer set search_path = public, extensions as $$
declare d text; m text[]; out text[] := '{}';
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'sch_student_login' limit 1;
  if d is null then return out; end if;
  for m in select regexp_matches(d, '(encode\s*\(\s*(?:extensions\.|public\.)?(?:digest|hmac)\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*,\s*''[a-z0-9]+''\s*\))', 'gi') loop
    out := out || m[1];
  end loop;
  for m in select regexp_matches(d, '(md5\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))', 'gi') loop
    out := out || m[1];
  end loop;
  return out;
end $$;

-- every value a code could be stored as, for this student ($1 pin, $2 typed name, $3 username, $4 id, $5 display name)
-- The Workshop's own way comes first: sp.hash(salt, code), with the student's salt.
drop function if exists public._dm_sp_pin_values(text, text, text, text, text);
create or replace function public._dm_sp_pin_values(pin text, typed text, uname text, sid text, dname text, salt text default null) returns text[]
language plpgsql volatile security definer set search_path = public, extensions as $$
declare e text; x text; v text; out text[] := '{}';
begin
  if salt is not null and to_regprocedure('sp.hash(text,text)') is not null then
    begin execute 'select sp.hash($1, $2)' into v using salt, pin; out := out || v; exception when others then null; end;
  end if;
  foreach e in array public._dm_sp_hash_exprs() loop
    x := regexp_replace(e, '\mp_pin\M', '$1', 'gi');
    x := regexp_replace(x, '\mp_username\M', '$2', 'gi');
    x := regexp_replace(x, '\m[a-z_][a-z0-9_]*\.username\M', '$3', 'gi');
    x := regexp_replace(x, '\m[a-z_][a-z0-9_]*\.id\M', '$4', 'gi');
    x := regexp_replace(x, '\m[a-z_][a-z0-9_]*\.display_name\M', '$5', 'gi');
    begin
      execute 'select (' || x || ')::text' into v using pin, typed, uname, sid, dname;
      if v is not null and not (v = any(out)) then out := out || v; end if;
    exception when others then null;
    end;
  end loop;
  out := out || array[crypt(pin, gen_salt('bf')), encode(digest(pin, 'sha256'), 'hex'), pin, md5(pin)];
  return out;
end $$;

-- a new code is a fresh start: clear failed tries and lock-outs on a Workshop account
create or replace function public._dm_sp_unlock(sid text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a record;
begin
  for a in select att.attname::text as nm, format_type(att.atttypid, att.atttypmod) as ty
             from pg_attribute att where att.attrelid = to_regclass('sp.students') and att.attnum > 0 and not att.attisdropped
              and att.attname ~* '(fail|attempt|lock)' loop
    begin
      if a.ty in ('integer', 'smallint', 'bigint') then execute format('update sp.students set %I = 0 where id::text = $1', a.nm) using sid;
      elsif a.ty = 'boolean' then execute format('update sp.students set %I = false where id::text = $1', a.nm) using sid;
      elsif a.ty like 'timestamp%' then execute format('update sp.students set %I = null where id::text = $1', a.nm) using sid;
      end if;
    exception when others then null;
    end;
  end loop;
end $$;

-- the other program on the same Workshop sign-in
create or replace function public._dm_sp_sibling(k text) returns text language sql immutable as $$
  select case k when 'workshop' then 'lockandlaunch' else 'workshop' end
$$;

-- How The Workshop / Lock & Launch record who is in which program
create or replace function public._dm_sp_enroll_table() returns text language sql stable as $$
  select c.relname::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'sp' and c.relkind in ('r','p')
     and c.relname not in ('students','progress','sessions','events')
     and public._dm_col('sp', c.relname, 'student_id') and public._dm_col('sp', c.relname, 'program')
   order by (c.relname like '%enrol%') desc, c.relname limit 1
$$;
create or replace function public._dm_sp_enroll_col() returns text language sql stable as $$
  select a.attname::text from pg_attribute a
   where a.attrelid = to_regclass('sp.students') and a.attnum > 0 and not a.attisdropped
     and a.atttypid in ('text[]'::regtype, 'varchar[]'::regtype)
   order by (a.attname ilike '%program%') desc, (a.attname ilike '%enrol%') desc, a.attnum limit 1
$$;

-- which pin column a table has and how it stores pins
create or replace function public._dm_pin_col(s text, t text) returns text language sql stable as $$
  select case when public._dm_col(s, t, 'pin_hash') then 'pin_hash' when public._dm_col(s, t, 'pin') then 'pin' end
$$;
create or replace function public._dm_pin_value(how text, pin text, login text) returns text language sql volatile as $$
  select case how
    when 'bf'     then crypt(pin, gen_salt('bf'))
    when 'plain'  then pin
    when 'sha256' then encode(digest(pin, 'sha256'), 'hex') end
$$;

-- put a student on the portal list (if he isn't on it) and tick the program's buttons
create or replace function public._dm_portal_link(k text, nm text, pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid; pids uuid[] := public._dm_pids(k); made boolean := false; had boolean := false;
begin
  select id into sid from public.portal_students where public._dm_norm(name) = public._dm_norm(nm) limit 1;
  if sid is null then
    if pin is null then return jsonb_build_object('id', null, 'made', false, 'had', false, 'buttons', cardinality(pids)); end if;
    sid := gen_random_uuid(); made := true;
    insert into public.portal_students(id, name, pin_hash, programs, fails)
      values (sid, nm, crypt(pin, gen_salt('bf')), pids, 0);
  else
    select coalesce(programs, '{}'::uuid[]) && pids into had from public.portal_students where id = sid;
    update public.portal_students
       set programs = array(select distinct x from unnest(coalesce(programs, '{}'::uuid[]) || pids) x)
     where id = sid;
  end if;
  return jsonb_build_object('id', sid, 'made', made, 'had', had, 'buttons', cardinality(pids));
end $$;

create or replace function public._dm_portal_unlink(k text, nm text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare pids uuid[] := public._dm_pids(k);
begin
  update public.portal_students
     set programs = array(select x from unnest(coalesce(programs, '{}'::uuid[])) x where not (x = any(pids)))
   where public._dm_norm(name) = public._dm_norm(nm);
end $$;

create or replace function public._dm_admin(p_pass text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_pass is null or not public._portal_is_admin(p_pass) then
    raise exception 'That is not the teacher password.';
  end if;
end $$;

------------------------------------------------------------------------------------------------
-- 3. The list: every program and the students in it
------------------------------------------------------------------------------------------------
create or replace function public._dm_list(k text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare r record; q text; et text; ec text; pids uuid[]; t text; res jsonb;
begin
  select * into r from public._dm_programs() p where p.key = k;
  if r.kind = 'portal' then
    pids := public._dm_pids(k);
    q := 'select s.id::text as id, s.name as name from public.portal_students s where coalesce(s.programs, ''{}''::uuid[]) && $1';
    for t in select * from public._dm_tables('public', r.src, 'student_id') where cardinality(pids) = 0 loop
      if t ~ '(progress|students)$' then
        q := q || format(' or s.id::text in (select student_id::text from public.%I)', t);
      end if;
    end loop;
    execute format('select coalesce(jsonb_agg(jsonb_build_object(''id'', id, ''name'', name, ''login'', null) order by lower(name)), ''[]''::jsonb) from (%s) x', q)
      into res using pids;
  elsif r.kind = 'sp' then
    et := public._dm_sp_enroll_table(); ec := public._dm_sp_enroll_col();
    q := 'select s.id::text as id, coalesce(nullif(s.display_name, ''''), s.username) as name, s.username as login from sp.students s where false';
    if et is not null then q := q || format(' or exists (select 1 from sp.%I e where e.student_id::text = s.id::text and e.program = $1)', et); end if;
    if ec is not null then q := q || format(' or $1 = any(s.%I)', ec); end if;
    if public._dm_tbl('sp', 'progress') then q := q || ' or exists (select 1 from sp.progress p where p.student_id::text = s.id::text and p.program = $1)'; end if;
    -- Lock & Launch: students with its portal button. The Workshop: everyone else on the shared list,
    -- except students who only have the Lock & Launch button.
    q := 'select * from (' || q || ') y where not public._dm_paused($2, y.name)';
    execute format('select coalesce(jsonb_agg(jsonb_build_object(''id'', id, ''name'', name, ''login'', login) order by lower(name)), ''[]''::jsonb) from (%s) x', q)
      into res using r.src, k;
  elsif r.kind = 'ela' then
    select coalesce(jsonb_agg(jsonb_build_object('id', id::text, 'name', coalesce(display_name, username), 'login', username)
           order by lower(coalesce(display_name, username))), '[]'::jsonb) into res from public.ela_students
     where not public._dm_paused(k, coalesce(display_name, username));
  elsif r.kind = 'ia2' then
    select coalesce(jsonb_agg(jsonb_build_object('id', username, 'name', coalesce(nullif(display_name, ''), username), 'login', username)
           order by lower(coalesce(nullif(display_name, ''), username))), '[]'::jsonb) into res from public.ia2_students
     where not public._dm_paused(k, coalesce(nullif(display_name, ''), username));
  elsif r.kind = 'ms' then
    select coalesce(jsonb_agg(jsonb_build_object('id', username, 'name', name, 'login', username) order by lower(name)), '[]'::jsonb)
      into res from public.ms_students where not public._dm_paused(k, name);
  end if;
  return coalesce(res, '[]'::jsonb);
end $$;

create or replace function public.dash_students(p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r record; out jsonb := '[]'::jsonb; lst jsonb; err text;
begin
  perform public._dm_admin(p_pass);
  for r in select * from public._dm_programs() loop
    if r.kind = 'external' then
      out := out || jsonb_build_array(jsonb_build_object('key', r.key, 'label', r.label, 'kind', r.kind, 'buttons', cardinality(public._dm_pids(r.key)),
        'paused', (select coalesce(jsonb_agg(ps.name), '[]'::jsonb) from public.portal_students ps where public._dm_paused(r.key, ps.name))));
      continue;
    end if;
    if not public._dm_installed(r.key) then continue; end if;
    err := null; lst := '[]'::jsonb;
    begin lst := public._dm_list(r.key); exception when others then err := sqlerrm; end;
    out := out || jsonb_build_array(jsonb_build_object('key', r.key, 'label', r.label, 'kind', r.kind,
             'students', lst, 'error', err, 'buttons', cardinality(public._dm_pids(r.key))));
  end loop;
  return jsonb_build_object('ok', true, 'programs', out);
end $$;

------------------------------------------------------------------------------------------------
-- 4. Add a student to one program
------------------------------------------------------------------------------------------------
create or replace function public.dash_student_add(p_pass text, p_program text, p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r record; nm text; pin text; link jsonb; sid text; login text; et text; ec text; pc text; how text;
  logins text[]; hows text[]; ok boolean := false; base text; i int; v jsonb; res text; note text := '';
begin
  perform public._dm_admin(p_pass);
  select * into r from public._dm_programs() p where p.key = p_program;
  if not found then raise exception 'Unknown program.'; end if;
  nm := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  pin := nullif(trim(coalesce(p_pin, '')), '');
  if nm = '' then raise exception 'Type the student''s name.'; end if;
  if length(nm) > 40 then raise exception 'That name is too long.'; end if;
  if pin is not null and pin !~ '^[0-9]{4}$' then raise exception 'The code must be exactly 4 numbers.'; end if;

  ------------------------------------------------ portal programs and Learning Hub / Pit Crew buttons
  if r.kind in ('portal', 'external') then
    if pin is null and not exists (select 1 from public.portal_students where public._dm_norm(name) = public._dm_norm(nm)) then
      raise exception 'Type a 4-number code for %.', nm;
    end if;
    link := public._dm_portal_link(r.key, nm, pin);
    if r.kind = 'external' then return jsonb_build_object('ok', true, 'portal', link); end if;
    if (link->>'had')::boolean then
      return jsonb_build_object('ok', true, 'message', nm || ' is already in ' || r.label || '.');
    end if;
    note := case when (link->>'made')::boolean
                 then nm || ' is added to ' || r.label || '. He signs in with his name and the code ' || pin || '.'
                 else nm || ' is added to ' || r.label || '. He already had a code, so he keeps using his same code.' end;
    if (link->>'buttons')::int = 0 then
      note := note || ' (' || r.label || ' has no button on the portal yet, so he opens it from its own link.)';
    end if;
    return jsonb_build_object('ok', true, 'message', note);
  end if;

  if not public._dm_installed(r.key) then raise exception '% is not set up in the database.', r.label; end if;

  ------------------------------------------------ The Workshop / Lock & Launch
  if r.kind = 'sp' then
    et := public._dm_sp_enroll_table(); ec := public._dm_sp_enroll_col(); pc := public._dm_pin_col('sp', 'students');
    select s.id::text, s.username into sid, login from sp.students s
     where lower(s.username) = lower(nm) or public._dm_norm(s.display_name) = public._dm_norm(nm)
        or lower(s.username) = public._dm_login_base(nm) limit 1;
    if sid is not null then
      -- he already has an account (in the other one of the two programs): add this program to it
      if et is not null then
        execute format('insert into sp.%I (student_id, program) select s.id, $2 from sp.students s where s.id::text = $1
                        and not exists (select 1 from sp.%I e where e.student_id::text = $1 and e.program = $2)', et, et)
          using sid, r.src;
      end if;
      if ec is not null then
        execute format('update sp.students set %I = array_append(coalesce(%I, ''{}''), $2) where id::text = $1 and not ($2 = any(coalesce(%I, ''{}'')))', ec, ec, ec)
          using sid, r.src;
      end if;
      if et is null and ec is null and public._dm_tbl('sp', 'progress') then
        perform public._dm_insert('sp', 'progress', jsonb_build_object('student_id', sid, 'program', r.src, 'data', '{}'::jsonb), null)
          where not exists (select 1 from sp.progress p where p.student_id::text = sid and p.program = r.src);
      end if;
      perform public._dm_portal_link(r.key, nm, pin);
      return jsonb_build_object('ok', true, 'message', nm || ' is added to ' || r.label
        || '. He already had an account there, so he''s back in with his saved work and his same name and code.');
    end if;
    if pin is null then raise exception 'Type a 4-number code for %.', nm; end if;
    if pc is null then raise exception 'Could not find where The Workshop keeps codes.'; end if;
    logins := array[lower(nm), public._dm_login_base(nm), lower(replace(nm, ' ', '_')), lower(replace(nm, ' ', '.'))];
    base := case when public._dm_col('sp', 'students', 'salt') then encode(gen_random_bytes(16), 'hex') end;   -- his salt
    <<outer>>
    foreach login in array logins loop
      if exists (select 1 from sp.students s where lower(s.username) = login) then continue; end if;
      foreach how in array public._dm_sp_pin_values(pin, nm, login, null, nm, base) loop
        begin
          v := jsonb_build_object('username', login, 'display_name', nm, pc, how);
          if base is not null then v := v || jsonb_build_object('salt', base); end if;
          if public._dm_col('sp', 'students', 'name') then v := v || jsonb_build_object('name', nm); end if;
          if ec is not null then v := v || jsonb_build_object(ec, '{' || r.src || '}'); end if;
          sid := public._dm_insert('sp', 'students', v, 'id');
          if et is not null then
            perform public._dm_insert('sp', et, jsonb_build_object('student_id', sid, 'program', r.src), null);
          end if;
          res := public._dm_sp_result(r.src, nm, pin);
          if res = 'not_enrolled' and public._dm_tbl('sp', 'progress') then
            perform public._dm_insert('sp', 'progress', jsonb_build_object('student_id', sid, 'program', r.src, 'data', '{}'::jsonb), null);
            res := public._dm_sp_result(r.src, nm, pin);
          end if;
          if res <> 'ok' then note := 'sign-in check said: ' || coalesce(res, '?'); raise exception 'retry'; end if;
          ok := true;
        exception when others then
          if sqlerrm <> 'retry' then note := sqlerrm; end if;
        end;
        exit outer when ok;
      end loop;
    end loop;
    if not ok then
      raise exception 'Could not make a working % account for % (%). Nothing was changed.', r.label, nm, coalesce(nullif(note, ''), 'the sign-in check failed');
    end if;
    -- remove the test sign-in
    perform public._dm_purge('sp', array(select t from public._dm_tables('sp', '', 'student_id') t where t in ('sessions', 'events')), 'student_id', sid);
    perform public._dm_portal_link(r.key, nm, pin);
    return jsonb_build_object('ok', true, 'login', nm,
      'message', nm || ' is added to ' || r.label || '. He signs in with his name, ' || nm || ', and the code ' || pin
        || '.');
  end if;

  ------------------------------------------------ Folio / Investor Academy
  if r.kind in ('ela', 'ia2') then
    if public._dm_find(r.key, nm) is not null then
      perform public._dm_portal_link(r.key, nm, pin);
      return jsonb_build_object('ok', true, 'message', nm || ' already had an account in ' || r.label
        || ', so he''s back in with his saved work and his same sign-in.');
    end if;
    if pin is null then raise exception 'Type a 4-number code for %.', nm; end if;
    base := public._dm_login_base(nm); login := null;
    for i in 1..30 loop
      login := base || case when i = 1 then '' else i::text end;
      if r.kind = 'ela' then exit when not exists (select 1 from public.ela_students where lower(username) = login);
      else exit when not exists (select 1 from public.ia2_students where lower(username) = login); end if;
    end loop;
    pc := public._dm_pin_col('public', r.src || 'students');
    if pc is null then raise exception 'Could not find where % keeps codes.', r.label; end if;
    hows := case when pc = 'pin_hash' then array['bf', 'sha256', 'plain'] else array['plain', 'bf', 'sha256'] end;
    foreach how in array hows loop
      begin
        v := jsonb_build_object('username', login, 'display_name', nm, pc, public._dm_pin_value(how, pin, login));
        if r.kind = 'ela' then
          if public._dm_col('public', 'ela_students', 'current_lesson') then v := v || '{"current_lesson": 1}'; end if;
          if public._dm_col('public', 'ela_students', 'total_score') then v := v || '{"total_score": 0}'; end if;
          sid := public._dm_insert('public', 'ela_students', v, 'id');
        else
          if public._dm_col('public', 'ia2_students', 'teacher_cmds') then v := v || '{"teacher_cmds": []}'; end if;
          if public._dm_col('public', 'ia2_students', 'data') then v := v || '{"data": {}}'; end if;
          sid := public._dm_insert('public', 'ia2_students', v, 'username');
        end if;
        if not public._dm_try_login(r.key, r.kind, login, pin) then raise exception 'retry'; end if;
        ok := true;
      exception when others then
        if sqlerrm <> 'retry' then note := sqlerrm; end if;
      end;
      exit when ok;
    end loop;
    if not ok then
      raise exception 'Could not make a working % account for % (%). Nothing was changed.', r.label, nm, coalesce(nullif(note, ''), 'the sign-in check failed');
    end if;
    -- remove the test sign-in
    if r.kind = 'ela' then
      perform public._dm_purge('public', array(select t from public._dm_tables('public', 'ela_', 'student_id') t where t <> 'ela_students'), 'student_id', sid);
    else
      perform public._dm_purge('public', array(select t from public._dm_tables('public', 'ia2_', 'username') t where t <> 'ia2_students'), 'username', sid);
    end if;
    perform public._dm_portal_link(r.key, nm, pin);
    return jsonb_build_object('ok', true, 'login', login,
      'message', nm || ' is added to ' || r.label || '. He signs in with "' || login || '" and the code ' || pin || '.');
  end if;

  ------------------------------------------------ Math Studio
  if r.kind = 'ms' then
    if public._dm_find(r.key, nm) is not null then
      perform public._dm_portal_link(r.key, nm, pin);
      return jsonb_build_object('ok', true, 'message', nm || ' already had an account in Math Studio, so he''s back in with his saved work and his same sign-in.');
    end if;
    if pin is null then raise exception 'Type a 4-number code for %.', nm; end if;
    base := lower(regexp_replace(nm, '[^A-Za-z0-9]', '', 'g'));
    if base = '' then raise exception 'Type a name with letters.'; end if;
    for i in 1..30 loop
      login := base || case when i = 1 then '' else i::text end;
      exit when not exists (select 1 from public.ms_students where username = login);
    end loop;
    insert into public.ms_students(username, name, pin_hash) values (login, nm, crypt(pin, gen_salt('bf')));
    perform public._dm_portal_link(r.key, nm, pin);
    return jsonb_build_object('ok', true, 'login', login,
      'message', nm || ' is added to Math Studio. He signs in with "' || login || '" and the code ' || pin || '.');
  end if;

  raise exception 'Unknown program.';
end $$;

------------------------------------------------------------------------------------------------
-- 5. Remove a student from one program (deletes his saved work in that program)
------------------------------------------------------------------------------------------------
create or replace function public.dash_student_remove(p_pass text, p_program text, p_id text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r record; nm text; et text; ec text; still boolean := false;
begin
  perform public._dm_admin(p_pass);
  select * into r from public._dm_programs() p where p.key = p_program;
  if not found then raise exception 'Unknown program.'; end if;
  if coalesce(p_id, '') = '' then raise exception 'Choose a student.'; end if;

  if r.kind = 'external' then           -- p_id is the student's name; only untick the portal buttons
    perform public._dm_portal_unlink(r.key, p_id);
    return jsonb_build_object('ok', true);
  end if;

  if r.kind = 'portal' then
    select name into nm from public.portal_students where id::text = p_id;
    if nm is null then raise exception 'That student is not on the list.'; end if;
    update public.portal_students
       set programs = array(select x from unnest(coalesce(programs, '{}'::uuid[])) x where not (x = any(public._dm_pids(r.key))))
     where id::text = p_id;
    perform public._dm_purge('public', array(select * from public._dm_tables('public', r.src, 'student_id')), 'student_id', p_id);
    return jsonb_build_object('ok', true, 'message', nm || ' is removed from ' || r.label || '.');
  end if;

  if r.kind = 'sp' then
    select coalesce(nullif(display_name, ''), username) into nm from sp.students where id::text = p_id;
    if nm is null then raise exception 'That student is not on the list.'; end if;
    perform public._dm_portal_unlink(r.key, nm);
    -- The Workshop and Lock & Launch share one account. Keep it while he still has the other program's button.
    select exists (select 1 from public.portal_students ps where public._dm_norm(ps.name) = public._dm_norm(nm)
                    and coalesce(ps.programs, '{}'::uuid[]) && public._dm_pids(public._dm_sp_sibling(r.key))) into still;
    if still then
      return jsonb_build_object('ok', true, 'message', nm || ' is removed from ' || r.label || '. He keeps his '
        || case when r.key = 'workshop' then 'Lock & Launch' else 'Workshop' end || ' button, so his shared account and saved work stay.');
    end if;
    perform public._dm_purge('sp', array(select t from public._dm_tables('sp', '', 'student_id') t where t <> 'students'), 'student_id', p_id);
    delete from sp.students where id::text = p_id;
    return jsonb_build_object('ok', true, 'message', nm || ' is removed from ' || r.label || '.');
  end if;

  if r.kind = 'ela' then
    select coalesce(display_name, username) into nm from public.ela_students where id::text = p_id;
    if nm is null then raise exception 'That student is not on the list.'; end if;
    perform public._dm_purge('public', array(select t from public._dm_tables('public', 'ela_', 'student_id') t where t <> 'ela_students'), 'student_id', p_id);
    delete from public.ela_students where id::text = p_id;
  elsif r.kind = 'ia2' then
    select coalesce(nullif(display_name, ''), username) into nm from public.ia2_students where username = p_id;
    if nm is null then raise exception 'That student is not on the list.'; end if;
    perform public._dm_purge('public', array(select t from public._dm_tables('public', 'ia2_', 'username') t where t <> 'ia2_students'), 'username', p_id);
    delete from public.ia2_students where username = p_id;
  elsif r.kind = 'ms' then
    select name into nm from public.ms_students where username = p_id;
    if nm is null then raise exception 'That student is not on the list.'; end if;
    delete from public.ms_days where username = p_id;
    delete from public.ms_events where username = p_id;
    delete from public.ms_sessions where username = p_id;
    delete from public.ms_students where username = p_id;
  end if;
  perform public._dm_portal_unlink(r.key, nm);
  return jsonb_build_object('ok', true, 'message', nm || ' is removed from ' || r.label || '.');
end $$;

------------------------------------------------------------------------------------------------
-- 5b. Used by the portal's Teacher page, so it does the same as the dashboard
------------------------------------------------------------------------------------------------
-- which program each portal button belongs to
create or replace function public.dash_portal_map(p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._dm_admin(p_pass);
  return (select coalesce(jsonb_agg(jsonb_build_object('pid', p.id, 'key', r.key, 'kind', r.kind, 'label', r.label)), '[]'::jsonb)
            from public.portal_programs p join public._dm_programs() r on (p.url ilike r.url_like or p.name ilike r.name_like)
           where r.kind = 'external' or public._dm_installed(r.key));
end $$;

-- a student's id inside one program, found by his name
create or replace function public._dm_find(k text, nm text) returns text
language plpgsql stable security definer set search_path = public, extensions as $$
declare r record; x text;
begin
  select * into r from public._dm_programs() p where p.key = k;
  if not found or not public._dm_installed(k) then return null; end if;
  if r.kind = 'portal' then
    select id::text into x from public.portal_students where public._dm_norm(name) = public._dm_norm(nm) limit 1;
  elsif r.kind = 'sp' then
    select id::text into x from sp.students
     where public._dm_norm(display_name) = public._dm_norm(nm) or lower(username) = lower(nm) limit 1;
  elsif r.kind = 'ela' then
    select id::text into x from public.ela_students where public._dm_norm(coalesce(display_name, username)) = public._dm_norm(nm) limit 1;
  elsif r.kind = 'ia2' then
    select username into x from public.ia2_students where public._dm_norm(coalesce(nullif(display_name, ''), username)) = public._dm_norm(nm) limit 1;
  elsif r.kind = 'ms' then
    select username into x from public.ms_students where public._dm_norm(name) = public._dm_norm(nm) limit 1;
  end if;
  return x;
end $$;

-- Take a student out of one program by name.
-- p_all = false (a box was unticked on the portal): programs with their own list lose his account and work;
--   portal-list programs keep his work (unticking already took the button away).
-- p_all = true ("Remove student" on the portal): his work is deleted everywhere.
create or replace function public.dash_student_remove_by_name(p_pass text, p_program text, p_name text, p_all boolean default false)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r record; x text;
begin
  perform public._dm_admin(p_pass);
  select * into r from public._dm_programs() p where p.key = p_program;
  if not found or r.kind = 'external' then return jsonb_build_object('ok', true, 'found', false); end if;
  if not p_all then   -- just take the tick away; his account and work stay
    return public.dash_student_pause(p_pass, p_program, p_name) || jsonb_build_object('found', false);
  end if;
  x := public._dm_find(p_program, p_name);
  if x is null then return jsonb_build_object('ok', true, 'found', false); end if;
  if r.kind = 'portal' then
    perform public._dm_purge('public', array(select * from public._dm_tables('public', r.src, 'student_id')), 'student_id', x);
    return jsonb_build_object('ok', true, 'found', true);
  end if;
  return public.dash_student_remove(p_pass, p_program, x) || jsonb_build_object('found', true);
end $$;

-- Take a student out of one program WITHOUT deleting anything: untick the program on the portal.
-- Every program's sign-in checks the tick, so he can't get in; tick him again and he's back with his work.
-- (A student who isn't on the portal list yet is put on it, with a random code and no ticks, so the check applies.)
create or replace function public.dash_student_pause(p_pass text, p_program text, p_name text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r record; nm text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); pids uuid[];
begin
  perform public._dm_admin(p_pass);
  select * into r from public._dm_programs() p where p.key = p_program;
  if not found then raise exception 'Unknown program.'; end if;
  if nm = '' then raise exception 'Choose a student.'; end if;
  pids := public._dm_pids(r.key);
  if cardinality(pids) = 0 then
    raise exception '% has no button on the portal, so access can''t be turned off by unticking. Add its button on the portal''s Programs tab first.', r.label;
  end if;
  if not exists (select 1 from public.portal_students where public._dm_norm(name) = public._dm_norm(nm)) then
    insert into public.portal_students(id, name, pin_hash, programs, fails)
      values (gen_random_uuid(), nm, crypt(encode(gen_random_bytes(12), 'hex'), gen_salt('bf')), '{}'::uuid[], 0);
  end if;
  perform public._dm_portal_unlink(r.key, nm);
  return jsonb_build_object('ok', true, 'message', nm || ' is taken out of ' || r.label
    || '. His saved work is kept: add him back any time and he picks up where he left off.');
end $$;

-- remember which rows a student already has, so a sign-in check can be undone afterwards
create or replace function public._dm_snap(s text, tabs text[], col text, val text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t text; j jsonb; out jsonb := '{}';
begin
  foreach t in array coalesce(tabs, '{}') loop
    if public._dm_tbl(s, t) and public._dm_col(s, t, col) then
      execute format('select coalesce(jsonb_agg(ctid::text), ''[]'') from %I.%I where %I::text = $1', s, t, col) into j using val;
      out := out || jsonb_build_object(t, j);
    end if;
  end loop;
  return out;
end $$;
create or replace function public._dm_unsnap(s text, snap jsonb, col text, val text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare t text; i int;
begin
  for i in 1..3 loop
    for t in select jsonb_object_keys(snap) loop
      begin
        execute format('delete from %I.%I where %I::text = $1 and not (ctid::text = any(array(select jsonb_array_elements_text($2))))', s, t, col)
          using val, snap->t;
      exception when foreign_key_violation then null;
      end;
    end loop;
  end loop;
end $$;

-- New 4-digit code for a student on the portal AND in every program that has its own list.
create or replace function public.dash_set_code(p_pass text, p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r record; x text; pc text; tbl text; sch text; keycol text; cur text; how text; lg text; ok boolean; snap jsonb; stabs text[];
        done text[] := '{}'; bad text[] := '{}'; res text;
begin
  perform public._dm_admin(p_pass);
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then raise exception 'The code must be exactly 4 numbers.'; end if;
  update public.portal_students set pin_hash = crypt(p_pin, gen_salt('bf')), fails = 0, locked_until = null
   where public._dm_norm(name) = public._dm_norm(p_name);
  if found then done := done || 'the portal'::text; end if;
  for r in select * from public._dm_programs() p where p.kind in ('sp', 'ela', 'ia2', 'ms') loop
    x := public._dm_find(r.key, p_name);
    if x is null then continue; end if;
    if r.kind = 'sp' then
      pc := public._dm_pin_col('sp', 'students');
      ok := false; res := 'no code column';
      if pc is not null then
        snap := public._dm_snap('sp', array['events', 'sessions'], 'student_id', x);
        declare un text; dn text; cand text; typed text; sl text;
        begin
          select s.username, s.display_name into un, dn from sp.students s where s.id::text = x;
          sl := case when public._dm_col('sp', 'students', 'salt') then encode(gen_random_bytes(16), 'hex') end;
          <<tries>>
          foreach cand in array public._dm_sp_pin_values(p_pin, un, un, x, dn, sl) loop
            begin
              execute format('update sp.students set %I = $2 where id::text = $1', pc) using x, cand;
              if sl is not null then update sp.students set salt = sl where id::text = x; end if;
              perform public._dm_sp_unlock(x);
              foreach typed in array array_remove(array[un, dn], null) loop
                res := public._dm_sp_result(r.src, typed, p_pin);
                if res in ('ok', 'not_enrolled') then ok := true; exit; end if;
              end loop;
              if not ok then raise exception 'retry'; end if;
            exception when others then
              if sqlerrm <> 'retry' then res := sqlerrm; end if;
            end;
            exit tries when ok;
          end loop;
        end;
        perform public._dm_unsnap('sp', snap, 'student_id', x);
      end if;
      if ok then done := done || 'Lock & Launch'::text;
      else bad := bad || ('Lock & Launch (sign-in check said: ' || coalesce(res, '?') || ')'); end if;
      continue;
    end if;
    sch := case when r.kind = 'sp' then 'sp' else 'public' end;
    tbl := case r.kind when 'sp' then 'students' else r.src || 'students' end;
    keycol := case when r.kind in ('ia2', 'ms') then 'username' else 'id' end;
    pc := public._dm_pin_col(sch, tbl);
    if pc is null then bad := bad || r.label; continue; end if;
    execute format('select %I::text from %I.%I where %I::text = $1', pc, sch, tbl, keycol) into cur using x;
    how := case when cur like '$2%' then 'bf' when cur ~ '^[0-9a-f]{64}$' then 'sha256'
                when r.kind = 'ms' then 'bf' else 'plain' end;
    ok := false;
    stabs := case r.kind when 'sp' then array['events', 'sessions']
                         when 'ela' then array(select t from public._dm_tables('public', 'ela_', 'student_id') t where t not in ('ela_students', 'ela_results'))
                         when 'ia2' then array(select t from public._dm_tables('public', 'ia2_', 'username') t where t <> 'ia2_students')
                         else '{}'::text[] end;
    snap := public._dm_snap(sch, stabs, case when r.kind = 'ia2' then 'username' else 'student_id' end, x);
    begin
      execute format('update %I.%I set %I = $2 where %I::text = $1', sch, tbl, pc, keycol) using x, public._dm_pin_value(how, p_pin, null);
      if r.kind = 'sp' then
        select username into lg from sp.students where id::text = x;
        res := public._dm_sp_result('workshop', lg, p_pin);
        if res in ('bad_login', 'error', 'unknown', 'locked') then
          res := public._dm_sp_result('lockandlaunch', lg, p_pin);
        end if;
        if res in ('bad_login', 'error', 'unknown', 'locked') then raise exception 'retry'; end if;
      elsif r.kind in ('ela', 'ia2') then
        select username into lg from (select username from public.ela_students where r.kind = 'ela' and id::text = x
                                      union all select x where r.kind = 'ia2') q;
        if not public._dm_try_login(r.key, r.kind, lg, p_pin) then raise exception 'retry'; end if;
      end if;
      ok := true;
    exception when others then ok := false;
    end;
    perform public._dm_unsnap(sch, snap, case when r.kind = 'ia2' then 'username' else 'student_id' end, x);
    if ok then
      done := done || case when r.kind = 'sp' then 'Lock & Launch' else r.label end;
      if r.kind = 'ms' then
        update public.ms_students set fails = 0, locked_until = null where username = x;
      end if;
    else
      bad := bad || case when r.kind = 'sp' then 'Lock & Launch' else r.label end;
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'done', to_jsonb(done), 'failed', to_jsonb(bad));
end $$;

------------------------------------------------------------------------------------------------
-- 5c. Clean-up: version 1.0/1.1 wrongly used "lockandlaunch" as a program name in the Workshop's tables
------------------------------------------------------------------------------------------------
do $$ declare et text := public._dm_sp_enroll_table(); ec text := public._dm_sp_enroll_col(); begin
  if et is not null then execute format('delete from sp.%I where program = ''lockandlaunch''', et); end if;
  if ec is not null then execute format('update sp.students set %I = array_remove(%I, ''lockandlaunch'')', ec, ec); end if;
  if public._dm_tbl('sp', 'progress') then delete from sp.progress where program = 'lockandlaunch' and data = '{}'::jsonb; end if;
exception when others then null;
end $$;

------------------------------------------------------------------------------------------------
-- 5d. ONLY THE PROGRAMS YOU TICK: every sign-in checks the student's ticks on the portal
------------------------------------------------------------------------------------------------
-- true when the student may use program k (no portal button for k, or not on the portal list: the
-- program decides as before)
create or replace function public._dm_gate_ok(k text, p_name text) returns boolean
language plpgsql stable security definer set search_path = public, extensions as $$
declare pids uuid[] := public._dm_pids(k); progs uuid[];
begin
  if cardinality(pids) = 0 then return true; end if;
  select coalesce(programs, '{}'::uuid[]) into progs from public.portal_students
   where public._dm_norm(name) = public._dm_norm(p_name) or lower(trim(name)) = lower(trim(p_name))
   order by (public._dm_norm(name) = public._dm_norm(p_name)) desc limit 1;
  if not found then return true; end if;
  return progs && pids;
end $$;

-- Programs that sign in with the portal's list: put a tick check in front of each one's sign-in.
-- (The original sign-in is kept, renamed _gate_<name>. Running this file again is safe. If you ever run
-- one of those programs' own setup files again, run this file again afterwards.)
do $gate1$
declare g record; f regprocedure; rt text; wrapped boolean;
begin
  for g in select * from (values ('finance_login', 'compound'), ('margin_login', 'margin'), ('stage_login', 'encore'),
                                 ('gizmo_login', 'gizmo'), ('kirsten_login', 'passage-west'), ('winter_login', 'winter'),
                                 ('schoolhouse_login', 'schoolhouse')) v(fn, k) loop
    f := to_regprocedure('public.' || g.fn || '(text,text)');
    if f is null then continue; end if;
    if (select proargnames from pg_proc where oid = f) is distinct from array['p_name', 'p_pin'] then continue; end if;
    wrapped := coalesce(obj_description(f, 'pg_proc'), '') = 'dash tick check';
    if not wrapped then
      execute format('drop function if exists public.%I(text, text)', '_gate_' || g.fn);
      execute format('alter function public.%I(text, text) rename to %I', g.fn, '_gate_' || g.fn);
      execute format('revoke all on function public.%I(text, text) from public, anon, authenticated', '_gate_' || g.fn);
    end if;
    select format_type(prorettype, null) into rt from pg_proc where oid = to_regprocedure('public._gate_' || g.fn || '(text,text)');
    if rt not in ('json', 'jsonb') then continue; end if;
    execute format($f$
      create or replace function public.%I(p_name text, p_pin text) returns %s
      language plpgsql security definer set search_path = public, extensions as $b$
      begin
        if not public._dm_gate_ok(%L, p_name) then
          return %s_build_object('ok', false, 'error', 'access');
        end if;
        return public.%I(p_name, p_pin);
      end $b$ $f$, g.fn, rt, g.k, rt, '_gate_' || g.fn);
    execute format('comment on function public.%I(text, text) is %L', g.fn, 'dash tick check');
    execute format('grant execute on function public.%I(text, text) to anon, authenticated', g.fn);
  end loop;
end $gate1$;

-- The Workshop and Lock & Launch: the pages now say which of the two is signing in (p_app).
do $gate2$
declare rt text;
begin
  if to_regprocedure('public.sch_student_login(text,text,text)') is null then return; end if;
  select format_type(prorettype, null) into rt from pg_proc where oid = to_regprocedure('public.sch_student_login(text,text,text)');
  if rt not in ('json', 'jsonb') then return; end if;
  execute format($f$
    create or replace function public.sch_student_login(p_username text, p_pin text, p_program text, p_app text) returns %s
    language plpgsql security definer set search_path = public, extensions as $b$
    declare nm text; sid uuid;
    begin
      if p_app in ('workshop', 'lockandlaunch') then
        select id, coalesce(nullif(display_name, ''), username) into sid, nm from sp.students
         where lower(username) = lower(trim(p_username)) or public._dm_norm(display_name) = public._dm_norm(p_username) limit 1;
        if nm is not null and not public._dm_gate_ok(p_app, nm) then
          return %s_build_object('ok', false, 'error', 'not_enrolled');
        end if;
        -- ticked on the portal: make sure his account lists this program, so the older check lets him in
        if sid is not null and coalesce(p_program, '') <> '' then
          update sp.students set programs = array_append(programs, p_program)
           where id = sid and not (p_program = any (coalesce(programs, '{}')));
        end if;
      end if;
      return public.sch_student_login(p_username, p_pin, p_program);
    end $b$ $f$, rt, rt);
  grant execute on function public.sch_student_login(text, text, text, text) to anon, authenticated;
end $gate2$;

-- Folio, Investor Academy and Math Studio: their sign-ins check the tick too.
do $gate3$
declare f regprocedure; rt text;
begin
  -- Folio: ela_sign_in(p_username, p_pin, p_device)
  f := to_regprocedure('public.ela_sign_in(text,text,text)');
  if f is not null and (select proargnames from pg_proc where oid = f) = array['p_username', 'p_pin', 'p_device'] then
    if coalesce(obj_description(f, 'pg_proc'), '') <> 'dash tick check' then
      drop function if exists public._gate_ela_sign_in(text, text, text);
      alter function public.ela_sign_in(text, text, text) rename to _gate_ela_sign_in;
      revoke all on function public._gate_ela_sign_in(text, text, text) from public, anon, authenticated;
    end if;
    select format_type(prorettype, null) into rt from pg_proc where oid = to_regprocedure('public._gate_ela_sign_in(text,text,text)');
    if rt in ('json', 'jsonb') then
      execute format($f$
        create or replace function public.ela_sign_in(p_username text, p_pin text, p_device text) returns %s
        language plpgsql security definer set search_path = public, extensions as $b$
        declare nm text;
        begin
          select coalesce(display_name, username) into nm from public.ela_students where lower(username) = lower(trim(p_username)) limit 1;
          if nm is not null and public._dm_paused('folio', nm) then
            return %s_build_object('ok', false, 'error', 'This program isn’t turned on for you. Ask your teacher.');
          end if;
          return public._gate_ela_sign_in(p_username, p_pin, p_device);
        end $b$ $f$, rt, rt);
      comment on function public.ela_sign_in(text, text, text) is 'dash tick check';
      grant execute on function public.ela_sign_in(text, text, text) to anon, authenticated;
    end if;
  end if;

  -- Investor Academy: ia2_login(u, p)
  f := to_regprocedure('public.ia2_login(text,text)');
  if f is not null and (select proargnames from pg_proc where oid = f) = array['u', 'p'] then
    if coalesce(obj_description(f, 'pg_proc'), '') <> 'dash tick check' then
      drop function if exists public._gate_ia2_login(text, text);
      alter function public.ia2_login(text, text) rename to _gate_ia2_login;
      revoke all on function public._gate_ia2_login(text, text) from public, anon, authenticated;
    end if;
    select format_type(prorettype, null) into rt from pg_proc where oid = to_regprocedure('public._gate_ia2_login(text,text)');
    execute format($f$
      create or replace function public.ia2_login(u text, p text) returns %s
      language plpgsql security definer set search_path = public, extensions as $b$
      declare nm text;
      begin
        select coalesce(nullif(display_name, ''), username) into nm from public.ia2_students where username = lower(trim(u)) limit 1;
        if nm is not null and public._dm_paused('investor-academy', nm) then
          raise exception 'This program isn’t turned on for you. Ask your teacher.';
        end if;
        return public._gate_ia2_login(u, p);
      end $b$ $f$, rt);
    comment on function public.ia2_login(text, text) is 'dash tick check';
    grant execute on function public.ia2_login(text, text) to anon, authenticated;
  end if;

  -- Math Studio: ms_api(p) — sign-in, and students who are still signed in
  f := to_regprocedure('public.ms_api(jsonb)');
  if f is not null and (select proargnames from pg_proc where oid = f) = array['p'] then
    if coalesce(obj_description(f, 'pg_proc'), '') <> 'dash tick check' then
      drop function if exists public._gate_ms_api(jsonb);
      alter function public.ms_api(jsonb) rename to _gate_ms_api;
      revoke all on function public._gate_ms_api(jsonb) from public, anon, authenticated;
    end if;
    create or replace function public.ms_api(p jsonb) returns jsonb
    language plpgsql security definer set search_path = public, extensions as $b$
    declare nm text; act text := coalesce(p->>'action', '');
    begin
      if act = 'signin' then
        select name into nm from public.ms_students where username = lower(trim(coalesce(p->>'user', '')));
      elsif act in ('me', 'sync') then
        select st.name into nm from public.ms_students st join public.ms_sessions se on se.username = st.username
         where se.token::text = coalesce(p->>'token', '');
      end if;
      if nm is not null and public._dm_paused('math-studio', nm) then
        return jsonb_build_object('ok', false, 'signedOut', act <> 'signin', 'error', 'This program isn’t turned on for you. Ask your teacher.');
      end if;
      return public._gate_ms_api(p);
    end $b$;
    comment on function public.ms_api(jsonb) is 'dash tick check';
    grant execute on function public.ms_api(jsonb) to anon, authenticated;
  end if;
end $gate3$;

------------------------------------------------------------------------------------------------
-- 6. Who may call what
------------------------------------------------------------------------------------------------
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and (p.proname like '\_dm\_%' or p.proname like 'dash\_student%' or p.proname in ('dash_portal_map', 'dash_set_code', 'dash_student_pause')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;
grant execute on function public.dash_students(text) to anon, authenticated;
grant execute on function public.dash_student_add(text, text, text, text) to anon, authenticated;
grant execute on function public.dash_student_remove(text, text, text) to anon, authenticated;
grant execute on function public.dash_portal_map(text) to anon, authenticated;
grant execute on function public.dash_student_remove_by_name(text, text, text, boolean) to anon, authenticated;
grant execute on function public.dash_set_code(text, text, text) to anon, authenticated;
grant execute on function public.dash_student_pause(text, text, text) to anon, authenticated;

------------------------------------------------------------------------------------------------
-- 7. What was found (a small table appears below when you press Run)
------------------------------------------------------------------------------------------------
select p.label as program,
       case when p.kind = 'external' then 'managed by the dashboard page'
            when public._dm_installed(p.key) then 'ready' else 'not in this database (skipped)' end as status,
       cardinality(public._dm_pids(p.key)) as portal_buttons,
       case when p.kind = 'sp' then 'program list: ' || coalesce('sp.' || public._dm_sp_enroll_table(), 'sp.students.' || public._dm_sp_enroll_col(), 'saved work only')
            when p.kind <> 'external' and public._dm_installed(p.key) then
              (select jsonb_array_length(public._dm_list(p.key))::text || ' students now') end as note
  from public._dm_programs() p;

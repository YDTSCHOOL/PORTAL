-- FOLIO 5: database setup for the SCHOOL Supabase project (version 1.0, Dec 2026).
-- Folio 5 is the 5th-6th grade version of Folio. It keeps its OWN students, separate from Folio
-- (Folio uses tables and functions that start with ela_; Folio 5 uses f5_).
-- This has ALREADY been run on the SCHOOL project. You only need it again to rebuild Folio 5
-- somewhere new. Paste the whole file into Supabase > SQL Editor > New query, then press Run.
-- Safe to run again: it creates tables only if they are missing and replaces the functions.
--
-- The teacher code lives in f5_settings as a one-way hash (it cannot be read back, only replaced).
-- On a brand-new database, set it once with:
--   insert into public.f5_settings(id, teacher_code_hash)
--   values (1, extensions.crypt('YOUR-CODE', extensions.gen_salt('bf')))
--   on conflict (id) do update set teacher_code_hash = excluded.teacher_code_hash;

set search_path = public, extensions;
create extension if not exists pgcrypto with schema extensions;

------------------------------------------------------------------------------------------------
-- Tables (row level security on, no policies: the web page can only use the functions below)
------------------------------------------------------------------------------------------------
create table if not exists public.f5_settings (
  id integer default 1 not null,
  teacher_code_hash text not null,
  constraint f5_settings_pkey PRIMARY KEY (id),
  constraint f5_settings_id_check CHECK ((id = 1))
);
alter table public.f5_settings enable row level security;

create table if not exists public.f5_students (
  id uuid default gen_random_uuid() not null,
  username text not null,
  display_name text not null,
  pin_hash text not null,
  current_lesson integer default 1 not null,
  total_score integer default 0 not null,
  state jsonb,
  created_at timestamp with time zone default now() not null,
  shop jsonb default '{}'::jsonb not null,
  constraint f5_students_username_key UNIQUE (username),
  constraint f5_students_pkey PRIMARY KEY (id)
);
alter table public.f5_students enable row level security;

create table if not exists public.f5_sessions (
  id uuid default gen_random_uuid() not null,
  student_id uuid not null,
  signed_in_at timestamp with time zone default now() not null,
  signed_out_at timestamp with time zone,
  last_seen_at timestamp with time zone default now() not null,
  device text,
  constraint f5_sessions_pkey PRIMARY KEY (id),
  constraint f5_sessions_student_id_fkey FOREIGN KEY (student_id) REFERENCES f5_students(id) ON DELETE CASCADE
);
alter table public.f5_sessions enable row level security;

create table if not exists public.f5_tokens (
  token uuid default gen_random_uuid() not null,
  student_id uuid not null,
  session_id uuid,
  expires_at timestamp with time zone default (now() + '12:00:00'::interval) not null,
  constraint f5_tokens_pkey PRIMARY KEY (token),
  constraint f5_tokens_session_id_fkey FOREIGN KEY (session_id) REFERENCES f5_sessions(id) ON DELETE CASCADE,
  constraint f5_tokens_student_id_fkey FOREIGN KEY (student_id) REFERENCES f5_students(id) ON DELETE CASCADE
);
alter table public.f5_tokens enable row level security;

create table if not exists public.f5_results (
  id uuid default gen_random_uuid() not null,
  student_id uuid not null,
  lesson_num integer not null,
  score integer,
  comp integer,
  spell integer,
  gram integer,
  writ integer,
  details jsonb,
  writing text,
  minutes integer,
  completed_at timestamp with time zone default now() not null,
  constraint f5_results_student_id_lesson_num_key UNIQUE (student_id, lesson_num),
  constraint f5_results_pkey PRIMARY KEY (id),
  constraint f5_results_student_id_fkey FOREIGN KEY (student_id) REFERENCES f5_students(id) ON DELETE CASCADE
);
alter table public.f5_results enable row level security;

------------------------------------------------------------------------------------------------
-- Helpers (not callable from a web page)
------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.f5_coins_earned(p_student uuid)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
  select coalesce(sum(coalesce(writ, 0)), 0)::int from f5_results
   where student_id = p_student
     and coalesce(comp, 0) + coalesce(spell, 0) + coalesce(gram, 0) = score;
$function$;
revoke all on function public.f5_coins_earned(p_student uuid) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_payload(p_student uuid, p_token uuid)
RETURNS json LANGUAGE sql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
  select json_build_object(
    'ok', true, 'token', p_token, 'name', s.display_name,
    'current_lesson', s.current_lesson, 'total_score', s.total_score, 'state', s.state,
    'shop', coalesce(s.shop, '{}'::jsonb),
    'results', coalesce((select json_agg(json_build_object(
        'lesson_num', r.lesson_num, 'score', r.score, 'comp', r.comp, 'spell', r.spell,
        'gram', r.gram, 'writ', r.writ, 'completed_at', r.completed_at) order by r.lesson_num)
      from f5_results r where r.student_id = s.id), '[]'::json))
  from f5_students s where s.id = p_student;
$function$;
revoke all on function public.f5_payload(p_student uuid, p_token uuid) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_t_check(p_code text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  if not exists (select 1 from f5_settings where teacher_code_hash = extensions.crypt(coalesce(p_code,''), teacher_code_hash)) then
    raise exception 'Teacher code is not correct.';
  end if;
end; $function$;
revoke all on function public.f5_t_check(p_code text) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_token_student(p_token uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare v uuid; vs uuid;
begin
  select student_id, session_id into v, vs from f5_tokens where token = p_token and expires_at > now();
  if v is null then raise exception 'SESSION_ENDED'; end if;
  update f5_sessions set last_seen_at = now() where id = vs;
  update f5_tokens set expires_at = now() + interval '12 hours' where token = p_token;
  return v;
end; $function$;
revoke all on function public.f5_token_student(p_token uuid) from public, anon, authenticated;

------------------------------------------------------------------------------------------------
-- Student functions (the web page calls these)
------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.f5_sign_in(p_username text, p_pin text, p_device text DEFAULT ''::text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare s f5_students; sid uuid; t uuid;
begin
  select * into s from f5_students where username = lower(trim(p_username));
  if not found or s.pin_hash <> extensions.crypt(coalesce(p_pin,''), s.pin_hash) then
    return json_build_object('ok', false, 'error', 'Username or PIN is not correct.');
  end if;
  update f5_sessions set signed_out_at = last_seen_at where student_id = s.id and signed_out_at is null;
  delete from f5_tokens where student_id = s.id;
  insert into f5_sessions(student_id, device) values (s.id, left(coalesce(p_device,''), 200)) returning id into sid;
  insert into f5_tokens(student_id, session_id) values (s.id, sid) returning token into t;
  return f5_payload(s.id, t);
end; $function$;
revoke all on function public.f5_sign_in(p_username text, p_pin text, p_device text) from public, anon, authenticated;
grant execute on function public.f5_sign_in(p_username text, p_pin text, p_device text) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_complete_lesson(p_token uuid, p_lesson integer, p_score integer, p_comp integer, p_spell integer, p_gram integer, p_writ integer, p_details jsonb, p_writing text, p_minutes integer)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare v uuid; cur int; old int; sc int;
begin
  v := f5_token_student(p_token);
  select current_lesson into cur from f5_students where id = v;
  if p_lesson <> cur then return f5_payload(v, p_token); end if;
  sc := least(greatest(coalesce(p_score,0), 0), 100);
  select score into old from f5_results where student_id = v and lesson_num = p_lesson;
  insert into f5_results(student_id, lesson_num, score, comp, spell, gram, writ, details, writing, minutes)
  values (v, p_lesson, sc, p_comp, p_spell, p_gram, p_writ, p_details, p_writing, p_minutes)
  on conflict (student_id, lesson_num) do update set
    score = excluded.score, comp = excluded.comp, spell = excluded.spell, gram = excluded.gram,
    writ = excluded.writ, details = excluded.details, writing = excluded.writing,
    minutes = excluded.minutes, completed_at = now();
  update f5_students
     set total_score = total_score + sc - coalesce(old, 0),
         current_lesson = p_lesson + 1,
         state = null
   where id = v;
  return f5_payload(v, p_token);
end; $function$;
revoke all on function public.f5_complete_lesson(p_token uuid, p_lesson integer, p_score integer, p_comp integer, p_spell integer, p_gram integer, p_writ integer, p_details jsonb, p_writing text, p_minutes integer) from public, anon, authenticated;
grant execute on function public.f5_complete_lesson(p_token uuid, p_lesson integer, p_score integer, p_comp integer, p_spell integer, p_gram integer, p_writ integer, p_details jsonb, p_writing text, p_minutes integer) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_ping(p_token uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  perform f5_token_student(p_token);
  return json_build_object('ok', true);
end; $function$;
revoke all on function public.f5_ping(p_token uuid) from public, anon, authenticated;
grant execute on function public.f5_ping(p_token uuid) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_resume(p_token uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare v uuid;
begin
  v := f5_token_student(p_token);
  return f5_payload(v, p_token);
end; $function$;
revoke all on function public.f5_resume(p_token uuid) from public, anon, authenticated;
grant execute on function public.f5_resume(p_token uuid) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_save_state(p_token uuid, p_state jsonb)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare v uuid;
begin
  v := f5_token_student(p_token);
  update f5_students set state = p_state where id = v;
  return json_build_object('ok', true);
end; $function$;
revoke all on function public.f5_save_state(p_token uuid, p_state jsonb) from public, anon, authenticated;
grant execute on function public.f5_save_state(p_token uuid, p_state jsonb) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_shop_save(p_token uuid, p_shop jsonb)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare v uuid; old jsonb; new_spent int; old_spent int; earned int;
begin
  v := f5_token_student(p_token);
  if p_shop is null or jsonb_typeof(p_shop) <> 'object' then raise exception 'Bad shop data.'; end if;
  if length(p_shop::text) > 30000 then raise exception 'Shop data is too large.'; end if;
  select coalesce(shop, '{}'::jsonb) into old from f5_students where id = v;
  old_spent := coalesce(nullif(old->>'spent', '')::int, 0);
  new_spent := greatest(coalesce(nullif(p_shop->>'spent', '')::int, 0), old_spent);
  earned := f5_coins_earned(v);
  if new_spent > earned then
    return json_build_object('ok', false, 'error', 'Not enough coins.', 'shop', old);
  end if;
  update f5_students set shop = p_shop || jsonb_build_object('spent', new_spent) where id = v;
  return json_build_object('ok', true, 'shop', p_shop || jsonb_build_object('spent', new_spent));
end; $function$;
revoke all on function public.f5_shop_save(p_token uuid, p_shop jsonb) from public, anon, authenticated;
grant execute on function public.f5_shop_save(p_token uuid, p_shop jsonb) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_sign_out(p_token uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  update f5_sessions set signed_out_at = now(), last_seen_at = now()
   where id = (select session_id from f5_tokens where token = p_token);
  delete from f5_tokens where token = p_token;
  return json_build_object('ok', true);
end; $function$;
revoke all on function public.f5_sign_out(p_token uuid) from public, anon, authenticated;
grant execute on function public.f5_sign_out(p_token uuid) to anon, authenticated;

------------------------------------------------------------------------------------------------
-- Teacher functions (teacher.html calls these; each one checks the teacher code)
------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.f5_t_add_student(p_code text, p_username text, p_name text, p_pin text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare u text := lower(trim(coalesce(p_username,''))); nid uuid;
begin
  perform f5_t_check(p_code);
  if u !~ '^[a-z0-9._-]{3,30}$' then raise exception 'Username must be 3 to 30 letters or numbers, with no spaces.'; end if;
  if coalesce(p_pin,'') !~ '^[0-9]{4,8}$' then raise exception 'PIN must be 4 to 8 digits.'; end if;
  if exists (select 1 from f5_students where username = u) then raise exception 'That username is already taken.'; end if;
  insert into f5_students(username, display_name, pin_hash)
  values (u, coalesce(nullif(trim(p_name),''), u), extensions.crypt(p_pin, extensions.gen_salt('bf')))
  returning id into nid;
  return json_build_object('ok', true, 'id', nid);
end; $function$;
revoke all on function public.f5_t_add_student(p_code text, p_username text, p_name text, p_pin text) from public, anon, authenticated;
grant execute on function public.f5_t_add_student(p_code text, p_username text, p_name text, p_pin text) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_t_delete_student(p_code text, p_student uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  perform f5_t_check(p_code);
  delete from f5_students where id = p_student;
  return json_build_object('ok', true);
end; $function$;
revoke all on function public.f5_t_delete_student(p_code text, p_student uuid) from public, anon, authenticated;
grant execute on function public.f5_t_delete_student(p_code text, p_student uuid) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_t_overview(p_code text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  perform f5_t_check(p_code);
  return (select coalesce(json_agg(x order by x.display_name), '[]'::json) from (
    select s.id, s.username, s.display_name, s.current_lesson, s.total_score,
      (select count(*) from f5_results r where r.student_id = s.id) as lessons_done,
      (select round(avg(r.score)) from f5_results r where r.student_id = s.id) as avg_score,
      (select max(z.last_seen_at) from f5_sessions z where z.student_id = s.id) as last_seen,
      (s.state is not null) as in_lesson
    from f5_students s) x);
end; $function$;
revoke all on function public.f5_t_overview(p_code text) from public, anon, authenticated;
grant execute on function public.f5_t_overview(p_code text) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_t_student(p_code text, p_student uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  perform f5_t_check(p_code);
  if not exists (select 1 from f5_students where id = p_student) then raise exception 'Student not found.'; end if;
  return json_build_object(
    'student', (select row_to_json(t) from (select id, username, display_name, current_lesson, total_score, state, created_at, shop
                from f5_students where id = p_student) t),
    'results', coalesce((select json_agg(r order by r.lesson_num) from (
                select lesson_num, score, comp, spell, gram, writ, details, writing, minutes, completed_at
                from f5_results where student_id = p_student) r), '[]'::json),
    'sessions', coalesce((select json_agg(z order by z.signed_in_at desc) from (
                select signed_in_at, signed_out_at, last_seen_at from f5_sessions
                where student_id = p_student order by signed_in_at desc limit 300) z), '[]'::json));
end; $function$;
revoke all on function public.f5_t_student(p_code text, p_student uuid) from public, anon, authenticated;
grant execute on function public.f5_t_student(p_code text, p_student uuid) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.f5_t_update_student(p_code text, p_student uuid, p_name text DEFAULT NULL::text, p_pin text DEFAULT NULL::text, p_lesson integer DEFAULT NULL::integer)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
begin
  perform f5_t_check(p_code);
  if p_name is not null and trim(p_name) <> '' then
    update f5_students set display_name = trim(p_name) where id = p_student;
  end if;
  if p_pin is not null then
    if p_pin !~ '^[0-9]{4,8}$' then raise exception 'PIN must be 4 to 8 digits.'; end if;
    update f5_students set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf')) where id = p_student;
  end if;
  if p_lesson is not null then
    update f5_students set current_lesson = least(greatest(p_lesson, 1), 121), state = null where id = p_student;
  end if;
  return json_build_object('ok', true);
end; $function$;
revoke all on function public.f5_t_update_student(p_code text, p_student uuid, p_name text, p_pin text, p_lesson integer) from public, anon, authenticated;
grant execute on function public.f5_t_update_student(p_code text, p_student uuid, p_name text, p_pin text, p_lesson integer) to anon, authenticated;

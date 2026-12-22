-- USERNAMES FOR THE PORTAL AND AMERICAN HISTORY
-- Run this once in Supabase (SCHOOL project > SQL Editor). Safe to run again.
-- Adds a username to each portal student. Boys sign in with their username and 4-digit code.
-- Students who don't have a username yet keep signing in with their name. In American History, a boy who has one must use it.
-- No codes are in this file. The codes go in the separate private file, which is never put on GitHub.

set search_path = public, extensions;
create extension if not exists pgcrypto with schema extensions;

alter table public.portal_students add column if not exists username text;
create unique index if not exists portal_students_username_uq
  on public.portal_students (lower(username)) where username is not null;

-- Portal sign-in: username or name, then the 4-digit code.
-- Looks up the username and hands the real name to the portal's own sign-in, so lockouts and
-- everything else work exactly as before.
create or replace function public.portal_login_u(p_login text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare nm text; v text := regexp_replace(trim(coalesce(p_login,'')), '\s+', ' ', 'g');
begin
  select name into nm from public.portal_students where lower(username) = lower(v) limit 1;
  return (public.portal_login(p_name => coalesce(nm, v), p_pin => p_pin))::json;
end $$;
grant execute on function public.portal_login_u(text, text) to anon, authenticated;

-- Principal: usernames for the portal's student list
create or replace function public.portal_usernames(p_pass text) returns json
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  return json_build_object('ok',true,'users',(select coalesce(json_object_agg(id::text, username),'{}'::json)
                                               from public.portal_students where username is not null));
end $$;
grant execute on function public.portal_usernames(text) to anon, authenticated;

-- Principal: set or clear one student's username (letters and numbers only, no two the same)
create or replace function public.portal_set_username(p_pass text, p_id uuid, p_username text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(coalesce(p_username,'')));
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  if u = '' then update public.portal_students set username = null where id = p_id; return json_build_object('ok',true); end if;
  if u !~ '^[a-z0-9]{3,30}$' then
    return json_build_object('ok',false,'error','A username can only have letters and numbers (3 or more).'); end if;
  if exists (select 1 from public.portal_students where lower(username) = u and id <> p_id) then
    return json_build_object('ok',false,'error','Another student already has the username '||u||'.'); end if;
  update public.portal_students set username = u where id = p_id;
  if not found then return json_build_object('ok',false,'error','That student is not on the list.'); end if;
  return json_build_object('ok',true);
end $$;
grant execute on function public.portal_set_username(text, uuid, text) to anon, authenticated;

-- The history sign-in (hist_login) lives only in setup.sql, so running this file can never bring back an older copy.

-- Sign-in codes on the teacher page: name, username and code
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

grant execute on function public.hist_t_codes(text, text) to anon, authenticated;

select 'Usernames are set up' as result;

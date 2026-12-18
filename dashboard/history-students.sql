-- American History on the School Dashboard's "Add / remove students" page.
-- Safe to run again any time. Changes nothing about how boys sign in to American History.
-- Remove = his row moves to hist_students_off (all saved work kept); adding him back moves it back.

create table if not exists public.hist_students_off (like public.hist_students including defaults);
alter table public.hist_students_off add column if not exists removed_at timestamptz not null default now();
alter table public.hist_students_off enable row level security;
revoke all on public.hist_students_off from anon, authenticated;

create or replace function public._hist_pids() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id), '{}'::uuid[]) from public.portal_programs where url ilike '%/history/%'
$$;

create or replace function public.dash_hist_list(p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._dm_admin(p_pass);
  return jsonb_build_object('ok', true, 'students', (
    select coalesce(jsonb_agg(jsonb_build_object('id', hs.student_id, 'name', ps.name, 'grade', hs.grade, 'login', ps.username)
                              order by hs.grade, lower(ps.name)), '[]'::jsonb)
      from public.hist_students hs join public.portal_students ps on ps.id::text = hs.student_id
     where not coalesce(hs.demo, false)));
end $$;

create or replace function public.dash_hist_add(p_pass text, p_name text, p_pin text, p_grade text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare nm text; pin text; sid uuid; made boolean := false; back boolean := false; g text := nullif(trim(coalesce(p_grade, '')), '');
begin
  perform public._dm_admin(p_pass);
  nm := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  pin := nullif(trim(coalesce(p_pin, '')), '');
  if nm = '' then raise exception 'Type the student''s name.'; end if;
  if pin is not null and pin !~ '^[0-9]{4}$' then raise exception 'The code must be exactly 4 numbers.'; end if;
  if g is not null and g not in ('7', '8') then raise exception 'Pick 7th or 8th grade.'; end if;

  select id into sid from public.portal_students where public._dm_norm(name) = public._dm_norm(nm) limit 1;
  if sid is not null and exists (select 1 from public.hist_students where student_id = sid::text) then
    return jsonb_build_object('ok', true, 'message', nm || ' is already in American History.');
  end if;
  if sid is not null and exists (select 1 from public.hist_students_off where student_id = sid::text) then
    insert into public.hist_students
      select (jsonb_populate_record(null::public.hist_students, to_jsonb(o) || case when g is null then '{}'::jsonb else jsonb_build_object('grade', g) end)).*
        from public.hist_students_off o where o.student_id = sid::text;
    delete from public.hist_students_off where student_id = sid::text;
    back := true;
  else
    if g is null then raise exception 'Pick 7th or 8th grade for %.', nm; end if;
    if sid is null then
      if pin is null then raise exception 'Type a 4-number code for %.', nm; end if;
      sid := gen_random_uuid(); made := true;
      insert into public.portal_students(id, name, pin_hash, programs, fails)
        values (sid, nm, crypt(pin, gen_salt('bf')), '{}'::uuid[], 0);
    end if;
    insert into public.hist_students(student_id, grade) values (sid::text, g);
  end if;
  update public.portal_students
     set programs = array(select distinct x from unnest(coalesce(programs, '{}'::uuid[]) || public._hist_pids()) x)
   where id = sid;
  if made then
    insert into public.hist_codes(student_id, code) values (sid::text, pin)
      on conflict (student_id) do update set code = excluded.code, updated_at = now();
  end if;
  return jsonb_build_object('ok', true, 'message', case
    when back then nm || ' is back in American History with his saved work. He keeps his same code.'
    when made then nm || ' is added to American History (' || g || 'th grade). He signs in with his name and the code ' || pin || '.'
    else nm || ' is added to American History (' || g || 'th grade). He already had a code, so he keeps using his same code.' end);
end $$;

create or replace function public.dash_hist_remove(p_pass text, p_id text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare nm text;
begin
  perform public._dm_admin(p_pass);
  select ps.name into nm from public.portal_students ps where ps.id::text = p_id;
  if not exists (select 1 from public.hist_students where student_id = p_id) then
    raise exception 'He isn''t in American History.';
  end if;
  delete from public.hist_students_off where student_id = p_id;
  insert into public.hist_students_off
    select (jsonb_populate_record(null::public.hist_students_off, to_jsonb(h) || jsonb_build_object('removed_at', now()))).* from public.hist_students h where h.student_id = p_id;
  delete from public.hist_students where student_id = p_id;
  delete from public.hist_sessions where student_id = p_id;
  update public.portal_students
     set programs = array(select x from unnest(coalesce(programs, '{}'::uuid[])) x where not (x = any(public._hist_pids())))
   where id::text = p_id;
  return jsonb_build_object('ok', true, 'message', coalesce(nm, 'He') || ' is taken out of American History. His saved work is kept.');
end $$;

revoke all on function public.dash_hist_list(text), public.dash_hist_add(text, text, text, text), public.dash_hist_remove(text, text) from public;
grant execute on function public.dash_hist_list(text), public.dash_hist_add(text, text, text, text), public.dash_hist_remove(text, text) to anon, authenticated;
revoke all on function public._hist_pids() from public, anon, authenticated;

select 'American History is on the dashboard' as result;

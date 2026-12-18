-- AMERICAN HISTORY: Teacher's Edition log (Dec 2026). Paste into Supabase > SQL Editor > New query and press Run.
-- Safe to run again. Lets the Teacher's Edition write to the activity log the principal sees.
set search_path = public, extensions;
create or replace function public.hist_t_te(p_pass text, p_grade text, p_detail text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.hist_role(p_pass);
begin
  if r is null then return json_build_object('ok',false,'error','pass'); end if;
  insert into public.hist_tlog(grade, who, kind, detail)
    values (case when p_grade in ('7','8') then p_grade else null end, r, 'te', 'Teacher''s Edition: '||left(coalesce(p_detail,''),200));
  return json_build_object('ok',true);
end $$;
grant execute on function public.hist_t_te(text,text,text) to anon, authenticated;
select 'Teacher''s Edition log is set up' as result;

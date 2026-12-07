-- PRINCIPAL DASHBOARD: setup for the LEARNING-HUB Supabase project (version 1.0).
-- Lets the principal dashboard show Learning Hub students. Read-only.
-- Before running: replace PASTE_KEY_HERE below with the dash_hub_key shown when dashboard/setup.sql ran in SCHOOL.
-- Paste into Supabase (Learning-Hub project) > SQL Editor > New query, then press Run. Safe to run again.

insert into public.hub_settings(key, value) values ('dash_key', 'PASTE_KEY_HERE')
  on conflict (key) do update set value = excluded.value;

create or replace function public.hub_dash(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if p_key is null or p_key = 'PASTE_KEY_HERE' or p_key <> (select value from public.hub_settings where key = 'dash_key') then
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object('ok', true, 'rows', (select coalesce(jsonb_agg(jsonb_build_object(
      'program', 'Learning Hub: ' || case p.program when 'studio' then 'Music Math' when 'vault' then 'English' when 'lab' then 'Music Lab' else p.program end,
      'student', coalesce(s.display_name, s.username),
      'progress', case p.program
          when 'vault' then (select count(*) from json_object_keys(coalesce(p.data->'prog'->'done', '{}'::json))) || ' missions done'
          when 'lab' then coalesce(round((select sum(v::text::numeric) from json_each(coalesce(p.data->'prog'->'sec', '{}'::json)) as e(k, v)) / 60.0)::int, 0) || ' min practiced in all'
          else null end,
      'last', p.updated_at)
    order by p.updated_at desc), '[]'::jsonb)
    from public.hub_progress p join public.hub_students s on s.id = p.student_id));
end $$;

revoke all on function public.hub_dash(text) from public;
grant execute on function public.hub_dash(text) to anon, authenticated;
select 'ok' as done;

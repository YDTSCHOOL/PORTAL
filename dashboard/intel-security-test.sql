-- STUDENT INTELLIGENCE: security self-test. Paste into Supabase > SQL Editor and press Run, after intel-setup.sql
-- and the administrator step. It changes nothing (every test write is rolled back). Every row should say PASS.
--
-- It pretends to be (1) a visitor using the public website key, (2) someone who signed up for their own account,
-- and (3) the administrator, and checks what each one can and cannot do.

drop table if exists pg_temp.intel_test;
create temp table intel_test(n serial, who text, test text, result text);

do $$
declare
  sid text := (select id::text from public.portal_students order by name limit 1);
  admin_id text := (select user_id::text from resource_private.intel_admins limit 1);
  stranger text := gen_random_uuid()::text;
  r json; cnt int; who text; out text[] := '{}';
begin
  -- ---------------------------------------------------- 1 and 2: visitor and stranger
  foreach who in array array['anon','stranger'] loop
    if who = 'anon' then
      perform set_config('request.jwt.claims', '{"role":"anon"}', true);
      perform set_config('request.jwt.claim.sub', '', true);
      execute 'set local role anon';
    else
      perform set_config('request.jwt.claims', json_build_object('sub', stranger, 'role', 'authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', stranger, true);
      execute 'set local role authenticated';
    end if;

    begin execute 'select count(*) from resource_private.student_profiles' into cnt;
      out := out || array[who, 'read profiles table directly', 'FAIL: could read'];
    exception when others then out := out || array[who, 'read profiles table directly', 'PASS: blocked'];
    end;
    begin execute 'select count(*) from resource_private.progress_notes' into cnt;
      out := out || array[who, 'read progress notes directly', 'FAIL: could read'];
    exception when others then out := out || array[who, 'read progress notes directly', 'PASS: blocked'];
    end;
    begin
      if to_regclass('resource_private.learning_profiles') is null then
        out := out || array[who, 'read original learning_profiles', 'PASS: table not present'];
      else
        execute 'select count(*) from resource_private.learning_profiles' into cnt;
        out := out || array[who, 'read original learning_profiles', 'FAIL: could read'];
      end if;
    exception when others then out := out || array[who, 'read original learning_profiles', 'PASS: blocked'];
    end;
    begin execute 'insert into resource_private.student_profiles(student_id, profile) values ($1, ''{}'')' using sid;
      out := out || array[who, 'write profiles table directly', 'FAIL: could write'];
    exception when others then out := out || array[who, 'write profiles table directly', 'PASS: blocked'];
    end;
    begin execute 'select public.intel_get_profile($1)' into r using sid;
      out := out || array[who, 'intel_get_profile', 'FAIL: returned ' || left(r::text, 60)];
    exception when others then out := out || array[who, 'intel_get_profile', 'PASS: ' || sqlerrm];
    end;
    begin execute 'select public.intel_roster()' into r;
      out := out || array[who, 'intel_roster', 'FAIL: returned data'];
    exception when others then out := out || array[who, 'intel_roster', 'PASS: ' || sqlerrm];
    end;
    begin execute 'select public.intel_save_profile($1, ''{"strengths":"x"}''::jsonb, null)' into r using sid;
      out := out || array[who, 'intel_save_profile', 'FAIL: saved'];
    exception when others then out := out || array[who, 'intel_save_profile', 'PASS: ' || sqlerrm];
    end;
    begin execute 'select public.intel_add_note($1, current_date, ''progress'', null, null, ''x'')' into r using sid;
      out := out || array[who, 'intel_add_note', 'FAIL: saved'];
    exception when others then out := out || array[who, 'intel_add_note', 'PASS: ' || sqlerrm];
    end;
    begin execute 'select public.intel_apex($1, 30)' into r using sid;
      out := out || array[who, 'intel_apex', 'FAIL: returned data'];
    exception when others then out := out || array[who, 'intel_apex', 'PASS: ' || sqlerrm];
    end;
    begin execute 'insert into resource_private.intel_admins(user_id) values (auth.uid())';
      out := out || array[who, 'add self as administrator', 'FAIL: added'];
    exception when others then out := out || array[who, 'add self as administrator', 'PASS: blocked'];
    end;
    execute 'reset role';
  end loop;

  -- ---------------------------------------------------- 3: the administrator
  if admin_id is null then
    out := out || array['admin', 'administrator account', 'FAIL: no administrator yet; run the administrator step'];
  else
    perform set_config('request.jwt.claims', json_build_object('sub', admin_id, 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', admin_id, true);
    execute 'set local role authenticated';
    begin execute 'select public.intel_whoami()' into r;
      out := out || array['admin', 'recognized as administrator',
        case when (r->>'admin')::boolean then 'PASS' else 'FAIL: ' || r::text end];
      execute 'select public.intel_roster()' into r;
      out := out || array['admin', 'roster loads', case when (r->>'ok')::boolean then 'PASS: ' || json_array_length(r->'students') || ' students' else 'FAIL' end];
      if sid is not null then
        execute 'select public.intel_get_profile($1)' into r using sid;
        out := out || array['admin', 'profile loads', case when (r->>'ok')::boolean then 'PASS' else 'FAIL' end];
        -- save + note inside a block that is then undone
        begin
          execute 'select public.intel_save_profile($1, $2, $3)' into r
            using sid, ((r->'profile')::jsonb || '{"strengths":"self-test"}'::jsonb), (r->>'version')::int;
          if not (r->>'ok')::boolean then raise exception 'save failed: %', r; end if;
          execute 'select public.intel_add_note($1, current_date, ''progress'', ''Math'', null, ''self-test'')' into r using sid;
          if not (r->>'ok')::boolean then raise exception 'note failed: %', r; end if;
          raise exception 'undo-test';
        exception when others then
          out := out || array['admin', 'save profile + add note (undone afterwards)',
            case when sqlerrm = 'undo-test' then 'PASS' else 'FAIL: ' || sqlerrm end];
        end;
      end if;
    exception when others then out := out || array['admin', 'administrator checks', 'FAIL: ' || sqlerrm];
    end;
    execute 'reset role';
  end if;

  for i in 1 .. array_length(out, 1) / 3 loop
    insert into intel_test(who, test, result) values (out[i*3-2], out[i*3-1], out[i*3]);
  end loop;
end $$;

select who, test, result from intel_test order by n;

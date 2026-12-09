-- APEX KARTS: "Message my teacher" emails + Message Center (teacher replies).
-- Run this whole file in the Supabase SQL Editor (SCHOOL project). Safe to run again,
-- even if you already ran an older copy. Nothing that's already saved is lost.
-- It adds one table and a few functions that start with stage_. Nothing else changes.
-- Emails go to the same address and Resend key you saved in Compound's teacher view (Help emails),
-- so there is nothing new to set up. Messages also show in the Apex Karts teacher view.

create table if not exists public.stage_messages(
  id bigserial primary key,
  student_id text not null,
  created_at timestamptz not null default now(),
  kind text,
  where_text text,
  body text,
  context text);
alter table public.stage_messages add column if not exists reply text;
alter table public.stage_messages add column if not exists replied_at timestamptz;
alter table public.stage_messages add column if not exists reply_seen_at timestamptz;
alter table public.stage_messages enable row level security;
create index if not exists stage_messages_at on public.stage_messages(created_at desc);

create or replace function public._stage_send_email(p_subject text, p_text text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_to text; v_key text; v_from text;
begin
  select teacher_email, resend_key, from_email into v_to, v_key, v_from from public.finance_settings where id = 1;
  if v_key is null or v_to is null then return false; end if;
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    body := jsonb_build_object('from', 'Apex Karts <' || coalesce(v_from, 'onboarding@resend.dev') || '>', 'to', jsonb_build_array(v_to), 'subject', p_subject, 'text', p_text),
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_key));
  return true;
exception when others then return false;
end $$;
revoke execute on function public._stage_send_email(text,text) from public, anon, authenticated;

create or replace function public.stage_send_message(p_token uuid, p_kind text, p_where text, p_message text, p_context text default null) returns json
language plpgsql security definer set search_path = public as $$
declare sid text; nm text; cnt int; sent boolean;
begin
  select student_id into sid from public.stage_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  select count(*) into cnt from public.stage_messages where student_id = sid and created_at > now() - interval '24 hours';
  if cnt >= 10 then return json_build_object('ok',false,'error','limit'); end if;
  select name into nm from public.portal_students where id::text = sid;
  insert into public.stage_messages(student_id, kind, where_text, body, context)
    values (sid, left(p_kind,60), left(p_where,200), left(coalesce(p_message,''),2000), left(coalesce(p_context,''),1500));
  insert into public.stage_log(student_id, event, detail)
    values (sid, 'message', left('Message to teacher (' || coalesce(p_kind,'') || '): ' || coalesce(p_message,''), 400));
  sent := public._stage_send_email(
    'Apex Karts: ' || coalesce(nm,'your student') || ' sent a message (' || coalesce(p_kind,'') || ')',
    E'Answer him here: https://ydtschool.github.io/PORTAL/encore/?teacher=messages\n\n' || 'From: ' || coalesce(nm,'') || E'\n' || 'Kind: ' || coalesce(p_kind,'') || E'\n' || 'Where: ' || coalesce(p_where,'') || E'\n'
    || 'Sent: ' || to_char(now() at time zone 'America/Detroit','Mon DD, HH12:MI AM') || E'\n\n'
    || coalesce(p_message,'') || E'\n\n---\n'
    || E'TO ANSWER HIM, click here: https://ydtschool.github.io/PORTAL/encore/?teacher=messages\n'
    || E'(Enter your teacher password, type your answer next to this message and click Send. He sees it in his Message Center.)\n'
    || E'(Replying to this email will NOT reach him.)\n\n' || coalesce(p_context,''));
  return json_build_object('ok',true,'emailed',sent);
end $$;

create or replace function public.stage_admin_messages(p_pass text) returns json
language plpgsql security definer set search_path = public as $$
declare email_on boolean := false;
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  begin select (teacher_email is not null and resend_key is not null) into email_on from public.finance_settings where id = 1; exception when others then email_on := false; end;
  return json_build_object('ok',true,'email_on',coalesce(email_on,false),'msgs',(select coalesce(json_agg(x order by x.created_at desc),'[]'::json) from (
    select m.id, m.created_at, m.kind, m.where_text, m.body, m.reply, m.replied_at, m.reply_seen_at, s.name from public.stage_messages m
    left join public.portal_students s on s.id::text = m.student_id order by m.created_at desc limit 60) x));
end $$;

-- Message Center: the teacher answers in the teacher view; the student reads it in the game.
create or replace function public.stage_admin_reply(p_pass text, p_id bigint, p_reply text) returns json
language plpgsql security definer set search_path = public as $$
declare sid text;
begin
  if not public._portal_is_admin(p_pass) then return json_build_object('ok',false,'error','pass'); end if;
  update public.stage_messages
     set reply = nullif(btrim(left(coalesce(p_reply,''),2000)),''),
         replied_at = case when nullif(btrim(coalesce(p_reply,'')),'') is null then null else now() end,
         reply_seen_at = null
   where id = p_id returning student_id into sid;
  if sid is null then return json_build_object('ok',false,'error','missing'); end if;
  insert into public.stage_log(student_id, event, detail)
    values (sid, 'reply', left('Teacher answered a message: ' || coalesce(p_reply,''), 400));
  return json_build_object('ok',true);
end $$;

create or replace function public.stage_my_messages(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare sid text;
begin
  select student_id into sid from public.stage_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  return json_build_object('ok',true,
    'unread',(select count(*) from public.stage_messages where student_id = sid and reply is not null and reply_seen_at is null),
    'msgs',(select coalesce(json_agg(x order by x.created_at desc),'[]'::json) from (
      select id, created_at, kind, body, reply, replied_at, (reply is not null and reply_seen_at is null) as fresh
        from public.stage_messages where student_id = sid order by created_at desc limit 40) x));
end $$;

create or replace function public.stage_seen_replies(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare sid text;
begin
  select student_id into sid from public.stage_sessions where token = p_token and last_seen > now() - interval '12 hours';
  if sid is null then return json_build_object('ok',false,'error','session'); end if;
  update public.stage_messages set reply_seen_at = now() where student_id = sid and reply is not null and reply_seen_at is null;
  return json_build_object('ok',true);
end $$;

grant execute on function public.stage_admin_reply(text,bigint,text) to anon, authenticated;
grant execute on function public.stage_my_messages(uuid) to anon, authenticated;
grant execute on function public.stage_seen_replies(uuid) to anon, authenticated;
grant execute on function public.stage_send_message(uuid,text,text,text,text) to anon, authenticated;
grant execute on function public.stage_admin_messages(text) to anon, authenticated;

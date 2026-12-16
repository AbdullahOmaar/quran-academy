-- WIRD-053..057 contract checks after the ordered migration chain.
do $$
declare
  v_def text;
  v_using text;
  v_check text;
  v_trigger_count integer;
begin
  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='quran_academy' and p.proname='enqueue_session_reminder'
  ) then raise exception 'WIRD-055 reminder RPC is missing'; end if;

  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='quran_academy' and p.proname='enqueue_session_reminder';
  if v_def not like '%auth.uid()%' or v_def not like '%14 minutes%'
     or v_def not like '%15 minutes%' or v_def not like '%session_reminder:15m:%'
     or v_def not like '%on conflict (academy_id, idempotency_key)%'
     or v_def not like '%v_session.teacher_id%' then
    raise exception 'WIRD-055 reminder RPC must validate the authenticated assigned participant, reminder window and idempotency key';
  end if;

  select qual, with_check into v_using, v_check
  from pg_policies
  where schemaname='quran_academy' and tablename='academy_notifications'
    and policyname='users read own session reminders';
  if v_using is null or v_using not like '%recipient_user_id%' or v_using not like '%is_student_self%'
     or v_using not like '%teacher_id%' then
    raise exception 'WIRD-055 reminder reads must be limited to the addressed assigned participant';
  end if;

  select with_check into v_check
  from pg_policies
  where schemaname='quran_academy' and tablename='profile_posts'
    and policyname='profile_posts_owner_insert';
  if v_check is null or v_check !~ '(NOT[[:space:]]+is_published|is_published[[:space:]]*=[[:space:]]*false)' then
    raise exception 'WIRD-056 profile posts must be created unpublished';
  end if;

  select with_check into v_check
  from pg_policies
  where schemaname='quran_academy' and tablename='profile_videos'
    and policyname='profile_videos_owner_insert';
  if v_check is null or v_check !~ '(NOT[[:space:]]+is_published|is_published[[:space:]]*=[[:space:]]*false)' then
    raise exception 'WIRD-056 profile videos must be created unpublished';
  end if;

  select count(*) into v_trigger_count
  from pg_trigger t
  join pg_class c on c.oid=t.tgrelid
  join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='quran_academy'
    and c.relname in ('profile_posts','profile_videos')
    and t.tgname in ('protect_profile_posts_publication','protect_profile_videos_publication')
    and not t.tgisinternal;
  if v_trigger_count <> 2 then raise exception 'WIRD-056 owner publication guard triggers are missing'; end if;

  select with_check into v_check
  from pg_policies
  where schemaname='quran_academy' and tablename='teacher_reviews'
    and policyname='students submit completed session teacher reviews';
  if v_check is null or v_check not like '%is_student_self%'
     or v_check !~ '(NOT[[:space:]]+is_visible|is_visible[[:space:]]*=[[:space:]]*false)' or v_check not like '%status = ''completed''%'
     or v_check not like '%teacher_id%' then
    raise exception 'WIRD-057 reviews must be submitted by the student for the exact teacher of a completed session and remain hidden';
  end if;

  select qual into v_using
  from pg_policies
  where schemaname='quran_academy' and tablename='teacher_reviews'
    and policyname='scoped read teacher reviews';
  if v_using is null or v_using not like '%is_visible%' or v_using not like '%teacher_id%'
     or v_using not like '%is_academy_admin%' then
    raise exception 'WIRD-057 review reads must be limited to the student, reviewed teacher after approval, guardian reports and admin';
  end if;

  if not exists (
    select 1 from pg_trigger t
    join pg_class c on c.oid=t.tgrelid
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='quran_academy' and c.relname='teacher_reviews'
      and t.tgname='prevent_duplicate_teacher_review' and not t.tgisinternal
  ) then raise exception 'WIRD-057 duplicate review guard is missing'; end if;

  if exists (select 1 from pg_publication where pubname='supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname='supabase_realtime' and schemaname='quran_academy' and tablename='messages'
     ) then
    raise exception 'WIRD-053 messages table is not in the Supabase Realtime publication';
  end if;
end;
$$;

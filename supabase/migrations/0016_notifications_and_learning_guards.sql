begin;

create table if not exists quran_academy.notifications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id) on delete cascade,
  recipient_person_id uuid not null references quran_academy.persons(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 180),
  body text not null default '' check (length(body) <= 1200),
  href text not null default '?notifications' check (href like '?%'),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists notifications_recipient_feed
  on quran_academy.notifications(tenant_id, recipient_person_id, created_at desc);

-- A teacher can evaluate several different students in one group session;
-- uniqueness is per evaluator AND evaluated person, not merely per session.
drop index if exists quran_academy.evaluations_one_per_session_evaluator;
create unique index if not exists evaluations_one_per_session_evaluator_target
  on quran_academy.evaluations(tenant_id,session_id,evaluator_person_id,evaluation_type,
    (coalesce(student_profile_id,teacher_profile_id)))
  where session_id is not null;
alter table quran_academy.notifications enable row level security;
drop policy if exists qa_notifications_read_own on quran_academy.notifications;
create policy qa_notifications_read_own on quran_academy.notifications for select to authenticated
  using (recipient_person_id=quran_academy.current_person_id() and quran_academy.is_member(tenant_id));
drop policy if exists qa_notifications_update_own on quran_academy.notifications;
create policy qa_notifications_update_own on quran_academy.notifications for update to authenticated
  using (recipient_person_id=quran_academy.current_person_id() and quran_academy.is_member(tenant_id))
  with check (recipient_person_id=quran_academy.current_person_id() and quran_academy.is_member(tenant_id));
grant select on quran_academy.notifications to authenticated;
grant update(read_at) on quran_academy.notifications to authenticated;

create or replace function quran_academy.qa_create_notification(
  p_tenant uuid, p_recipient uuid, p_title text, p_body text, p_href text
) returns void language plpgsql security definer set search_path=quran_academy as $$
begin
  if p_recipient is null then return; end if;
  insert into notifications(tenant_id,recipient_person_id,title,body,href)
  values(p_tenant,p_recipient,left(trim(p_title),180),left(coalesce(p_body,''),1200),
    case when coalesce(p_href,'') like '?%' then p_href else '?notifications' end);
end $$;

create or replace function quran_academy.qa_notify_session_teacher() returns trigger
language plpgsql security definer set search_path=quran_academy as $$
declare target_person uuid;
begin
  select tp.person_id into target_person from teacher_profiles tp
    where tp.tenant_id=new.tenant_id and tp.id=new.teacher_profile_id;
  perform qa_create_notification(new.tenant_id,target_person,'تم إنشاء حصة جديدة',new.title || ' · ' || to_char(new.starts_at,'DD/MM/YYYY HH24:MI'),'?calendar');
  return new;
end $$;
create or replace function quran_academy.qa_notify_session_student() returns trigger
language plpgsql security definer set search_path=quran_academy as $$
declare target_person uuid; session_title text; session_start timestamptz;
begin
  select sp.person_id,s.title,s.starts_at into target_person,session_title,session_start
    from student_profiles sp join academy_sessions s on s.tenant_id=sp.tenant_id
    where sp.tenant_id=new.tenant_id and sp.id=new.student_profile_id and s.id=new.session_id;
  perform qa_create_notification(new.tenant_id,target_person,'تمت إضافتك إلى حصة',coalesce(session_title,'حصة تحفيظ') || ' · ' || to_char(session_start,'DD/MM/YYYY HH24:MI'),'?calendar');
  return new;
end $$;
create or replace function quran_academy.qa_notify_recitation() returns trigger
language plpgsql security definer set search_path=quran_academy as $$
declare target_person uuid;
begin
  select person_id into target_person from student_profiles where tenant_id=new.tenant_id and id=new.student_profile_id;
  perform qa_create_notification(new.tenant_id,target_person,'تم تحديث سجل الورد',new.range_text || ' · ' || new.grade,'?wird-record');
  return new;
end $$;
create or replace function quran_academy.qa_notify_evaluation() returns trigger
language plpgsql security definer set search_path=quran_academy as $$
declare target_person uuid; target_title text;
begin
  if new.evaluation_type='student' then
    select person_id into target_person from student_profiles where tenant_id=new.tenant_id and id=new.student_profile_id;
    target_title:='تقييم جديد من المعلم';
  else
    select person_id into target_person from teacher_profiles where tenant_id=new.tenant_id and id=new.teacher_profile_id;
    target_title:='تقييم جديد من الطالب';
  end if;
  perform qa_create_notification(new.tenant_id,target_person,target_title,'تم تسجيل تقييم جديد للحصة.','?evaluations');
  return new;
end $$;
create or replace function quran_academy.qa_notify_message() returns trigger
language plpgsql security definer set search_path=quran_academy as $$
declare target record;
begin
  for target in
    select distinct m.person_id from conversation_participants cp
    join tenant_memberships m on m.tenant_id=cp.tenant_id and m.id=cp.membership_id
    where cp.tenant_id=new.tenant_id and cp.conversation_id=new.conversation_id
      and m.status='active' and m.person_id<>new.sender_person_id
  loop
    perform qa_create_notification(new.tenant_id,target.person_id,'رسالة جديدة',left(new.body,180),'?chat');
  end loop;
  return new;
end $$;

drop trigger if exists qa_notification_session_teacher on quran_academy.academy_sessions;
create trigger qa_notification_session_teacher after insert on quran_academy.academy_sessions
  for each row execute function quran_academy.qa_notify_session_teacher();
drop trigger if exists qa_notification_session_student on quran_academy.session_participants;
create trigger qa_notification_session_student after insert on quran_academy.session_participants
  for each row execute function quran_academy.qa_notify_session_student();
drop trigger if exists qa_notification_recitation on quran_academy.recitations;
create trigger qa_notification_recitation after insert on quran_academy.recitations
  for each row execute function quran_academy.qa_notify_recitation();
drop trigger if exists qa_notification_evaluation on quran_academy.evaluations;
create trigger qa_notification_evaluation after insert on quran_academy.evaluations
  for each row execute function quran_academy.qa_notify_evaluation();
drop trigger if exists qa_notification_message on quran_academy.messages;
create trigger qa_notification_message after insert on quran_academy.messages
  for each row execute function quran_academy.qa_notify_message();

revoke all on function quran_academy.qa_create_notification(uuid,uuid,text,text,text) from public, anon, authenticated;
revoke all on function quran_academy.qa_notify_session_teacher() from public, anon, authenticated;
revoke all on function quran_academy.qa_notify_session_student() from public, anon, authenticated;
revoke all on function quran_academy.qa_notify_recitation() from public, anon, authenticated;
revoke all on function quran_academy.qa_notify_evaluation() from public, anon, authenticated;
revoke all on function quran_academy.qa_notify_message() from public, anon, authenticated;

-- A teacher may edit/submit recitations only for students assigned to them.
drop policy if exists qa_recitations_update on quran_academy.recitations;
create policy qa_recitations_update on quran_academy.recitations for update to authenticated
  using (quran_academy.qa_is_admin(tenant_id) or
    (teacher_profile_id is not null and quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
      and quran_academy.qa_teacher_assigned_student(tenant_id,student_profile_id)))
  with check (quran_academy.qa_is_admin(tenant_id) or
    (teacher_profile_id is not null and quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
      and quran_academy.qa_teacher_assigned_student(tenant_id,student_profile_id)));

-- Enforce the exact session/student relationship for both directions of evaluation.
drop policy if exists qa_evaluations_insert on quran_academy.evaluations;
create policy qa_evaluations_insert on quran_academy.evaluations for insert to authenticated
  with check (
    evaluator_person_id=quran_academy.current_person_id()
    and (
      (evaluation_type='student' and student_profile_id is not null and teacher_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=evaluations.tenant_id and s.id=evaluations.session_id
           and sp.student_profile_id=evaluations.student_profile_id
           and quran_academy.qa_teacher_owns(s.tenant_id,s.teacher_profile_id)))
      or
      (evaluation_type='teacher' and teacher_profile_id is not null and student_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=evaluations.tenant_id and s.id=evaluations.session_id
           and s.teacher_profile_id=evaluations.teacher_profile_id
           and quran_academy.qa_student_owns(sp.tenant_id,sp.student_profile_id)))
    )
  );
drop policy if exists qa_evaluations_update on quran_academy.evaluations;
create policy qa_evaluations_update on quran_academy.evaluations for update to authenticated
  using (quran_academy.qa_is_admin(tenant_id) or evaluator_person_id=quran_academy.current_person_id())
  with check (
    (quran_academy.qa_is_admin(tenant_id) or evaluator_person_id=quran_academy.current_person_id())
    and (
      (evaluation_type='student' and student_profile_id is not null and teacher_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=evaluations.tenant_id and s.id=evaluations.session_id
           and sp.student_profile_id=evaluations.student_profile_id
           and quran_academy.qa_teacher_owns(s.tenant_id,s.teacher_profile_id)))
      or
      (evaluation_type='teacher' and teacher_profile_id is not null and student_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=evaluations.tenant_id and s.id=evaluations.session_id
           and s.teacher_profile_id=evaluations.teacher_profile_id
           and quran_academy.qa_student_owns(sp.tenant_id,sp.student_profile_id)))
    )
  );

commit;

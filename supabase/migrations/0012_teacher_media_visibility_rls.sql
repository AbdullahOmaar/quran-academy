-- Secure private teacher media while allowing only internally published teacher profiles.
begin;

create or replace function quran_academy.qa_teacher_profile_published(p_tenant uuid,p_teacher uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select count(distinct tm.kind) filter (where tm.status='approved') = 4
  from teacher_media tm
  where tm.tenant_id=p_tenant and tm.teacher_profile_id=p_teacher
$$;

drop policy if exists qa_teachers_read on quran_academy.teacher_profiles;
create policy qa_teachers_read on quran_academy.teacher_profiles for select to authenticated
  using (
    qa_is_admin(teacher_profiles.tenant_id)
    or qa_teacher_owns(teacher_profiles.tenant_id,teacher_profiles.id)
    or qa_student_assigned_teacher(teacher_profiles.tenant_id,teacher_profiles.id)
    or qa_teacher_profile_published(teacher_profiles.tenant_id,teacher_profiles.id)
  );

drop policy if exists qa_persons_read on quran_academy.persons;
create policy qa_persons_read on quran_academy.persons for select to authenticated
  using (
    id=quran_academy.current_person_id()
    or exists(select 1 from quran_academy.tenant_memberships m
      where m.person_id=quran_academy.current_person_id() and m.status='active'
        and quran_academy.qa_is_admin(m.tenant_id))
    or exists(select 1 from quran_academy.student_profiles sp
      where sp.person_id=persons.id and quran_academy.qa_can_access_student(sp.tenant_id,sp.id))
    or exists(select 1 from quran_academy.teacher_profiles tp
      where tp.person_id=persons.id and (
        quran_academy.qa_is_admin(tp.tenant_id)
        or quran_academy.qa_teacher_owns(tp.tenant_id,tp.id)
        or quran_academy.qa_student_assigned_teacher(tp.tenant_id,tp.id)
        or quran_academy.qa_teacher_profile_published(tp.tenant_id,tp.id)
      ))
  );

drop policy if exists qa_teacher_media_admin on quran_academy.teacher_media;
drop policy if exists qa_teacher_media_public_read on quran_academy.teacher_media;
create policy qa_teacher_media_approved_read on quran_academy.teacher_media
  for select to anon,authenticated using (status='approved');
create policy qa_teacher_media_private_read on quran_academy.teacher_media
  for select to authenticated using (
    quran_academy.qa_is_admin(tenant_id)
    or quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
  );
create policy qa_teacher_media_admin_write on quran_academy.teacher_media
  for all to authenticated using (quran_academy.qa_is_admin(tenant_id))
  with check (quran_academy.qa_is_admin(tenant_id));
create policy qa_teacher_media_submit on quran_academy.teacher_media
  for insert to authenticated with check (
    quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
    and status='pending_review'
  );

grant execute on function quran_academy.qa_teacher_profile_published(uuid,uuid) to authenticated;
commit;

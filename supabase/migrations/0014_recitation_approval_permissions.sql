-- Only academy administrators may approve/cancel recitation records.
begin;
drop policy if exists qa_recitations_insert on quran_academy.recitations;
create policy qa_recitations_insert on quran_academy.recitations for insert to authenticated
  with check (
    quran_academy.qa_is_admin(tenant_id)
    or (
      teacher_profile_id is not null
      and quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
      and quran_academy.qa_teacher_assigned_student(tenant_id,student_profile_id)
      and recorded_by_person_id=quran_academy.current_person_id()
      and status='submitted'
    )
  );
drop policy if exists qa_recitations_update on quran_academy.recitations;
create policy qa_recitations_update on quran_academy.recitations for update to authenticated
  using (
    quran_academy.qa_is_admin(tenant_id)
    or (teacher_profile_id is not null and quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id))
  )
  with check (
    quran_academy.qa_is_admin(tenant_id)
    or (
      teacher_profile_id is not null
      and quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
      and status='submitted'
    )
  );
commit;

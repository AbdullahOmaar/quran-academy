-- Tighten legacy broad tenant-wide read policies to the actual role ownership model.
begin;

create or replace function quran_academy.qa_student_assigned_teacher(p_tenant uuid,p_teacher uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(
    select 1 from halaqat h
    join halaqa_students hs on hs.tenant_id=h.tenant_id and hs.halaqa_id=h.id
    join student_profiles sp on sp.tenant_id=hs.tenant_id and sp.id=hs.student_profile_id
    join tenant_memberships m on m.tenant_id=sp.tenant_id and m.id=sp.membership_id
    where h.tenant_id=p_tenant and h.teacher_profile_id=p_teacher
      and m.person_id=current_person_id() and m.status='active'
  )
$$;

drop policy if exists qa_students_rw on quran_academy.student_profiles;
create policy qa_students_read on quran_academy.student_profiles for select to authenticated
  using (
    qa_is_admin(student_profiles.tenant_id)
    or qa_student_owns(student_profiles.tenant_id,student_profiles.id)
    or qa_teacher_assigned_student(student_profiles.tenant_id,student_profiles.id)
    or exists(
      select 1 from quran_academy.guardian_access_grants g
      join quran_academy.guardian_relationships r on r.id=g.relationship_id
      where g.tenant_id=student_profiles.tenant_id
        and g.student_profile_id=student_profiles.id
        and g.status='active' and r.guardian_person_id=quran_academy.current_person_id()
    )
  );
create policy qa_students_admin_write on quran_academy.student_profiles for all to authenticated
  using (qa_is_admin(student_profiles.tenant_id))
  with check (qa_is_admin(student_profiles.tenant_id));

drop policy if exists qa_teachers_rw on quran_academy.teacher_profiles;
create policy qa_teachers_read on quran_academy.teacher_profiles for select to authenticated
  using (
    qa_is_admin(teacher_profiles.tenant_id)
    or qa_teacher_owns(teacher_profiles.tenant_id,teacher_profiles.id)
    or qa_student_assigned_teacher(teacher_profiles.tenant_id,teacher_profiles.id)
  );
create policy qa_teachers_admin_write on quran_academy.teacher_profiles for all to authenticated
  using (qa_is_admin(teacher_profiles.tenant_id))
  with check (qa_is_admin(teacher_profiles.tenant_id));

drop policy if exists qa_halaqat_rw on quran_academy.halaqat;
create policy qa_halaqat_read on quran_academy.halaqat for select to authenticated
  using (
    qa_is_admin(halaqat.tenant_id)
    or (halaqat.teacher_profile_id is not null and qa_teacher_owns(halaqat.tenant_id,halaqat.teacher_profile_id))
    or exists(select 1 from quran_academy.halaqa_students hs
      where hs.tenant_id=halaqat.tenant_id and hs.halaqa_id=halaqat.id
        and qa_student_owns(hs.tenant_id,hs.student_profile_id))
    or exists(select 1 from quran_academy.tenant_memberships m
      where m.tenant_id=halaqat.tenant_id and m.person_id=quran_academy.current_person_id()
        and m.status='active' and m.role='assistant'
        and (m.branch_scope_id is null or m.branch_scope_id=halaqat.branch_id))
  );
create policy qa_halaqat_admin_write on quran_academy.halaqat for all to authenticated
  using (qa_is_admin(halaqat.tenant_id))
  with check (qa_is_admin(halaqat.tenant_id));

drop policy if exists qa_memberships_read on quran_academy.tenant_memberships;
create policy qa_memberships_read on quran_academy.tenant_memberships for select to authenticated
  using (
    person_id=quran_academy.current_person_id()
    or qa_is_admin(tenant_memberships.tenant_id)
  );

grant execute on function quran_academy.qa_student_assigned_teacher(uuid,uuid) to authenticated;
commit;

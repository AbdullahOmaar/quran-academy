create or replace function quran_academy.qa_my_evaluations(p_tenant uuid)
returns setof quran_academy.evaluations
language sql stable security definer set search_path=quran_academy as $$
  select e.* from evaluations e
  where e.tenant_id=p_tenant and (
    qa_is_admin(p_tenant)
    or e.evaluator_person_id=current_person_id()
    or (e.student_profile_id is not null and qa_can_access_student(e.tenant_id,e.student_profile_id))
    or (e.teacher_profile_id is not null and qa_teacher_owns(e.tenant_id,e.teacher_profile_id))
  )
  order by e.created_at desc
$$;
grant execute on function quran_academy.qa_my_evaluations(uuid) to authenticated;

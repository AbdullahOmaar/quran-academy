-- Tighten contact discovery and conversation creation to assigned student/teacher pairs.
begin;

drop policy if exists qa_persons_read on quran_academy.persons;
create policy qa_persons_read on quran_academy.persons for select to authenticated
  using (
    persons.id=quran_academy.current_person_id()
    or exists(
      select 1 from quran_academy.tenant_memberships target_m
      join quran_academy.tenant_memberships actor_m on actor_m.tenant_id=target_m.tenant_id
      where target_m.person_id=persons.id and actor_m.person_id=quran_academy.current_person_id()
        and target_m.status='active' and actor_m.status='active'
        and actor_m.role in ('owner','admin')
    )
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

create or replace function quran_academy.qa_chat_contacts(p_tenant uuid)
returns table(membership_id uuid, person_id uuid, display_name text, role text)
language plpgsql stable security definer set search_path=quran_academy as $$
declare mine tenant_memberships%rowtype;
begin
  select * into mine from tenant_memberships
    where tenant_id=p_tenant and person_id=current_person_id() and status='active'
    order by case role when 'owner' then 1 when 'admin' then 2 when 'assistant' then 3 else 4 end
    limit 1;
  if mine.id is null then raise exception 'membership_required'; end if;
  return query
    select other_m.id,p.id,p.display_name,other_m.role
    from tenant_memberships other_m join persons p on p.id=other_m.person_id
    where other_m.tenant_id=p_tenant and other_m.status='active'
      and other_m.person_id<>current_person_id()
      and (
        mine.role in ('owner','admin','assistant')
        or other_m.role in ('owner','admin','assistant')
        or (
          mine.role='student' and other_m.role='teacher'
          and exists(select 1 from teacher_profiles tp where tp.tenant_id=p_tenant
            and tp.membership_id=other_m.id and qa_student_assigned_teacher(p_tenant,tp.id))
        )
        or (
          mine.role='teacher' and other_m.role='student'
          and exists(select 1 from student_profiles sp where sp.tenant_id=p_tenant
            and sp.membership_id=other_m.id and qa_teacher_assigned_student(p_tenant,sp.id))
        )
      )
    order by p.display_name;
end $$;

create or replace function quran_academy.qa_create_conversation(p_tenant uuid,p_other_membership uuid,p_subject text default null)
returns uuid language plpgsql security definer set search_path=quran_academy as $$
declare mine tenant_memberships%rowtype; other tenant_memberships%rowtype; cid uuid; permitted boolean:=false;
begin
  select * into mine from tenant_memberships
    where tenant_id=p_tenant and person_id=current_person_id() and status='active'
    order by case role when 'owner' then 1 when 'admin' then 2 when 'assistant' then 3 else 4 end
    limit 1;
  select * into other from tenant_memberships
    where tenant_id=p_tenant and id=p_other_membership and status='active';
  if mine.id is null or other.id is null or mine.id=other.id then raise exception 'conversation_not_allowed'; end if;

  if mine.role in ('owner','admin','assistant') or other.role in ('owner','admin','assistant') then
    permitted:=true;
  elsif mine.role='student' and other.role='teacher' then
    permitted:=exists(select 1 from teacher_profiles tp where tp.tenant_id=p_tenant
      and tp.membership_id=other.id and qa_student_assigned_teacher(p_tenant,tp.id));
  elsif mine.role='teacher' and other.role='student' then
    permitted:=exists(select 1 from student_profiles sp where sp.tenant_id=p_tenant
      and sp.membership_id=other.id and qa_teacher_assigned_student(p_tenant,sp.id));
  end if;
  if not permitted then raise exception 'conversation_not_allowed'; end if;

  insert into conversations(tenant_id,subject,created_by_person_id)
    values(p_tenant,nullif(trim(p_subject),''),current_person_id()) returning id into cid;
  insert into conversation_participants(tenant_id,conversation_id,membership_id)
    values(p_tenant,cid,mine.id),(p_tenant,cid,other.id);
  return cid;
end $$;

grant execute on function quran_academy.qa_chat_contacts(uuid) to authenticated;
grant execute on function quran_academy.qa_create_conversation(uuid,uuid,text) to authenticated;
commit;

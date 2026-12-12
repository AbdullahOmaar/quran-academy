-- Admin session workflow: assign selected students to the chosen halaqa
-- atomically and expose display-safe options to authorized admins.
begin;
create or replace function quran_academy.qa_admin_create_session(
  p_tenant uuid,p_halaqa uuid,p_teacher uuid,p_title text,p_starts_at timestamptz,p_ends_at timestamptz,
  p_student_ids uuid[],p_provider text default null,p_join_url text default null
) returns uuid language plpgsql security definer set search_path=quran_academy as $$
declare sid uuid; student_id uuid;
begin
  if not qa_is_admin(p_tenant) then raise exception 'admin_required'; end if;
  if coalesce(trim(p_title),'')='' then raise exception 'title_required'; end if;
  if p_ends_at<=p_starts_at then raise exception 'invalid_time_range'; end if;
  if not exists(select 1 from halaqat h where h.tenant_id=p_tenant and h.id=p_halaqa and h.teacher_profile_id=p_teacher) then raise exception 'teacher_halaqa_mismatch'; end if;
  if exists(select 1 from academy_sessions s where s.tenant_id=p_tenant and s.status in ('scheduled','live') and s.teacher_profile_id=p_teacher and tstzrange(s.starts_at,s.ends_at,'[)') && tstzrange(p_starts_at,p_ends_at,'[)')) then raise exception 'teacher_conflict'; end if;
  foreach student_id in array coalesce(p_student_ids,'{}'::uuid[]) loop
    if not exists(select 1 from student_profiles sp where sp.tenant_id=p_tenant and sp.id=student_id) then raise exception 'student_not_in_tenant'; end if;
    if exists(select 1 from academy_sessions s join session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id where s.tenant_id=p_tenant and s.status in ('scheduled','live') and sp.student_profile_id=student_id and tstzrange(s.starts_at,s.ends_at,'[)') && tstzrange(p_starts_at,p_ends_at,'[)')) then raise exception 'student_conflict'; end if;
  end loop;
  insert into academy_sessions(tenant_id,halaqa_id,teacher_profile_id,title,starts_at,ends_at,provider,join_url)
    values(p_tenant,p_halaqa,p_teacher,trim(p_title),p_starts_at,p_ends_at,p_provider,nullif(trim(p_join_url),'')) returning id into sid;
  foreach student_id in array coalesce(p_student_ids,'{}'::uuid[]) loop
    insert into halaqa_students(tenant_id,halaqa_id,student_profile_id)
      values(p_tenant,p_halaqa,student_id) on conflict(tenant_id,halaqa_id,student_profile_id) do nothing;
    insert into session_participants(tenant_id,session_id,student_profile_id)
      values(p_tenant,sid,student_id);
  end loop;
  return sid;
end $$;

create or replace function quran_academy.qa_admin_session_options(p_tenant uuid)
returns table(kind text,id uuid,label text,teacher_profile_id uuid)
language plpgsql stable security definer set search_path=quran_academy as $$
begin
  if not qa_is_admin(p_tenant) then raise exception 'admin_required'; end if;
  return query
    select 'teacher'::text,tp.id,p.display_name,tp.id
    from teacher_profiles tp join persons p on p.id=tp.person_id
    where tp.tenant_id=p_tenant
    union all
    select 'student'::text,sp.id,p.display_name,null::uuid
    from student_profiles sp join persons p on p.id=sp.person_id
    where sp.tenant_id=p_tenant
    union all
    select 'halaqa'::text,h.id,h.name,h.teacher_profile_id
    from halaqat h where h.tenant_id=p_tenant;
end $$;
grant execute on function quran_academy.qa_admin_session_options(uuid) to authenticated;
commit;

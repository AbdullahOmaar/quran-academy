-- End-to-end web learning operations: sessions, assignments, recitation log,
-- evaluations, private conversations and role-bound RLS.
-- Apply after 0001..0005 in order.
begin;

create table if not exists quran_academy.halaqa_students (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  halaqa_id uuid not null,
  student_profile_id uuid not null,
  assigned_at timestamptz not null default now(),
  unique (tenant_id, halaqa_id, student_profile_id),
  foreign key (tenant_id, halaqa_id) references quran_academy.halaqat(tenant_id, id) on delete cascade,
  foreign key (tenant_id, student_profile_id) references quran_academy.student_profiles(tenant_id, id) on delete cascade
);

create table if not exists quran_academy.academy_sessions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  halaqa_id uuid not null,
  teacher_profile_id uuid not null,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  provider text check (provider in ('zoom','google_meet','other')),
  join_url text,
  status text not null default 'scheduled' check (status in ('scheduled','live','completed','cancelled')),
  created_by uuid not null default quran_academy.current_person_id(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  unique (tenant_id, id),
  foreign key (tenant_id, halaqa_id) references quran_academy.halaqat(tenant_id, id),
  foreign key (tenant_id, teacher_profile_id) references quran_academy.teacher_profiles(tenant_id, id)
);
create index if not exists academy_sessions_teacher_time on quran_academy.academy_sessions(tenant_id, teacher_profile_id, starts_at);
create index if not exists academy_sessions_time on quran_academy.academy_sessions(tenant_id, starts_at);

create table if not exists quran_academy.session_participants (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  session_id uuid not null,
  student_profile_id uuid not null,
  created_at timestamptz not null default now(),
  unique (tenant_id, session_id, student_profile_id),
  foreign key (tenant_id, session_id) references quran_academy.academy_sessions(tenant_id, id) on delete cascade,
  foreign key (tenant_id, student_profile_id) references quran_academy.student_profiles(tenant_id, id)
);

alter table quran_academy.recitations
  add column if not exists surah text,
  add column if not exists from_ayah integer,
  add column if not exists to_ayah integer,
  add column if not exists amount_pages numeric(6,2),
  add column if not exists recorded_on date not null default current_date,
  add column if not exists notes text,
  add column if not exists session_id uuid,
  add column if not exists recorded_by_person_id uuid,
  add column if not exists updated_at timestamptz not null default now();
alter table quran_academy.recitations
  add constraint recitations_ayah_range_check
  check ((from_ayah is null and to_ayah is null) or
         (from_ayah > 0 and to_ayah >= from_ayah)) not valid;
alter table quran_academy.recitations
  add constraint recitations_pages_positive_check
  check (amount_pages is null or amount_pages > 0) not valid;
alter table quran_academy.recitations
  add constraint recitations_session_fk
  foreign key (tenant_id, session_id) references quran_academy.academy_sessions(tenant_id, id);

create table if not exists quran_academy.evaluations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  session_id uuid,
  evaluation_type text not null check (evaluation_type in ('student','teacher')),
  student_profile_id uuid,
  teacher_profile_id uuid,
  evaluator_person_id uuid not null default quran_academy.current_person_id(),
  score smallint not null check (score between 1 and 5),
  criteria jsonb not null default '{}'::jsonb,
  comment text,
  status text not null default 'submitted' check (status in ('submitted','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (evaluation_type = 'student' and student_profile_id is not null and teacher_profile_id is null)
    or
    (evaluation_type = 'teacher' and teacher_profile_id is not null and student_profile_id is null)
  ),
  foreign key (tenant_id, student_profile_id) references quran_academy.student_profiles(tenant_id, id),
  foreign key (tenant_id, teacher_profile_id) references quran_academy.teacher_profiles(tenant_id, id),
  foreign key (tenant_id, session_id) references quran_academy.academy_sessions(tenant_id, id)
);
create unique index if not exists evaluations_one_per_session_evaluator
  on quran_academy.evaluations(tenant_id, session_id, evaluator_person_id, evaluation_type)
  where session_id is not null;
create index if not exists evaluations_student_history on quran_academy.evaluations(tenant_id, student_profile_id, created_at desc);
create index if not exists evaluations_teacher_history on quran_academy.evaluations(tenant_id, teacher_profile_id, created_at desc);

create table if not exists quran_academy.conversations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id),
  subject text,
  created_by_person_id uuid not null default quran_academy.current_person_id(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id)
);
create table if not exists quran_academy.conversation_participants (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  conversation_id uuid not null,
  membership_id uuid not null,
  last_read_at timestamptz,
  joined_at timestamptz not null default now(),
  unique (tenant_id, conversation_id, membership_id),
  foreign key (tenant_id, conversation_id) references quran_academy.conversations(tenant_id, id) on delete cascade,
  foreign key (tenant_id, membership_id) references quran_academy.tenant_memberships(tenant_id, id) on delete cascade
);
create table if not exists quran_academy.messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  conversation_id uuid not null,
  sender_person_id uuid not null default quran_academy.current_person_id(),
  body text not null check (length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  foreign key (tenant_id, conversation_id) references quran_academy.conversations(tenant_id, id) on delete cascade
);
create index if not exists messages_conversation_time on quran_academy.messages(tenant_id, conversation_id, created_at);

create or replace function quran_academy.qa_is_admin(p_tenant uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(select 1 from tenant_memberships m
    where m.tenant_id=p_tenant and m.person_id=current_person_id()
      and m.status='active' and m.role in ('owner','admin'))
$$;

create or replace function quran_academy.qa_teacher_owns(p_tenant uuid, p_teacher uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(select 1 from teacher_profiles tp join tenant_memberships m
    on m.tenant_id=tp.tenant_id and m.id=tp.membership_id
    where tp.tenant_id=p_tenant and tp.id=p_teacher
      and m.person_id=current_person_id() and m.status='active')
$$;

create or replace function quran_academy.qa_student_owns(p_tenant uuid, p_student uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(select 1 from student_profiles sp join tenant_memberships m
    on m.tenant_id=sp.tenant_id and m.id=sp.membership_id
    where sp.tenant_id=p_tenant and sp.id=p_student
      and m.person_id=current_person_id() and m.status='active')
$$;

create or replace function quran_academy.qa_teacher_assigned_student(p_tenant uuid, p_student uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(select 1 from halaqa_students hs
    join halaqat h on h.tenant_id=hs.tenant_id and h.id=hs.halaqa_id
    join teacher_profiles tp on tp.tenant_id=h.tenant_id and tp.id=h.teacher_profile_id
    join tenant_memberships m on m.tenant_id=tp.tenant_id and m.id=tp.membership_id
    where hs.tenant_id=p_tenant and hs.student_profile_id=p_student
      and m.person_id=current_person_id() and m.status='active')
$$;

create or replace function quran_academy.qa_can_access_student(p_tenant uuid, p_student uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select qa_is_admin(p_tenant) or qa_student_owns(p_tenant,p_student)
    or qa_teacher_assigned_student(p_tenant,p_student)
$$;

alter table quran_academy.halaqa_students enable row level security;
alter table quran_academy.academy_sessions enable row level security;
alter table quran_academy.session_participants enable row level security;
alter table quran_academy.evaluations enable row level security;
alter table quran_academy.conversations enable row level security;
alter table quran_academy.conversation_participants enable row level security;
alter table quran_academy.messages enable row level security;

drop policy if exists qa_recitations_rw on quran_academy.recitations;
create policy qa_recitations_select on quran_academy.recitations for select to authenticated
  using (qa_can_access_student(tenant_id, student_profile_id));
create policy qa_recitations_insert on quran_academy.recitations for insert to authenticated
  with check (
    qa_is_admin(tenant_id)
    or (teacher_profile_id is not null and qa_teacher_owns(tenant_id, teacher_profile_id)
        and qa_teacher_assigned_student(tenant_id, student_profile_id))
  );
create policy qa_recitations_update on quran_academy.recitations for update to authenticated
  using (qa_is_admin(tenant_id) or (teacher_profile_id is not null and qa_teacher_owns(tenant_id, teacher_profile_id)))
  with check (qa_is_admin(tenant_id) or (teacher_profile_id is not null and qa_teacher_owns(tenant_id, teacher_profile_id)));

create policy qa_halaqa_students_read on quran_academy.halaqa_students for select to authenticated
  using (qa_is_admin(halaqa_students.tenant_id) or qa_student_owns(halaqa_students.tenant_id,halaqa_students.student_profile_id)
    or exists(select 1 from quran_academy.halaqat h join quran_academy.teacher_profiles tp on tp.tenant_id=h.tenant_id and tp.id=h.teacher_profile_id join quran_academy.tenant_memberships m on m.tenant_id=tp.tenant_id and m.id=tp.membership_id where h.tenant_id=halaqa_students.tenant_id and h.id=halaqa_students.halaqa_id and m.person_id=quran_academy.current_person_id()));
create policy qa_halaqa_students_admin on quran_academy.halaqa_students for all to authenticated
  using (qa_is_admin(tenant_id)) with check (qa_is_admin(tenant_id));

create policy qa_sessions_read on quran_academy.academy_sessions for select to authenticated
  using (qa_is_admin(academy_sessions.tenant_id) or qa_teacher_owns(academy_sessions.tenant_id,academy_sessions.teacher_profile_id)
    or exists(select 1 from quran_academy.session_participants sp where sp.tenant_id=academy_sessions.tenant_id and sp.session_id=academy_sessions.id and qa_student_owns(sp.tenant_id,sp.student_profile_id)));
create policy qa_sessions_insert on quran_academy.academy_sessions for insert to authenticated
  with check (qa_is_admin(tenant_id));
create policy qa_sessions_update on quran_academy.academy_sessions for update to authenticated
  using (qa_is_admin(tenant_id)) with check (qa_is_admin(tenant_id));
create policy qa_sessions_delete on quran_academy.academy_sessions for delete to authenticated using (qa_is_admin(tenant_id));

create policy qa_participants_read on quran_academy.session_participants for select to authenticated
  using (qa_is_admin(session_participants.tenant_id) or qa_student_owns(session_participants.tenant_id,session_participants.student_profile_id)
    or exists(select 1 from quran_academy.academy_sessions s where s.tenant_id=session_participants.tenant_id and s.id=session_participants.session_id and qa_teacher_owns(s.tenant_id,s.teacher_profile_id)));
create policy qa_participants_admin on quran_academy.session_participants for all to authenticated
  using (qa_is_admin(tenant_id)) with check (qa_is_admin(tenant_id));

create policy qa_evaluations_read on quran_academy.evaluations for select to authenticated
  using (qa_is_admin(tenant_id)
    or evaluator_person_id=quran_academy.current_person_id()
    or (student_profile_id is not null and qa_can_access_student(tenant_id,student_profile_id))
    or (teacher_profile_id is not null and qa_teacher_owns(tenant_id,teacher_profile_id)));
create policy qa_evaluations_insert on quran_academy.evaluations for insert to authenticated
  with check (
    evaluator_person_id=quran_academy.current_person_id()
    and (
      (evaluation_type='student' and teacher_profile_id is null and student_profile_id is not null
       and qa_teacher_assigned_student(tenant_id,student_profile_id)
       and exists(select 1 from quran_academy.academy_sessions s where s.tenant_id=tenant_id and s.id=session_id and qa_teacher_owns(s.tenant_id,s.teacher_profile_id)))
      or
      (evaluation_type='teacher' and student_profile_id is null and teacher_profile_id is not null
       and qa_teacher_owns(tenant_id,teacher_profile_id)
       and exists(select 1 from quran_academy.academy_sessions s join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id where s.tenant_id=tenant_id and s.id=session_id and sp.student_profile_id is not null and qa_student_owns(tenant_id,sp.student_profile_id)))
    )
  );
create policy qa_evaluations_update on quran_academy.evaluations for update to authenticated
  using (qa_is_admin(tenant_id) or evaluator_person_id=quran_academy.current_person_id())
  with check (qa_is_admin(tenant_id) or evaluator_person_id=quran_academy.current_person_id());

create policy qa_conversations_read on quran_academy.conversations for select to authenticated
  using (exists(select 1 from quran_academy.conversation_participants cp join quran_academy.tenant_memberships m on m.tenant_id=cp.tenant_id and m.id=cp.membership_id where cp.tenant_id=tenant_id and cp.conversation_id=id and m.person_id=quran_academy.current_person_id() and m.status='active'));
create policy qa_conversations_insert on quran_academy.conversations for insert to authenticated
  with check (created_by_person_id=quran_academy.current_person_id() and exists(select 1 from quran_academy.tenant_memberships m where m.tenant_id=tenant_id and m.person_id=quran_academy.current_person_id() and m.status='active'));
create policy qa_conversation_participants_read on quran_academy.conversation_participants for select to authenticated
  using (exists(select 1 from quran_academy.conversation_participants mine join quran_academy.tenant_memberships m on m.tenant_id=mine.tenant_id and m.id=mine.membership_id where mine.tenant_id=tenant_id and mine.conversation_id=conversation_id and m.person_id=quran_academy.current_person_id() and m.status='active'));
create policy qa_conversation_participants_insert on quran_academy.conversation_participants for insert to authenticated
  with check (exists(select 1 from quran_academy.conversations c where c.tenant_id=tenant_id and c.id=conversation_id and c.created_by_person_id=quran_academy.current_person_id())
    and exists(select 1 from quran_academy.tenant_memberships m where m.tenant_id=tenant_id and m.id=membership_id and m.status='active'));
create policy qa_messages_read on quran_academy.messages for select to authenticated
  using (exists(select 1 from quran_academy.conversation_participants cp join quran_academy.tenant_memberships m on m.tenant_id=cp.tenant_id and m.id=cp.membership_id where cp.tenant_id=tenant_id and cp.conversation_id=conversation_id and m.person_id=quran_academy.current_person_id() and m.status='active'));
create policy qa_messages_insert on quran_academy.messages for insert to authenticated
  with check (sender_person_id=quran_academy.current_person_id() and exists(select 1 from quran_academy.conversation_participants cp join quran_academy.tenant_memberships m on m.tenant_id=cp.tenant_id and m.id=cp.membership_id where cp.tenant_id=tenant_id and cp.conversation_id=conversation_id and m.person_id=quran_academy.current_person_id() and m.status='active'));

create or replace function quran_academy.qa_create_conversation(p_tenant uuid,p_other_membership uuid,p_subject text default null)
returns uuid language plpgsql security definer set search_path=quran_academy as $$
declare mine tenant_memberships%rowtype; other tenant_memberships%rowtype; cid uuid;
begin
  select * into mine from tenant_memberships where tenant_id=p_tenant and person_id=current_person_id() and status='active' limit 1;
  select * into other from tenant_memberships where tenant_id=p_tenant and id=p_other_membership and status='active';
  if mine.id is null or other.id is null or mine.id=other.id then raise exception 'conversation_not_allowed'; end if;
  if not ((mine.role in ('student','teacher') and other.role in ('student','teacher'))
      or mine.role in ('owner','admin','assistant') or other.role in ('owner','admin')) then
    raise exception 'conversation_not_allowed';
  end if;
  insert into conversations(tenant_id,subject,created_by_person_id) values(p_tenant,nullif(trim(p_subject),''),current_person_id()) returning id into cid;
  insert into conversation_participants(tenant_id,conversation_id,membership_id) values(p_tenant,cid,mine.id),(p_tenant,cid,other.id);
  return cid;
end $$;

create or replace function quran_academy.qa_admin_create_session(
  p_tenant uuid,p_halaqa uuid,p_teacher uuid,p_title text,p_starts_at timestamptz,p_ends_at timestamptz,
  p_student_ids uuid[],p_provider text default null,p_join_url text default null
) returns uuid language plpgsql security definer set search_path=quran_academy as $$
declare sid uuid; student_id uuid;
begin
  if not qa_is_admin(p_tenant) then raise exception 'admin_required'; end if;
  if p_ends_at<=p_starts_at then raise exception 'invalid_time_range'; end if;
  if not exists(select 1 from halaqat h where h.tenant_id=p_tenant and h.id=p_halaqa and h.teacher_profile_id=p_teacher) then raise exception 'teacher_halaqa_mismatch'; end if;
  if exists(select 1 from academy_sessions s where s.tenant_id=p_tenant and s.status in ('scheduled','live') and s.teacher_profile_id=p_teacher and tstzrange(s.starts_at,s.ends_at,'[)') && tstzrange(p_starts_at,p_ends_at,'[)')) then raise exception 'teacher_conflict'; end if;
  foreach student_id in array coalesce(p_student_ids,'{}'::uuid[]) loop
    if not exists(select 1 from halaqa_students hs where hs.tenant_id=p_tenant and hs.halaqa_id=p_halaqa and hs.student_profile_id=student_id) then raise exception 'student_not_assigned_to_halaqa'; end if;
    if exists(select 1 from academy_sessions s join session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id where s.tenant_id=p_tenant and s.status in ('scheduled','live') and sp.student_profile_id=student_id and tstzrange(s.starts_at,s.ends_at,'[)') && tstzrange(p_starts_at,p_ends_at,'[)')) then raise exception 'student_conflict'; end if;
  end loop;
  insert into academy_sessions(tenant_id,halaqa_id,teacher_profile_id,title,starts_at,ends_at,provider,join_url)
    values(p_tenant,p_halaqa,p_teacher,trim(p_title),p_starts_at,p_ends_at,p_provider,nullif(trim(p_join_url),'')) returning id into sid;
  foreach student_id in array coalesce(p_student_ids,'{}'::uuid[]) loop
    insert into session_participants(tenant_id,session_id,student_profile_id) values(p_tenant,sid,student_id);
  end loop;
  return sid;
end $$;

grant select,insert,update,delete on quran_academy.halaqa_students,quran_academy.academy_sessions,
  quran_academy.session_participants,quran_academy.evaluations,quran_academy.conversations,
  quran_academy.conversation_participants,quran_academy.messages to authenticated;
grant execute on function quran_academy.qa_create_conversation(uuid,uuid,text) to authenticated;
grant execute on function quran_academy.qa_admin_create_session(uuid,uuid,uuid,text,timestamptz,timestamptz,uuid[],text,text) to authenticated;

commit;
